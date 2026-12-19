// Saves everything in this browser (localStorage). No account, good for trying things out.
// Same functions as backend-supabase.js, so the game does not care which one it uses.

// The key stays the same from now on. Old saves get upgraded by upgradeSave below
const SAVE_KEY = "pocket-pals-save-v2";
const SAVE_VERSION = 3;

function newPet(palName, skinId) {
  return {
    name: palName, skin: skinId,
    hunger: 80, energy: 80, fun: 80, clean: 80,
    statsUpdatedAt: Date.now(),
    xp: 0, sparkles: RULES.startSparkles,
    decor: {},
    outfit: { hat: null, eyes: null, neck: null, top: null },
    giftStreak: 0, lastGiftOn: null,
    pantry: { ...START_PANTRY },
    book: { cover: "cover_leather", bookmark: "mark_red" },
    pages: {},
    lastDreamOn: null,
    visitors: {},
    // friendship with each visitor, and up to which visit you already said goodbye
    friends: {},
    answered: {},
    garden: emptyGarden(),
    potions: {},
    potionDay: null,
    potionsToday: 0,
    luckyUntil: 0,
    outsideAt: {},
    waiting: ["sparrow"],
    lastVisitAt: Date.now(),
    warmth: WARMTH.comfy,
    warmthAt: Date.now(),
    cozyOn: null,
    cozyCount: 0,
  };
}

// adds whatever a newer version of the game needs, and keeps everything you already have
function fillMissing(target, defaults) {
  for (const key of Object.keys(defaults)) {
    if (!(key in target)) target[key] = defaults[key];
    else if (target[key] && typeof target[key] === "object" && !Array.isArray(target[key]) &&
             defaults[key] && typeof defaults[key] === "object" && !Array.isArray(defaults[key])) {
      fillMissing(target[key], defaults[key]);
    }
  }
}

function upgradeSave(save) {
  if (!save || !save.pet) return save;
  if ((save.version || 2) < SAVE_VERSION) {
    fillMissing(save.pet, newPet(save.pet.name, save.pet.skin));
    fillMissing(save, { skins: [...FREE_SKINS], items: [], bestScores: {}, wallets: {}, wrongCodes: [] });
  }
  if (save.pet) {
    fillMissing(save.pet, { friends: {}, answered: {}, garden: emptyGarden(), potions: {}, potionDay: null, potionsToday: 0, luckyUntil: 0, outsideAt: {}, townFriends: {},
                               warmth: WARMTH.comfy, warmthAt: Date.now(), cozyOn: null, cozyCount: 0 });
    fillMissing(save, { counters: {}, milestones: [], profile: emptyProfile() });
    save.version = SAVE_VERSION;
  }
  return save;
}

// Only for local mode, so you can try every animal. Real codes are checked by the database.
const LOCAL_TEST_CODES = {
  "TESTRACCAAAA": "raccoon",
  "TESTSNWPAAAA": "snowleopard",
  "TESTREDFAAAA": "redfox",
  "TESTMNKYAAAA": "monkey",
  "TESTWAFFAAAA": "waffledeer",
};

// the pretend traders of local mode
const PRETEND_CARDS = {
  Hazel:   { petName: "Biscuit", avatar: "dog", frame: "gold", title: "snack_400", titleName: "Snack master", motto: "snacks", level: 12, animals: 3, visitors: 9, achievements: 21 },
  Juniper: { petName: "Clover", avatar: "cat", frame: "moss", title: "harvest_25", titleName: "Garden keeper", motto: "garden", level: 7, animals: 2, visitors: 6, achievements: 11 },
  Moss:    { petName: "Pebble", avatar: "raccoon", frame: "plum", title: "newfriend", titleName: "New friend", motto: "swaps", level: 4, animals: 3, visitors: 4, achievements: 5 },
  Bramble: { petName: "Sunny", avatar: "redfox", frame: "silver", title: "bath_25", titleName: "Squeaky clean", motto: "bubbles", level: 6, animals: 2, visitors: 7, achievements: 9 },
};

// friend codes of the pretend players, for the phone in local mode. Yours is MYPAL2
const PRETEND_CODES = { Hazel: "HZL7K2", Juniper: "JNP4R8", Moss: "MSS9T3", Bramble: "BRM5L6" };

const GUIDES_KEY = "pocket-pals-guides-hidden";

class LocalBackend {
  // guest: lives only in memory, gone when the page closes
  constructor(guest = false) {
    this.guest = guest;
    this.save = guest ? null : upgradeSave(JSON.parse(localStorage.getItem(SAVE_KEY) || "null"));
    if (this.save) this.write();
  }

  needsSignIn() { return false; }

  write() {
    if (this.guest) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
  }

  state() {
    if (!this.save) return { hasPet: false };
    return JSON.parse(JSON.stringify({ hasPet: true, ...this.save }));
  }

  // golden paw prints, same as private.give_paws in sql/047_golden_paws.sql.
  // Today board, secret Town book entries and expeditions call this.givePaws(1) before this.write()
  givePaws(n) {
    const d = this.save.pet.decor;
    d._paws = (d._paws || 0) + n;
    d._pawsEver = (d._pawsEver || 0) + n;
    return d._paws;
  }

  // brings the bars up to date before changing them, like the database does
  settle() {
    const pet = this.save.pet;
    Object.assign(pet, decayedStats(pet));
    pet.statsUpdatedAt = Date.now();
  }

  // brings the warmth up to now, before clothes or furniture change. Like private.settle_warmth
  settleWarmth() {
    const pet = this.save.pet;
    pet.warmth = currentWarmth(pet);
    pet.warmthAt = Date.now();
    return pet.warmth;
  }

  // like private.warm_by: only ever helps, and getting comfy again gives a little bonus
  warmBy(amount) {
    const pet = this.save.pet;
    const before = this.settleWarmth();
    const after = warmedBy(before, amount);
    if (after === before) return false;
    pet.warmth = after;
    const today = todayString();
    if (!isComfy(before) && isComfy(after) && (pet.cozyOn !== today || pet.cozyCount < WARMTH.bonusesPerDay)) {
      pet.cozyCount = pet.cozyOn === today ? pet.cozyCount + 1 : 1;
      pet.cozyOn = today;
      pet.sparkles += WARMTH.bonusSparkles;
      this.change(pet, "fun", WARMTH.bonusFun);
    }
    return true;
  }

  // the fireplace ("fire") and closing curtains ("shade"), once every 20 minutes each
  async warmUp(source) {
    const amount = WARMTH[source];
    if (!["fire", "shade"].includes(source)) throw new Error("Unknown way to warm up");
    this.settle();
    const pet = this.save.pet;
    const key = "warm_" + source;
    const now = Date.now();
    if (now - (pet.outsideAt[key] || 0) < WARMTH.waitSeconds * 1000 || !this.warmBy(amount)) {
      this.write();
      return { warmed: false, state: this.state() };
    }
    pet.outsideAt[key] = now;
    this.write();
    return { warmed: true, state: this.state() };
  }

  change(pet, need, amount) {
    pet[need] = clamp(pet[need] + amount, 0, 100);
  }

  giveXp(amount) {
    const pet = this.save.pet;
    const oldLevel = levelFromXp(pet.xp);
    pet.xp += xpGain(amount, oldLevel);
    for (let level = oldLevel + 1; level <= levelFromXp(pet.xp); level++) {
      pet.sparkles += levelReward(level);
      const item = levelItem(level);
      if (item && !this.save.items.includes(item)) this.save.items.push(item);
    }
  }

  async getState() {
    return this.state();
  }

  async createPal(playerName, palName, skinId) {
    if (!FREE_SKINS.includes(skinId)) throw new Error("Pick a free Pal first");
    this.save = {
      version: SAVE_VERSION,
      pet: newPet(palName, skinId),
      skins: [...FREE_SKINS],
      items: [],
      bestScores: {},
      wallets: {},
      wrongCodes: [],
      counters: {},
      milestones: [],
      profile: emptyProfile(),
    };
    this.write();
    return this.state();
  }

  // counts things you do, and gives the Sparkles of every achievement you just reached
  bump(counter, by = 1) {
    this.save.counters[counter] = (this.save.counters[counter] || 0) + by;
    this.dayAdd(counter, by);
  }

  // ---------- daily quests ----------

