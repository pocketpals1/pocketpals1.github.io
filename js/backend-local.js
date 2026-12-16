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
    waiting: ["sparrow"],
    lastVisitAt: Date.now(),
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

class LocalBackend {
  constructor() {
    this.save = upgradeSave(JSON.parse(localStorage.getItem(SAVE_KEY) || "null"));
    if (this.save) this.write();
  }

  needsSignIn() { return false; }

  write() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
  }

  state() {
    if (!this.save) return { hasPet: false };
    return JSON.parse(JSON.stringify({ hasPet: true, ...this.save }));
  }

  // brings the bars up to date before changing them, like the database does
  settle() {
    const pet = this.save.pet;
    Object.assign(pet, decayedStats(pet));
    pet.statsUpdatedAt = Date.now();
  }

  change(pet, need, amount) {
    pet[need] = clamp(pet[need] + amount, 0, 100);
  }

  giveXp(amount) {
    const pet = this.save.pet;
    const oldLevel = levelFromXp(pet.xp);
    pet.xp += amount;
    for (let level = oldLevel + 1; level <= levelFromXp(pet.xp); level++) {
      pet.sparkles += levelReward(level);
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
    };
    this.write();
    return this.state();
  }

  async care(action, soap = null) {
    const rule = RULES.care[action];
    if (!rule) throw new Error("Unknown action " + action);
    this.settle();
    const pet = this.save.pet;
    if (soap && (!SOAPS[soap] || !owns(this.save, soap))) throw new Error("You don't have that soap");
    for (const need of NEEDS) if (rule[need]) this.change(pet, need, rule[need]);
    if (action === "bath" && soap && soap !== "soap_plain") this.change(pet, "fun", RULES.soapFun);
    this.giveXp(rule.xp || 0);
    if (action === "sleep") this.dream();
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
    const effect = foodEffect(food, pet.skin);
    this.change(pet, "hunger", effect.hunger);
    this.change(pet, "fun", effect.fun);
    this.giveXp(5);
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
    if (gardenThings(this.save).includes("swing")) {
      this.settle();
      this.change(pet, "fun", 5);
    }
    this.write();
    return { state: this.state(), sparkles, first, gift, tierDone };
  }

  async finishGame(game, score) {
    if (!GAMES[game]) throw new Error("Unknown game");
    const g = RULES.minigame;
    score = clamp(Math.floor(score), 0, g.maxScore);
    this.settle();
    const pet = this.save.pet;
    const sparkles = sparklesForScore(score);
    const xp = xpForScore(score);
    pet.sparkles += sparkles;
    for (const need of NEEDS) this.change(pet, need, g[need]);
    this.save.bestScores[game] = Math.max(this.save.bestScores[game] || 0, score);
    this.giveXp(xp);

    const unlocked = newAchievements(this.save.bestScores, this.save.items);
    for (const a of unlocked) this.save.items.push(a.item);
    this.write();
    return { state: this.state(), sparkles, xp, achievements: unlocked.map(a => a.id) };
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

  async setDecor(roomId, wall, floor, spots, curtain = "none") {
    if (!CURTAINS[curtain]) throw new Error("Unknown curtains");
    if (!ROOM_SPOTS[roomId]) throw new Error("Unknown room");
    if (!WALLS[wall] || !FLOORS[floor]) throw new Error("Unknown wallpaper or floor");
    if (spots.length > ROOM_SPOTS[roomId].length) throw new Error("Too many spots");
    for (const id of spots) {
      if (id && !(FURNITURE[id] && owns(this.save, id))) throw new Error("Buy that furniture first");
      if (id && FURNITURE[id].outdoor && roomId !== "garden") throw new Error("That one only goes in the garden");
    }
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
    const pet = this.save.pet;
    const item = ITEMS[itemId];
    if (!item || item.price === 0) throw new Error("You can't buy that");
    if (this.save.items.includes(itemId)) throw new Error("You already have that one");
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
    if (wearable && (!item.animal || item.animal === pet.skin)) pet.outfit[item.slot] = itemId;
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
    this.save.pet.outfit[item.slot] = itemId;
    this.write();
    return this.state();
  }

  async takeOff(slot) {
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
}