  // what you did today, for the quests. A new day starts empty
  today() {
    const day = questDay();
    if (!this.save.today || this.save.today.day !== day) this.save.today = { day, counters: {}, claimed: [] };
    return this.save.today;
  }

  dayAdd(counter, by = 1) {
    const c = this.today().counters;
    c[counter] = (c[counter] || 0) + by;
  }

  dayMax(counter, value) {
    const c = this.today().counters;
    c[counter] = Math.max(c[counter] || 0, value);
  }

  questList() {
    const t = this.today();
    const quests = pickQuests(t.day).map(q => {
      const have = QUESTS[q.id].counters.reduce((sum, c) => sum + (t.counters[c] || 0), 0);
      return { ...q, have: Math.min(have, q.goal), claimed: t.claimed.includes(q.slot) };
    });
    const bonus = { sparkles: QUEST_RULES.bonusSparkles, food: bonusFoodOn(t.day), count: QUEST_RULES.bonusFoodCount, claimed: t.claimed.includes(0) };
    return { day: t.day, quests, bonus };
  }

  async quests() {
    return this.questList();
  }

  // ---------- the town book, same as sql/039_town_book.sql ----------

  townPages() {
    return this.save.townBook || (this.save.townBook = { pieces: [], help: {} });
  }

  helpCount(ask) {
    if (ask.kind === "bring") return this.save.pet.pantry[ask.target] || 0;
    return this.today().counters[(ask.kind === "do" ? "out_" : "play_") + ask.target] || 0;
  }

  makeHelp() {
    const book = this.townPages();
    const day = questDay();
    for (const place of BOOK_ORDER) {
      const h = book.help[place];
      if (h && h.day === day) continue;
      const asks = Object.keys(TOWN_ASKS).filter(id => id.startsWith(place + "_"));
      const ask = Math.random() < TOWN_HELP.chance ? asks[Math.floor(Math.random() * asks.length)] : null;
      const a = ask && TOWN_ASKS[ask];
      book.help[place] = { day, ask, start: a && a.kind !== "bring" ? this.helpCount(a) : 0, done: false };
    }
  }

  claimPieces() {
    const book = this.townPages();
    const got = [];
    const won = [];
    for (const place of BOOK_ORDER) {
      const page = TOWN_BOOK[place];
      for (const p of page.pieces) {
        if (!book.pieces.includes(p.id) && (this.save.counters[p.counter] || 0) >= p.need) {
          book.pieces.push(p.id);
          got.push(p.id);
        }
      }
      if (page.pieces.every(p => book.pieces.includes(p.id)) && !this.save.items.includes(page.prize)) {
        this.save.items.push(page.prize);
        won.push(page.prize);
      }
    }
    return { new: got, prizes: won };
  }

  bookJson() {
    const book = this.townPages();
    const asks = {};
    for (const [place, h] of Object.entries(book.help)) {
      const a = h.ask && TOWN_ASKS[h.ask];
      if (!a || h.day !== questDay()) continue;
      const n = this.helpCount(a);
      asks[place] = { ask: h.ask, done: h.done, have: a.kind === "bring" ? n : Math.max(0, n - h.start) };
    }
    return { pieces: [...book.pieces], asks, sparkles: TOWN_HELP.sparkles };
  }

  async townBook() {
    this.makeHelp();
    const claimed = this.claimPieces();
    this.write();
    return { ...this.bookJson(), ...claimed, state: this.state() };
  }

  async helpTown(place) {
    const h = this.townPages().help[place];
    if (!h || h.day !== questDay() || !h.ask) throw new Error("Nobody needs help here right now");
    if (h.done) throw new Error("You already helped here today. Thank you!");
    const a = TOWN_ASKS[h.ask];
    const have = this.helpCount(a);
    if (a.kind === "bring") {
      if (have < a.n) throw new Error("You need " + a.target + " first. Buy some at the fridge or the supermarket");
      this.save.pet.pantry[a.target] = have - a.n;
    } else if (have - h.start < a.n) {
      throw new Error("Not done yet!");
    }
    h.done = true;
    this.save.pet.sparkles += TOWN_HELP.sparkles;
    this.bump("help_" + place);
    const claimed = this.claimPieces();
    this.write();
    return { ...this.bookJson(), ...claimed, state: this.state(), got: TOWN_HELP.sparkles };
  }

  // ---------- secrets in the town book, same as sql/046_town_secrets.sql and 048_secret_paws.sql ----------

  secretsJson() {
    return { found: [...(this.save.secrets || [])], sparkles: SECRET_SPARKLES };
  }

  async townSecrets() {
    return this.secretsJson();
  }

  async findSecret(id) {
    if (!SECRETS[id]) throw new Error("That is not a secret");
    const found = this.save.secrets || (this.save.secrets = []);
    let got = 0;
    let prize = null;
    if (!found.includes(id)) {
      found.push(id);
      got = SECRET_SPARKLES;
      this.save.pet.sparkles += got;
      this.givePaws(SECRET_PAWS);
      if (found.length >= Object.keys(SECRETS).length && !this.save.items.includes(SECRET_PRIZE)) {
        this.save.items.push(SECRET_PRIZE);
        prize = SECRET_PRIZE;
        this.givePaws(SECRET_PAGE_PAWS);
      }
    }
    this.write();
    return { ...this.secretsJson(), got, prize, state: this.state() };
  }

  // ---------- your Pal's wishes, same as sql/036_pal_wishes.sql ----------

  wishCount(id) {
    const t = this.today();
    return QUESTS[id].counters.reduce((sum, c) => sum + (t.counters[c] || 0), 0);
  }

  wishDone(w) {
    if (w.kind === "do") return this.wishCount(w.target) > w.start;
    if (w.kind === "buy") return this.save.items.includes(w.target);
    return Object.values(this.save.pet.outfit).includes(w.target);
  }

  wishJson() {
    const w = this.save.wish;
    const day = questDay();
    const out = { wish: null, left: WISH_RULES.perDay, next_in: 0, sparkles: WISH_RULES.sparkles };
    if (!w) return out;
    const made = w.wishesOn === day ? w.wishesToday : 0;
    const open = !w.closedAt && w.day === day;
    const nextAt = (w.closedAt || w.madeAt) + WISH_RULES.waitMinutes * 60000;
    out.left = WISH_RULES.perDay - made;
    out.next_in = open || made >= WISH_RULES.perDay ? null : Math.max(0, Math.ceil((nextAt - Date.now()) / 1000));
    if (open) out.wish = { kind: w.kind, target: w.target, done: this.wishDone(w) };
    return out;
  }

  makeWish() {
    const w = this.save.wish;
    const day = questDay();
    let made = 0;
    if (w) {
      if (!w.closedAt && w.day === day) return;
      made = w.wishesOn === day ? w.wishesToday : 0;
      if (made >= WISH_RULES.perDay || (w.closedAt && w.closedAt > Date.now() - WISH_RULES.waitMinutes * 60000)) return;
    }
    const before = w ? w.target : null;
    const pickFrom = list => {
      const ok = list.filter(id => id !== before);
      return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
    };
    const st = { pet: this.save.pet, items: this.save.items };
    const roll = Math.random();
    let kind = null;
    let target = null;
    if (roll < 0.2) [kind, target] = ["wear", pickFrom(wishWearable(st))];
    else if (roll < 0.4) [kind, target] = ["buy", pickFrom(wishBuyable(st))];
    if (!target) [kind, target] = ["do", pickFrom(Object.keys(WISH_DOES).filter(id => QUESTS[id]))];
    if (!target) return;
    this.save.wish = {
      kind, target, day, start: kind === "do" ? this.wishCount(target) : 0,
      madeAt: Date.now(), closedAt: null, cameTrue: false, wishesOn: day, wishesToday: made + 1,
    };
    this.write();
  }

  async wish() {
    this.makeWish();
    return this.wishJson();
  }

  async grantWish() {
    const w = this.save.wish;
    if (!w || w.closedAt || w.day !== questDay()) throw new Error("Your Pal isn't wishing for anything right now");
    if (!this.wishDone(w)) throw new Error("Not yet! Your Pal is still waiting");
    w.closedAt = Date.now();
    w.cameTrue = true;
    this.save.pet.sparkles += WISH_RULES.sparkles;
    this.write();
    return { state: this.state(), sparkles: WISH_RULES.sparkles, wish: this.wishJson() };
  }

  async skipWish() {
    const w = this.save.wish;
    if (w && !w.closedAt) {
      w.closedAt = Date.now();
      this.write();
    }
    return this.wishJson();
  }

  // ---------- the big goal, same as sql/050_big_goal.sql ----------

  async bigGoal() {
    return { claimed: this.save.goalClaimed || 0 };
  }

  async claimGoal() {
    let claimed = this.save.goalClaimed || 0;
    let got = 0;
    let paws = 0;
    let steps = 0;
    while (GOAL_STEPS[claimed] && goalStepDone(GOAL_STEPS[claimed], this.save)) {
      this.save.pet.sparkles += GOAL_STEPS[claimed].sparkles;
      got += GOAL_STEPS[claimed].sparkles;
      paws += GOAL_STEPS[claimed].paws;
      this.givePaws(GOAL_STEPS[claimed].paws);
      claimed++;
      steps++;
    }
    if (!steps) throw new Error("Not yet! Keep going");
    this.save.goalClaimed = claimed;
    this.write();
    return { state: this.state(), claimed, sparkles: got, paws, steps };
  }

  async claimQuests() {
    const list = this.questList();
    const t = this.today();
    const pet = this.save.pet;
    let sparkles = 0;
    for (const q of list.quests) {
      if (q.claimed || q.have < q.goal) continue;
      t.claimed.push(q.slot);
      sparkles += q.sparkles;
    }
    let bonus = false;
    if (!t.claimed.includes(0) && list.quests.every(q => t.claimed.includes(q.slot))) {
      t.claimed.push(0);
      bonus = true;
      sparkles += QUEST_RULES.bonusSparkles;
      pet.pantry[list.bonus.food] = (pet.pantry[list.bonus.food] || 0) + QUEST_RULES.bonusFoodCount;
    }
    if (!sparkles) throw new Error("Finish a quest first");
    pet.sparkles += sparkles;
    this.write();
    return { state: this.state(), sparkles, bonus, food: bonus ? list.bonus.food : null, quests: this.questList() };
  }

  bumpMax(counter, value) {
    this.save.counters[counter] = Math.max(this.save.counters[counter] || 0, value);
  }

  award() {
    for (const m of newMilestones(this.save.counters, this.save.milestones)) {
      this.save.milestones.push(m.id);
      this.save.pet.sparkles += m.sparkles;
    }
  }

  async care(action, soap = null) {
    const rule = RULES.care[action];
    if (!rule) throw new Error("Unknown action " + action);
    this.settle();
    const pet = this.save.pet;
    if (soap && (!SOAPS[soap] || !owns(this.save, soap))) throw new Error("You don't have that soap");
    const need = careNeed(action);
    const needed = !need || needsCare(pet, need);
    for (const n of NEEDS) if (rule[n]) this.change(pet, n, rule[n]);
    if (action === "bath" && soap && soap !== "soap_plain") this.change(pet, "fun", RULES.soapFun);
    if (needed) this.giveXp(rule.xp || 0);
    if (action === "sleep") this.dream();
    if (needed) this.bump(action);
    this.award();
    this.write();
    return this.state();
  }

  // one new story page a day, if the Pal is a high enough level for the next one
  dream() {
    const pet = this.save.pet;
    const today = todayString();
    const page = pet.pages[pet.skin] || 0;
    if (pet.lastDreamOn === today || page >= STORY_LEVELS.length) return;
    if (levelFromXp(pet.xp) < STORY_LEVELS[page]) return;
    pet.pages[pet.skin] = page + 1;
    pet.lastDreamOn = today;
  }

  async buyFood(food, count) {
    const rule = RULES.foods[food];
    if (!rule) throw new Error("Unknown food " + food);
    if (rule.marketOnly) throw new Error("That one is only sold at the supermarket");
    if (rule.season && !seasonOpen(rule.season)) throw new Error("That one comes back next season");
    if (![1, 5].includes(count)) throw new Error("Buy 1 or 5");
    const pet = this.save.pet;
    const cost = rule.price * count;
    if (pet.sparkles < cost) throw new Error("Not enough Sparkles, play a game!");
    pet.sparkles -= cost;
    pet.pantry[food] = (pet.pantry[food] || 0) + count;
    this.write();
    return this.state();
  }

  async feed(food) {
    if (!RULES.foods[food]) throw new Error("Unknown food " + food);
    this.settle();
    const pet = this.save.pet;
    if (!(pet.pantry[food] > 0)) throw new Error("The fridge has no " + food + " left. Buy some!");
    pet.pantry[food] -= 1;
    const hungry = needsCare(pet, "hunger");
    const effect = foodEffect(food, pet.skin);
    this.change(pet, "hunger", effect.hunger);
    this.change(pet, "fun", effect.fun);
    if (hungry) this.giveXp(5);
    if (WARMTH.foods[food]) this.warmBy(WARMTH.foods[food]);
    this.bump("eat");
    this.bump("eat_" + food);
    this.award();
    this.write();
    return this.state();
  }

  // ---------- garden ----------

  plot(i) {
    if (!Number.isInteger(i) || i < 0 || i >= PLOT_COUNT) throw new Error("No such patch");
    return this.save.pet.garden[i];
  }

  async plant(i, seedId) {
    const seed = SEEDS[seedId];
    if (!seed) throw new Error("Unknown seed");
    if (this.plot(i)) throw new Error("Something is already growing there");
    const pet = this.save.pet;
    if (seed.minLevel && levelFromXp(pet.xp) < seed.minLevel) throw new Error("That seed unlocks at level " + seed.minLevel);
    if (pet.sparkles < seed.price) throw new Error("Not enough Sparkles");
    pet.sparkles -= seed.price;
    pet.garden[i] = { seed: seedId, growth: 0, updatedAt: Date.now(), wetUntil: 0 };
    this.write();
    return this.state();
  }

  async water(i) {
    const plot = this.plot(i);
    if (!plot) throw new Error("Plant a seed first");
    const now = Date.now();
    if (weatherNow() === "rain") throw new Error("It's raining, the rain waters your plants today");
    if (plot.wetUntil > now) throw new Error("The soil is still wet");
    plot.growth += growSeconds(plot.updatedAt, now, plot.wetUntil);
    if (plot.growth >= SEEDS[plot.seed].hours * 3600) throw new Error("It's ready, pick it!");
    plot.updatedAt = now;
    plot.wetUntil = now + waterHours(bestCan(this.save)) * 3600000;
    this.giveXp(2);
    this.bump("water");
    this.award();
    this.write();
    return this.state();
  }

  async harvest(i) {
    const plot = this.plot(i);
    if (!plot) throw new Error("Nothing grows there yet");
    const seed = SEEDS[plot.seed];
    const grown = plot.growth + growSeconds(plot.updatedAt, Date.now(), plot.wetUntil);
    if (grown < seed.hours * 3600) throw new Error("It's not ready yet");
    const pet = this.save.pet;
    if (seed.food) pet.pantry[seed.food] = (pet.pantry[seed.food] || 0) + seed.amount;
    else pet.sparkles += seed.sparkles;
    pet.garden[i] = null;
    this.giveXp(harvestXp(plot.seed));
    this.bump("harvest");
    this.bump("harvest_" + plot.seed);
    this.award();
    this.write();
    return this.state();
  }

  async setBook(cover, bookmark) {
    if (ITEMS[cover]?.slot !== "cover" || ITEMS[bookmark]?.slot !== "bookmark") throw new Error("Unknown style");
    if (!owns(this.save, cover) || !owns(this.save, bookmark)) throw new Error("Buy it first");
    this.save.pet.book = { cover, bookmark };
    this.write();
    return this.state();
  }

  // visitors come every few minutes while you're away and wait in the garden
  async checkVisitors(night) {
    const pet = this.save.pet;
    const step = VISIT_MINUTES * 60000;
    const count = Math.floor((Date.now() - pet.lastVisitAt) / step);
    if (count <= 0) return this.state();
    pet.lastVisitAt += count * step;
    const info = {
      level: levelFromXp(pet.xp), garden: gardenThings(this.save), night: !!night,
      streak: pet.giftStreak, met: Object.keys(pet.visitors),
    };
    for (let i = 0; i < count && pet.waiting.length < MAX_WAITING; i++) {
      const id = rollVisitor(info);
      if (!pet.waiting.includes(id)) pet.waiting.push(id);
    }
    this.write();
    return this.state();
  }

  async greetVisitor(id) {
    const pet = this.save.pet;
    if (!pet.waiting.includes(id)) throw new Error("That visitor already left");
    pet.waiting = pet.waiting.filter(v => v !== id);
    const first = !pet.visitors[id];
    const visits = (pet.visitors[id] || 0) + 1;
    pet.visitors[id] = visits;
    let sparkles = visitSparkles(id, gardenThings(this.save));

    let gift = null;
    const giftId = VISITORS[id].gift;
    if (visits === VISITS_FOR_GIFT && giftId) {
      if (this.save.items.includes(giftId)) sparkles += 30;
      else {
        this.save.items.push(giftId);
        gift = giftId;
      }
    }
    // meeting everyone of one kind gives a bonus
    const tier = VISITORS[id].tier;
    let tierDone = false;
    if (first && Object.keys(VISITORS).filter(v => VISITORS[v].tier === tier).every(v => pet.visitors[v])) {
      sparkles += 50;
      tierDone = true;
    }
    pet.sparkles += sparkles;
    this.dayAdd("greet");
    if (gardenThings(this.save).includes("swing")) {
      this.settle();
      this.change(pet, "fun", 5);
    }
    this.write();
    return { state: this.state(), sparkles, first, gift, tierDone };
  }

  // how your Pal said goodbye to a visitor. Changes friendship and Sparkles once per visit,
  // and keeps the chat for the visitor book
  async endChat(id, answer, lines) {
    const rule = RULES.visitorAnswers;
    if (!rule[answer] || !["kind", "snack", "busy"].includes(answer)) throw new Error("Unknown answer");
    const pet = this.save.pet;
    const visits = pet.visitors[id] || 0;
    if (!visits) throw new Error("You haven't met that visitor yet");
    if ((pet.answered[id] || 0) >= visits) throw new Error("You already said goodbye");
    let sparkles = rule[answer].sparkles;
    if (pet.sparkles + sparkles < 0) throw new Error("Not enough Sparkles for a snack");
    const before = pet.friends[id] || 0;
    if (answer === "kind" && before >= rule.friendAt) sparkles += rule.friendTip;
    const after = clamp(before + rule[answer].friendship, rule.minFriendship, rule.maxFriendship);
    pet.friends[id] = after;
    pet.answered[id] = visits;
    pet.sparkles += sparkles;
    const potion = this.rollPotion(answer, before);
    const logs = this.save.chatLogs || (this.save.chatLogs = {});
    const clean = (Array.isArray(lines) ? lines : []).slice(0, 30)
      .map(l => ({ who: l.who === "v" ? "v" : "p", text: String(l.text).slice(0, 200) }));
    logs[id] = [...(logs[id] || []), { at: Date.now(), lines: clean }].slice(-rule.logChats);
    this.write();
    return { state: this.state(), sparkles, friendship: after, change: after - before, potion };
  }

  // sometimes a visitor leaves a potion when you say a nice goodbye, a few a day at most
  rollPotion(answer, friendship) {
    const pet = this.save.pet;
    const r = POTION_RULES;
    const today = todayString();
    if (pet.potionDay !== today) {
      pet.potionDay = today;
      pet.potionsToday = 0;
    }
    if (pet.potionsToday >= r.perDay) return null;
    const chance = (r.chance[answer] || 0) + (answer === "kind" && friendship >= RULES.visitorAnswers.friendAt ? r.friendBonus : 0);
    if (Math.random() >= chance) return null;
    const id = pickPotion();
    if ((pet.potions[id] || 0) >= r.maxEach) return null;
    pet.potions[id] = (pet.potions[id] || 0) + 1;
    pet.potionsToday += 1;
    return id;
  }

  async drinkPotion(id) {
    const r = POTION_RULES;
    if (!POTIONS[id]) throw new Error("Unknown potion");
    this.settle();
    const pet = this.save.pet;
    if (!(pet.potions[id] > 0)) throw new Error("You don't have that potion");
    const now = Date.now();
    if (id === "sprout") {
      const growing = pet.garden.filter(p => p && plotNow(p).grown < 1);
      if (!growing.length) throw new Error("Plant something first, nothing is growing");
      for (const p of growing) {
        p.growth += growSeconds(p.updatedAt, now, p.wetUntil) + r.sproutHours * 3600;
        p.updatedAt = now;
      }
    }
    if (id === "lucky") {
      pet.luckyUntil = Math.min(now + r.luckyMaxMinutes * 60000, Math.max(now, pet.luckyUntil || 0) + r.luckyMinutes * 60000);
    }
    if (id === "glow") this.giveXp(r.xp);
    if (id === "moon") this.change(pet, "energy", r.fill);
    if (id === "giggle") this.change(pet, "fun", r.fill);
    if (id === "bubble") this.change(pet, "clean", r.fill);
    pet.potions[id] -= 1;
    this.bump("potion");
    this.award();
    this.write();
    return this.state();
  }

  async visitorLog(id) {
    return ((this.save.chatLogs || {})[id] || []);
  }

  async finishGame(game, score, level = 1) {
    if (!GAMES[game]) throw new Error("Unknown game");
    const g = RULES.minigame;
    if (!(level >= 1 && level <= GAME_LEVELS.count) || level > unlockedLevel(game, this.save.bestScores[game] || 0)) {
      throw new Error("That level isn't open yet");
    }
    score = clamp(Math.floor(score), 0, Math.round(g.maxScore * GAME_LEVELS.points[level - 1]));
    this.settle();
    const pet = this.save.pet;
    const lucky = luckyLeft({ pet: this.save.pet }) > 0;
    const sparkles = sparklesForScore(score) * (lucky ? 2 : 1);
    const xp = xpForScore(score);
    pet.sparkles += sparkles;
    for (const need of NEEDS) this.change(pet, need, g[need]);
    this.save.bestScores[game] = Math.max(this.save.bestScores[game] || 0, score);
    const m = this.market();
    if (m.week !== weekStart()) {
      m.week = weekStart();
      m.weekBest = {};
    }
    m.weekBest[game] = Math.max(m.weekBest[game] || 0, score);
    this.giveXp(xp);

    this.bump("play");
    this.bumpMax("best_" + game, this.save.bestScores[game]);
    this.dayAdd("play_" + game);
    this.dayMax("score_" + game, score);
    this.award();
    const unlocked = newAchievements(this.save.bestScores, this.save.items);
    for (const a of unlocked) this.save.items.push(a.item);
    this.write();
    return { state: this.state(), sparkles, xp, lucky, achievements: unlocked.map(a => a.id) };
  }

  async setSkin(skinId) {
    if (!this.save.skins.includes(skinId)) throw new Error("You do not have that skin yet");
    const pet = this.save.pet;
    pet.skin = skinId;
    // special items only fit their own animal
    for (const slot of Object.keys(pet.outfit)) {
      const item = ITEMS[pet.outfit[slot]];
      if (item && item.animal && item.animal !== skinId) pet.outfit[slot] = null;
    }
    this.write();
    return this.state();
  }

  async setLayout(roomId, positions) {
    if (!ROOM_SPOTS[roomId] || (PREMIUM[roomId] && !this.save.items.includes(roomId))) throw new Error("Unknown room");
    if (!Array.isArray(positions) || positions.length > ROOM_SPOTS[roomId].length) throw new Error("Too many spots");
    for (const p of positions) {
      if (p === null) continue;
      if (!Array.isArray(p) || p.length !== 2 || !p.every(Number.isInteger) || p[0] < 0 || p[0] > 128 || p[1] < 0 || p[1] > 72) {
        throw new Error("Furniture has to stay in the room");
      }
    }
    const pet = this.save.pet;
    pet.decor._layout = { ...(pet.decor._layout || {}), [roomId]: positions };
    this.write();
    return this.state();
  }

  async buyDye(color, style) {
    if (!DYE_COLORS[color] || !DYE_STYLES[style]) throw new Error("Unknown dye");
    this.settle();
    const pet = this.save.pet;
    const price = DYE_STYLES[style].price;
    if (pet.sparkles < price) throw new Error("Not enough Sparkles");
    pet.sparkles -= price;
    pet.decor._dye = { color, style, until: Date.now() + DYE_HOURS * 3600000 };
    this.bump("dye");
    this.award();
    this.write();
    return this.state();
  }

  // one passed Trick Class lesson, the trick is learned after TRICK_LESSONS of them
  async schoolLesson(trick) {
    const t = TRICKS[trick];
    if (!t) throw new Error("Unknown trick");
    this.settle();
    const pet = this.save.pet;
    if (levelFromXp(pet.xp) < t.level) throw new Error("Your Pal needs level " + t.level + " for that trick");
    const tricks = pet.decor._tricks || (pet.decor._tricks = {});
    const done = tricks[trick] || 0;
    if (done >= TRICK_LESSONS) throw new Error("Your Pal already knows that trick");
    tricks[trick] = done + 1;
    const learned = tricks[trick] === TRICK_LESSONS;
    const sparkles = learned ? TRICK_PRIZE : 0;
    pet.sparkles += sparkles;
    this.write();
    return { lessons: tricks[trick], learned, sparkles, state: this.state() };
  }

  // the secret island, same rules as island_clear and island_find in sql/051_secret_island.sql
  async islandClear(part) {
    const pet = this.save.pet;
    const cleared = pet.decor._isle || [];
    const next = ISLAND_PARTS[cleared.length];
    if (!next) throw new Error("The whole island is clear already");
    if (next.id !== part) throw new Error("Clear the path to the " + next.name.toLowerCase() + " first");
    const have = pet.decor._paws || 0;
    if (have < next.cost) throw new Error("You need " + next.cost + " golden paw prints for that, you have " + have);
    pet.decor._paws = have - next.cost;
    pet.decor._isle = [...cleared, part];
    this.bump("island_parts");
    this.write();
    return { part, state: this.state() };
  }

  async islandFind(part) {
    const pet = this.save.pet;
    const p = ISLAND_PART[part];
    if (!p || !(pet.decor._isle || []).includes(part)) throw new Error("That part of the island is still overgrown");
    const today = new Date().toISOString().slice(0, 10);
    const finds = pet.decor._isleFinds || (pet.decor._isleFinds = {});
    if (finds[part] === today) throw new Error("Nothing new here today. Come back tomorrow!");
    const left = p.finds.filter(id => !this.save.items.includes(id));
    const item = left.length ? left[Math.floor(Math.random() * left.length)] : null;
    const sparkles = item ? 0 : FIND_SPARKLES;
    if (item) this.save.items.push(item);
    pet.sparkles += sparkles;
    finds[part] = today;
    this.bump("island_finds");
    this.write();
    return { item, sparkles, state: this.state() };
  }

  async washOutDye() {
    delete this.save.pet.decor._dye;
    this.write();
    return this.state();
  }

  async setDecor(roomId, wall, floor, spots, curtain = "none") {
    if (!CURTAINS[curtain]) throw new Error("Unknown curtains");
    if (!ROOM_SPOTS[roomId] || (PREMIUM[roomId] && !this.save.items.includes(roomId))) throw new Error("Unknown room");
    if (!WALLS[wall] || !FLOORS[floor]) throw new Error("Unknown wallpaper or floor");
    for (const id of [wall, floor]) if (ITEMS[id] && !this.save.items.includes(id)) throw new Error("Buy that one first");
    if (spots.length > ROOM_SPOTS[roomId].length) throw new Error("Too many spots");
    for (const id of spots) {
      if (id && !(FURNITURE[id] && owns(this.save, id))) throw new Error("Buy that furniture first");
      if (id && FURNITURE[id].outdoor && roomId !== "garden") throw new Error("That one only goes in the garden");
    }
    this.settleWarmth();
    this.save.pet.decor[roomId] = { wall, floor, spots, curtain };
    this.write();
    return this.state();
  }

  async redeemCode(text) {
    const hourAgo = Date.now() - 3600000;
    this.save.wrongCodes = this.save.wrongCodes.filter(t => t > hourAgo);
    if (this.save.wrongCodes.length >= 5) {
      return { ok: false, message: "Too many wrong tries. Wait a bit and try again." };
    }
    const skinId = LOCAL_TEST_CODES[cleanCode(text)];
    if (!skinId) {
      this.save.wrongCodes.push(Date.now());
      this.write();
      return { ok: false, message: "That code does not work. Check it and try again." };
    }
    // the test codes can be used again and again, real ones only once
    if (!this.save.skins.includes(skinId)) {
      this.save.skins.push(skinId);
      this.write();
      return { ok: true, kind: "skin", skin: skinId, state: this.state() };
    }
    const amount = RULES.extraCodeCurrency;
    this.save.wallets[skinId] = (this.save.wallets[skinId] || 0) + amount;
    this.write();
    return { ok: true, kind: "currency", skin: skinId, amount, state: this.state() };
  }

  async buyItem(itemId) {
    const item = ITEMS[itemId];
    if (!item || item.price === 0) throw new Error("You can't buy that");
    if (item.marketOnly) throw new Error("That one is only sold at the supermarket");
    if (item.season && !seasonOpen(item.season)) throw new Error("That one comes back next season");
    return this.payForItem(itemId);
  }

  // the gift corner at the supermarket sells only its own things
  async shopItem(itemId) {
    const item = ITEMS[itemId];
    if (!item || !item.marketOnly) throw new Error("The supermarket doesn't sell that");
    return this.payForItem(itemId);
  }

  payForItem(itemId) {
    const pet = this.save.pet;
    const item = ITEMS[itemId];
    if (this.save.items.includes(itemId)) throw new Error("You already have that one");
    if (item.minLevel && levelFromXp(pet.xp) < item.minLevel) throw new Error("That unlocks at level " + item.minLevel);
    if (item.animal) {
      const have = this.save.wallets[item.animal] || 0;
      if (have < item.price) throw new Error("Not enough " + currencyName(item.animal));
      this.save.wallets[item.animal] = have - item.price;
    } else {
      if (pet.sparkles < item.price) throw new Error("Not enough Sparkles");
      pet.sparkles -= item.price;
    }
    this.save.items.push(itemId);
    const wearable = item.slot in pet.outfit;
    if (wearable && (!item.animal || item.animal === pet.skin)) {
      this.settleWarmth();
      pet.outfit[item.slot] = itemId;
    }
    this.write();
    return this.state();
  }

  async wearItem(itemId) {
    const item = ITEMS[itemId];
    if (!item || !this.save.items.includes(itemId)) throw new Error("Buy it first");
    if (!(item.slot in this.save.pet.outfit)) throw new Error("You can't wear that");
    if (item.animal && item.animal !== this.save.pet.skin) {
      throw new Error("Only the " + SKINS[item.animal].name + " can wear that");
    }
    this.settleWarmth();
    this.save.pet.outfit[item.slot] = itemId;
    this.write();
    return this.state();
  }

  async takeOff(slot) {
    this.settleWarmth();
    this.save.pet.outfit[slot] = null;
    this.write();
    return this.state();
  }

  async claimDailyGift() {
    const pet = this.save.pet;
    const today = todayString();
    if (pet.lastGiftOn === today) return { claimed: false };
    const yesterday = todayString(Date.now() - 86400000);
    pet.giftStreak = pet.lastGiftOn === yesterday ? pet.giftStreak + 1 : 1;
    pet.lastGiftOn = today;
    const sparkles = dailyGiftFor(pet.giftStreak);
    pet.sparkles += sparkles;
    this.write();
    return { claimed: true, streak: pet.giftStreak, sparkles, state: this.state() };
  }

  async signOut() {}

  // guides you turned off with "Don't show this again", a guest's are forgotten with the page
  guideList() {
    if (this.guest) return [...(this.guides || [])];
    return JSON.parse(localStorage.getItem(GUIDES_KEY) || "[]");
  }

  async hiddenGuides() { return this.guideList(); }

  async setGuideHidden(guide, hide) {
    const guides = new Set(this.guideList());
    if (hide) guides.add(guide);
    else guides.delete(guide);
    if (this.guest) this.guides = [...guides];
    else localStorage.setItem(GUIDES_KEY, JSON.stringify([...guides]));
    return [...guides];
  }

  // ---------- places outside ----------

  async outside(kind) {
    const rule = OUTSIDE[kind];
    if (!rule) throw new Error("Unknown thing to do");
    if (rule.place && !this.save.items.includes(rule.place)) throw new Error("Unlock " + ITEMS[rule.place].name + " first");
    this.settle();
    const pet = this.save.pet;
    const now = Date.now();
    const last = pet.outsideAt[kind] || 0;
    if (now - last < rule.wait * 1000) {
      throw new Error("Your Pal wants to try something else first. Again in " + Math.ceil((rule.wait * 1000 - (now - last)) / 1000) + " s");
    }
    const today = this.today().counters;
    if ((today["out_" + kind] || 0) >= (rule.perDay || OUTSIDE_PER_DAY)) {
      pet.outsideAt[kind] = now;
      this.write();
      return { ...this.state(), justForFun: true };
    }
    if (rule.price) {
      if (pet.sparkles < rule.price) throw new Error("Not enough Sparkles");
      pet.sparkles -= rule.price;
    }
    for (const need of NEEDS) if (rule[need]) this.change(pet, need, rule[need]);
    if (rule.candy) pet.pantry.candy = (pet.pantry.candy || 0) + rule.candy;
    pet.outsideAt[kind] = now;
    this.dayAdd("out_" + kind);
    if (WARMTH.outside[kind]) this.warmBy(WARMTH.outside[kind]);
    this.giveXp(rule.xp || 0);
    if (!rule.home) this.bump("outside");
    this.bump(kind);
    this.award();
    this.write();
    return this.state();
  }

  // same rules as surprise_caught in sql/032_surprises.sql
  async surpriseCaught(id) {
    const rule = SURPRISES[id];
    if (!rule) throw new Error("Unknown surprise");
    this.settle();
    const pet = this.save.pet;
    const now = Date.now();
    const done = this.today().counters.surprise || 0;
    if (done >= SURPRISE_PER_DAY || now - (pet.outsideAt.surprise || 0) < SURPRISE_GAP * 1000) {
      return { sparkles: 0, justForFun: true, state: this.state() };
    }
    pet.sparkles += rule.sparkles;
    this.change(pet, "fun", rule.fun);
    pet.outsideAt.surprise = now;
    this.dayAdd("surprise");
    this.write();
    return { sparkles: rule.sparkles, justForFun: false, state: this.state() };
  }

  // a heart once a day per townsfolk, Sparkles at 3, 6 and 10 hearts. Same as chat_with in sql/026_town_friends.sql
  async chatWith(who) {
    if (!FOLK[who]) throw new Error("Nobody by that name here");
    const pet = this.save.pet;
    const friends = pet.townFriends || (pet.townFriends = {});
    const f = friends[who] || (friends[who] = { hearts: 0, day: null });
    const today = new Date().toISOString().slice(0, 10);
    let earned = false;
    let gift = 0;
    if (f.day !== today && f.hearts < FOLK_MAX_HEARTS) {
      earned = true;
      f.hearts++;
      gift = FOLK_GIFTS[f.hearts] || 0;
      pet.sparkles += gift;
    }
    f.day = today;
    this.write();
    return { friendship: f.hearts, earned, gift, state: this.state() };
  }

  // errands between townsfolk, same rules as errand_step in sql/031_town_errands.sql
  async townErrands() {
    return { ...(this.save.pet.errands || {}) };
  }

  async errandStep(id, step) {
    const e = FOLK_ERRANDS.find(x => x.id === id);
    if (!e) throw new Error("Unknown errand");
    const pet = this.save.pet;
    const errands = pet.errands || (pet.errands = {});
    const now = errands[id] || null;
    let sparkles = 0;
    if (step === "take") {
      if (now) throw new Error("You already did that errand");
      if (e.needs && errands[e.needs] !== "done") throw new Error("Not yet");
      errands[id] = "asked";
    } else if (step === "answer") {
      if (now !== "asked") throw new Error("Nobody asked you that yet");
      errands[id] = "answered";
    } else if (step === "finish") {
      if (now !== "answered") throw new Error("Go and ask first");
      errands[id] = "done";
      sparkles = e.sparkles;
      pet.sparkles += sparkles;
    } else {
      throw new Error("Unknown step");
    }
    this.write();
    return { errands: { ...errands }, sparkles, state: this.state() };
  }

  async shopFood(food, count) {
    if (!RULES.foods[food]) throw new Error("Unknown food " + food);
    if (RULES.foods[food].season && !seasonOpen(RULES.foods[food].season)) throw new Error("That one comes back next season");
    if (![1, 5].includes(count)) throw new Error("Buy 1 or 5");
    const pet = this.save.pet;
    const cost = marketPrice(food) * count;
    if (pet.sparkles < cost) throw new Error("Not enough Sparkles, play a game!");
    pet.sparkles -= cost;
    pet.pantry[food] = (pet.pantry[food] || 0) + count;
    this.write();
    return this.state();
  }

  // ---------- profile ----------

  async setProfile(avatar, frame, title, motto) {
    const level = levelFromXp(this.save.pet.xp);
    if (avatar !== null && !this.save.skins.includes(avatar)) throw new Error("You don't have that animal");
    if (!FRAMES[frame]) throw new Error("Unknown frame");
    if (level < FRAMES[frame].level) throw new Error("That frame unlocks at level " + FRAMES[frame].level);
    if (!titleChoices(this.save).some(t => t.id === title)) throw new Error("You haven't earned that title yet");
    if (motto !== null && !MOTTOS[motto]) throw new Error("Unknown motto");
    this.save.profile = { avatar, frame, title, motto };
    this.write();
    return this.state();
  }

  myCard() {
    const p = this.save.profile;
    const pet = this.save.pet;
    return {
      name: pet.name + "'s owner", petName: pet.name,
      avatar: p.avatar || pet.skin, frame: p.frame, title: p.title, motto: p.motto,
      titleName: (titleChoices(this.save).find(t => t.id === p.title) || STARTER_TITLE).name,
      level: levelFromXp(pet.xp), animals: this.save.skins.length,
      visitors: Object.keys(pet.visitors).length, achievements: this.save.milestones.length,
    };
  }

  cardFor(name) {
    if (name === "you" || name === this.save.pet.name + "'s owner") return this.myCard();
    return { name, ...(PRETEND_CARDS[name] || PRETEND_CARDS.Hazel) };
  }

  // a food from the fridge to someone in town, same as send_gift in sql/039_folk_gifts.sql
  async sendGift(folk, food) {
    if (!FOLK_PHONE[folk]) throw new Error("Paw Express doesn't know where they live");
    const day = todayString();
    const g = this.gifts && this.gifts.day === day ? this.gifts : (this.gifts = { day, n: 0 });
    if (g.n >= 5) throw new Error("You sent 5 presents today, that's the most. More tomorrow!");
    const have = (this.state().pet.pantry || {})[food] || 0;
    if (have <= 0) throw new Error("You don't have that in the fridge");
    this.save.pet.pantry[food] = have - 1;
    g.n++;
    this.write();
    return this.state();
  }

  // ---------- phone ----------
  // Local mode has no other players, so pretend friends answer with a phrase and a sticker.
  // Photos sent here only live until the page closes

  phoneData() {
    if (!this.save.phone) {
      const at = Date.now() - 3600000;
      this.save.phone = {
        nextId: 10, friends: ["Hazel", "Juniper"], asked: ["Moss"], iAsked: [], blocked: [], read: {},
        chats: { Hazel: [{ id: 1, from: "Hazel", phrase: 2, sticker: "dog:hi", at }] },
        town: [
          { id: 2, from: "Bramble", phrase: 31, sticker: null, at: at + 60000 },
          { id: 3, from: "Moss", phrase: null, sticker: "raccoon:party", at: at + 120000 },
          { id: 4, from: "Juniper", phrase: 36, sticker: "cat:happy", at: at + 180000 },
        ],
      };
    }
    return this.save.phone;
  }

  phoneName(code) {
    const clean = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return Object.keys(PRETEND_CODES).find(n => PRETEND_CODES[n] === clean) || (clean === "MYPAL2" ? "you" : null);
  }

  phonePerson(name) {
    const ph = this.phoneData();
    const read = ph.read[name] || 0;
    const unread = (ph.chats[name] || []).filter(m => m.from === name && m.at > read && m.at <= Date.now()).length;
    return { code: PRETEND_CODES[name], card: this.cardFor(name), unread };
  }

  phoneMsg(m) {
    return { id: m.id, mine: m.from === "you", phrase: m.phrase, sticker: m.sticker, photo: m.photo || null, at: m.at,
             card: m.from === "you" ? this.myCard() : this.cardFor(m.from) };
  }

  async phoneView() {
    const ph = this.phoneData();
    for (const a of ph.iAsked.filter(a => Date.now() - a.at > 5000)) {
      ph.friends.push(a.name);
      ph.iAsked = ph.iAsked.filter(x => x !== a);
    }
    this.write();
    return JSON.parse(JSON.stringify({
      code: "MYPAL2",
      friends: ph.friends.map(n => this.phonePerson(n)),
      askedMe: ph.asked.map(n => this.phonePerson(n)),
      iAsked: ph.iAsked.map(a => this.phonePerson(a.name)),
      blocked: ph.blocked.map(n => this.phonePerson(n)),
    }));
  }

  async phoneUnread() {
    const ph = this.phoneData();
    return { messages: ph.friends.reduce((n, f) => n + this.phonePerson(f).unread, 0), asks: ph.asked.length };
  }

  async phoneChat(code) {
    const ph = this.phoneData();
    const name = this.phoneName(code);
    if (!ph.friends.includes(name)) throw new Error("You're not friends with them (yet)");
    ph.read[name] = Date.now();
    this.write();
    const list = (ph.chats[name] || []).filter(m => m.at <= Date.now()).slice(-60);
    return JSON.parse(JSON.stringify({ friend: this.phonePerson(name), messages: list.map(m => this.phoneMsg(m)) }));
  }

  async phoneTown() {
    const ph = this.phoneData();
    const list = ph.town.filter(m => m.at <= Date.now() && !ph.blocked.includes(m.from)).slice(-40);
    return JSON.parse(JSON.stringify({ messages: list.map(m => this.phoneMsg(m)) }));
  }

  phoneAskName(name) {
    const ph = this.phoneData();
    if (!name) throw new Error("No one has that friend code. Check the letters! (Only pretend friends here)");
    if (name === "you") throw new Error("That's your own friend code!");
    if (ph.blocked.includes(name)) throw new Error("You blocked them. Unblock them first");
    if (ph.friends.includes(name)) throw new Error("You're already friends!");
    if (ph.asked.includes(name)) {
      ph.asked = ph.asked.filter(n => n !== name);
      ph.friends.push(name);
      this.write();
      return "You're friends now!";
    }
    if (ph.iAsked.some(a => a.name === name)) throw new Error("You asked already. Wait for them to say yes");
    ph.iAsked.push({ name, at: Date.now() });
    this.write();
    return "Asked! When they say yes you're friends";
  }

  async phoneAsk(code) {
    const message = this.phoneAskName(this.phoneName(code));
    return { ...(await this.phoneView()), message };
  }

  async phoneAskTown(id) {
    const m = [...this.phoneData().town, ...(this.phoneData().posts || [])].find(x => x.id === id);
    if (!m) throw new Error("That message is gone");
    const message = this.phoneAskName(m.from);
    return { ...(await this.phoneView()), message };
  }

  async phoneAnswer(code, yes) {
    const ph = this.phoneData();
    const name = this.phoneName(code);
    if (ph.asked.includes(name)) {
      ph.asked = ph.asked.filter(n => n !== name);
      if (yes) ph.friends.push(name);
    }
    this.write();
    return this.phoneView();
  }

  async phoneUnfriend(code) {
    const ph = this.phoneData();
    const name = this.phoneName(code);
    ph.friends = ph.friends.filter(n => n !== name);
    ph.iAsked = ph.iAsked.filter(a => a.name !== name);
    this.write();
    return this.phoneView();
  }

  phoneBlockName(name) {
    const ph = this.phoneData();
    if (!name || name === "you") throw new Error("You can't block that one");
    if (!ph.blocked.includes(name)) ph.blocked.push(name);
    ph.friends = ph.friends.filter(n => n !== name);
    ph.asked = ph.asked.filter(n => n !== name);
    ph.iAsked = ph.iAsked.filter(a => a.name !== name);
    this.write();
  }

  async phoneBlock(code) {
    this.phoneBlockName(this.phoneName(code));
    return this.phoneView();
  }

  async phoneBlockTown(id) {
    const m = [...this.phoneData().town, ...(this.phoneData().posts || [])].find(x => x.id === id);
    this.phoneBlockName(m && m.from);
    return this.phoneTown();
  }

  async phoneUnblock(code) {
    const ph = this.phoneData();
    const name = this.phoneName(code);
    ph.blocked = ph.blocked.filter(n => n !== name);
    this.write();
    return this.phoneView();
  }

  async phoneSend(code, phrase, sticker, photo) {
    const ph = this.phoneData();
    if (phrase != null && !PHONE_PHRASES[phrase]) throw new Error("Unknown phrase");
    if (sticker != null && !stickerValid(sticker)) throw new Error("Unknown sticker");
    if (phrase == null && sticker == null && photo == null) throw new Error("Pick something to say first");
    const now = Date.now();
    const reply = name => {
      const card = this.cardFor(name);
      const moods = ["happy", "love", "laugh", "wow", "hi", "party", "shy"];
      return {
        id: ph.nextId++, from: name, at: now + 2000 + Math.random() * 3000,
        phrase: [43, 46, 12, 13, 11, 18, 50, 51, 53, 47][Math.floor(Math.random() * 10)],
        sticker: Math.random() < 0.7 ? card.avatar + ":" + moods[Math.floor(Math.random() * moods.length)] : null,
      };
    };
    if (code == null) {
      if (photo) throw new Error("Photos only go to friends");
      const mine = ph.town.filter(m => m.from === "you");
      if (mine.length && now - mine[mine.length - 1].at < 10000) throw new Error("Wait a little before the next one");
      ph.town.push({ id: ph.nextId++, from: "you", phrase, sticker, at: now });
      ph.town.push(reply(["Hazel", "Juniper", "Moss", "Bramble"].filter(n => !ph.blocked.includes(n))[Math.floor(Math.random() * 3)] || "Hazel"));
      ph.town = ph.town.slice(-60);
      this.write();
      return this.phoneTown();
    }
    const name = this.phoneName(code);
    if (!ph.friends.includes(name)) throw new Error("You're not friends with them (yet)");
    let photoId = null;
    if (photo) {
      if (!/^data:image\/png;base64,/.test(photo) || photo.length > 200000) throw new Error("That photo is too big");
      this.photos = this.photos || {};
      photoId = ph.nextId++;
      this.photos[photoId] = photo;
    }
    ph.chats[name] = ph.chats[name] || [];
    ph.chats[name].push({ id: ph.nextId++, from: "you", phrase, sticker, photo: photoId, at: now });
    const r = reply(name);
    if (photo) r.phrase = [18, 11, 13, 19][Math.floor(Math.random() * 4)];
    ph.chats[name].push(r);
    ph.chats[name] = ph.chats[name].slice(-60);
    this.write();
    return this.phoneChat(code);
  }

  async phonePhoto(id) {
    return (this.photos || {})[id] || null;
  }

  async phoneReport(id) {
    return { message: "Thanks for telling us. A grown up will look at it" };
  }

  // Pawgram in local mode: the pretend players post stickers, your posts keep their photo in the save
  pawgramData() {
    const ph = this.phoneData();
    if (!ph.posts) {
      const at = Date.now() - 5 * 3600000;
      ph.posts = [
        { id: ph.nextId++, from: "Hazel", phrase: 65, sticker: "dog:happy", at, likers: ["Juniper", "Moss"] },
        { id: ph.nextId++, from: "Moss", phrase: 75, sticker: "raccoon:wow", at: at + 2 * 3600000, likers: ["Bramble"] },
        { id: ph.nextId++, from: "Juniper", phrase: 67, sticker: "cat:love", at: at + 3 * 3600000, likers: [] },
      ];
    }
    return ph.posts;
  }

  async pawgramFeed() {
    const ph = this.phoneData();
    const posts = this.pawgramData().filter(p => !ph.blocked.includes(p.from)).slice().sort((a, b) => b.at - a.at);
    return JSON.parse(JSON.stringify({
      posts: posts.map(p => ({ ...this.phoneMsg(p), likes: p.likers.length, liked: p.likers.includes("you") })),
    }));
  }

  async pawgramPost(photo, phrase, sticker) {
    const ph = this.phoneData();
    const posts = this.pawgramData();
    if (phrase != null && !PHONE_PHRASES[phrase]) throw new Error("Unknown phrase");
    if (sticker != null && !stickerValid(sticker)) throw new Error("Unknown sticker");
    if (photo == null && sticker == null) throw new Error("Pick a photo or a sticker for your post");
    if (posts.filter(p => p.from === "you" && Date.now() - p.at < 86400000).length >= 5) {
      throw new Error("You posted 5 times today, that's the most. Post more tomorrow!");
    }
    if (photo && (!/^data:image\/png;base64,/.test(photo) || photo.length > 200000)) throw new Error("That photo is too big");
    posts.push({ id: ph.nextId++, from: "you", phrase, sticker, photo: photo || null, at: Date.now(), likers: [] });
    // keep the save small, photos are big
    const mine = posts.filter(p => p.from === "you");
    for (const old of mine.slice(0, -8)) posts.splice(posts.indexOf(old), 1);
    this.write();
    return this.pawgramFeed();
  }

  async pawgramLike(id) {
    const p = this.pawgramData().find(x => x.id === id);
    if (!p) throw new Error("That post is gone");
    p.likers = p.likers.includes("you") ? p.likers.filter(n => n !== "you") : [...p.likers, "you"];
    this.write();
    return { likes: p.likers.length, liked: p.likers.includes("you") };
  }

  async pawgramDelete(id) {
    const ph = this.phoneData();
    ph.posts = this.pawgramData().filter(p => !(p.id === id && p.from === "you"));
    this.write();
    return this.pawgramFeed();
  }

  // ---------- market ----------
  // Local mode has no other players, so a few pretend traders sell things to practice with.
  // Your own listings just wait there until you cancel them

  market() {
    if (!this.save.market) {
      const at = Date.now();
      this.save.market = {
        nextId: 5, pot: 0, week: weekStart(), weekBest: {},
        listings: [
          { id: 1, kind: "sell", thing: { kind: "item", id: "cap" }, price: 45, seller: "Hazel", createdAt: at },
          { id: 2, kind: "sell", thing: { kind: "skin", id: "raccoon" }, price: 400, seller: "Juniper", createdAt: at },
          { id: 3, kind: "swap", thing: { kind: "item", id: "shades" }, want: { kind: "item", id: "flower" }, seller: "Moss", createdAt: at },
          { id: 4, kind: "sell", thing: { kind: "item", id: "armchair" }, price: 70, seller: "Bramble", createdAt: at },
        ],
      };
    }
    return this.save.market;
  }

  has(t) {
    return t.kind === "skin" ? this.save.skins.includes(t.id) : this.save.items.includes(t.id);
  }

  give(t) {
    if (this.has(t)) return false;
    (t.kind === "skin" ? this.save.skins : this.save.items).push(t.id);
    return true;
  }

  take(t) {
    const pet = this.save.pet;
    if (t.kind === "skin" && pet.skin === t.id) {
      throw new Error("That's your Pal right now. Switch to another animal in Skins first");
    }
    if (!this.has(t)) throw new Error("You don't have that one");
    if (t.kind === "skin") {
      this.save.skins = this.save.skins.filter(id => id !== t.id);
      return;
    }
    this.save.items = this.save.items.filter(id => id !== t.id);
    for (const slot of Object.keys(pet.outfit)) if (pet.outfit[slot] === t.id) pet.outfit[slot] = null;
    if (pet.book.cover === t.id) pet.book.cover = "cover_leather";
    if (pet.book.bookmark === t.id) pet.book.bookmark = "mark_red";
    for (const decor of Object.values(pet.decor)) {
      if (Array.isArray(decor.spots)) decor.spots = decor.spots.map(id => (id === t.id ? null : id));
    }
  }

  marketReply(message = null) {
    const m = this.market();
    const today = Date.parse(todayString() + "T00:00:00Z");
    const mine = l => l.seller === "you";
    const named = l => ({ ...l, mine: mine(l), seller: mine(l) ? "you" : l.seller, sellerCard: this.cardFor(l.seller) });
    const myPoints = m.week === weekStart() ? Object.values(m.weekBest).reduce((a, b) => a + b, 0) : 0;
    const leaders = [
      { name: "Hazel", points: 420, me: false },
      { name: "Juniper", points: 260, me: false },
      { name: "Moss", points: 150, me: false },
    ];
    if (myPoints > 0) leaders.push({ name: this.save.pet.name + "'s owner", points: myPoints, me: true });
    leaders.sort((a, b) => b.points - a.points);
    for (const x of leaders) x.card = this.cardFor(x.name);
    const market = {
      open: m.listings.filter(l => l.status === undefined && !mine(l)).map(named),
      mine: m.listings.filter(l => l.status === undefined && mine(l)).map(named),
      history: m.listings.filter(l => l.status === "sold" || l.status === "swapped")
        .sort((a, b) => b.closedAt - a.closedAt).slice(0, 20).map(named),
      listedToday: m.listings.filter(l => mine(l) && l.createdAt >= today).length,
      tradedToday: m.listings.filter(l => l.buyer === "you" && l.closedAt >= today).length,
      prizes: {
        pot: m.pot, weekEndsAt: weekStart() + 7 * 86400000, leaders, myPoints,
        lastWinners: [],
      },
    };
    return JSON.parse(JSON.stringify({ state: this.state(), market, message }));
  }

  async marketView() {
    return this.marketReply();
  }

  async marketList(thing, price, want) {
    const r = RULES.market;
    const m = this.market();
    if (!marketTradeable(thing)) throw new Error("That one can't go on the market");
    if (want) {
      if (!marketTradeable(want)) throw new Error("You can't ask for that one");
      if (want.kind === thing.kind && want.id === thing.id) throw new Error("Ask for something different");
      if (this.has(want)) throw new Error("You already have that one");
    } else if (!(price >= r.minPrice && price <= r.maxPrice)) {
      throw new Error("The price must be from " + r.minPrice + " to " + r.maxPrice + " Sparkles");
    }
    const view = this.marketReply().market;
    if (view.mine.length >= r.maxOpen) throw new Error("You can have " + r.maxOpen + " things on the market at once. Cancel one first");
    if (view.listedToday >= r.listsPerDay) throw new Error("That's " + r.listsPerDay + " for today. Come back tomorrow!");
    this.take(thing);
    m.listings.push({
      id: m.nextId++, kind: want ? "swap" : "sell", thing, price: want ? null : Math.floor(price),
      want: want || null, seller: "you", createdAt: Date.now(),
    });
    this.write();
    return this.marketReply();
  }

  async marketCancel(id) {
    const m = this.market();
    const l = m.listings.find(x => x.id === id && x.seller === "you" && x.status === undefined);
    if (!l) throw new Error("That one is already gone");
    m.listings = m.listings.filter(x => x !== l);
    let message = null;
    if (!this.give(l.thing)) {
      // you got another one meanwhile, so you get what it's worth
      if (l.thing.kind === "skin") {
        this.save.wallets[l.thing.id] = (this.save.wallets[l.thing.id] || 0) + RULES.extraCodeCurrency;
        message = "You already have a " + SKINS[l.thing.id].name + " again, so you got 100 of its money instead";
      } else {
        const item = ITEMS[l.thing.id];
        if (item.animal) this.save.wallets[item.animal] = (this.save.wallets[item.animal] || 0) + item.price;
        else this.save.pet.sparkles += item.price;
        message = "You already have the " + item.name + " again, so you got its shop price back";
      }
    }
    this.write();
    return this.marketReply(message);
  }

  openListing(id, kind) {
    const l = this.market().listings.find(x => x.id === id && x.status === undefined && x.kind === kind);
    if (!l) throw new Error("Someone was faster, that one is gone");
    if (l.seller === "you") throw new Error("That one is yours");
    if (this.marketReply().market.tradedToday >= RULES.market.tradesPerDay) {
      throw new Error("That's " + RULES.market.tradesPerDay + " trades for today. Come back tomorrow!");
    }
    if (this.has(l.thing)) throw new Error("You already have that one");
    return l;
  }

  async marketBuy(id) {
    const l = this.openListing(id, "sell");
    if (this.save.pet.sparkles < l.price) throw new Error("Not enough Sparkles, play a game!");
    this.save.pet.sparkles -= l.price;
    l.fee = marketFee(l.price);
    this.market().pot += l.fee;
    this.give(l.thing);
    Object.assign(l, { status: "sold", buyer: "you", closedAt: Date.now() });
    this.write();
    return this.marketReply();
  }

  async marketSwap(id) {
    const l = this.openListing(id, "swap");
    if (!this.has(l.want)) throw new Error("You need the " + thingName(l.want) + " for this swap");
    this.take(l.want);
    this.give(l.thing);
    Object.assign(l, { status: "swapped", buyer: "you", closedAt: Date.now() });
    this.write();
    return this.marketReply();
  }
}
