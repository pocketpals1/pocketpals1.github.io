// The Today board (the Quests button) and the big goal.
// Today shows everything you can do right now, so you never have to go looking: a wish, plants
// to water or pick, visitors, someone in town who needs a hand, a letter, the phone, the season shop.
// The big goal is a long ladder of steps, levels and saving up for the premium rooms and buildings,
// and every step gives Sparkles and a golden paw print. Same steps and prizes as sql/050_big_goal.sql, change both!

// ---------- the big goal ----------

// premium places in the order you can get them
const GOAL_PLACES = ["attic", "greenhouse", "arcade", "musicroom", "aquarium", "spa", "observatory"];

// [{ kind: level|save|own|all, target, n, sparkles, paws }], step 1 is GOAL_STEPS[0]
const GOAL_STEPS = (() => {
  const steps = [];
  let level = 1;
  for (const id of GOAL_PLACES) {
    const p = PREMIUM[id];
    for (level++; level <= p.level; level++) steps.push({ kind: "level", target: null, n: level, sparkles: 10 + level * 5, paws: 1 });
    level = p.level;
    steps.push({ kind: "save", target: id, n: p.price / 2, sparkles: p.price / 25, paws: 1 });
    steps.push({ kind: "own", target: id, n: p.price, sparkles: p.price / 20, paws: 1 });
  }
  steps.push({ kind: "all", target: null, n: 0, sparkles: 300, paws: 3 });
  return steps;
})();

// how many steps you collected, from the backend
let goalInfo = null;
let goalWasReady = false;

function goalStepDone(s, st = state) {
  const pet = st.pet;
  if (s.kind === "level") return levelFromXp(pet.xp) >= s.n;
  if (s.kind === "save") return pet.sparkles >= s.n || st.items.includes(s.target);
  if (s.kind === "own") return st.items.includes(s.target);
  return true;
}

function goalNext() {
  return goalInfo ? GOAL_STEPS[goalInfo.claimed] || null : null;
}

function goalReady() {
  const s = goalNext();
  return !!(s && state && state.pet && goalStepDone(s));
}

function goalPlaceName(id) {
  return "the " + PREMIUM[id].name;
}

function goalText(s) {
  if (s.kind === "level") return "Get your Pal to level " + s.n;
  if (s.kind === "save") return "Save " + s.n + " Sparkles for " + goalPlaceName(s.target);
  if (s.kind === "own") return (PREMIUM[s.target].home ? "Add " : "Open ") + goalPlaceName(s.target) + (PREMIUM[s.target].home ? " to your house" : " on the Map");
  return "Your dream home is finished! Collect the big prize";
}

function goalHow(s) {
  if (s.kind === "level") return "Care for your Pal, play games and do quests to get XP.";
  if (s.kind === "save") return "Play games, do quests and make wishes come true to earn Sparkles.";
  if (s.kind === "own") return state.pet.sparkles >= s.n ? "You have enough Sparkles! Get it now" : "It costs " + s.n + " Sparkles, keep saving!";
  return "";
}

// [have, need] for the bar
function goalProgress(s) {
  const pet = state.pet;
  if (s.kind === "level") return [Math.min(pet.xp, (s.n - 1) * RULES.xpPerLevel), (s.n - 1) * RULES.xpPerLevel];
  if (s.kind === "all") return [1, 1];
  if (state.items.includes(s.target)) return [1, 1];
  return [Math.min(pet.sparkles, s.n), s.n];
}

async function loadGoal() {
  if (!state || !state.pet || loadGoal.busy) return;
  loadGoal.busy = true;
  try {
    goalInfo = await backend.bigGoal();
  } catch (e) {
    return;
  } finally {
    loadGoal.busy = false;
  }
  goalWasReady = goalReady();
  showQuestDot();
  if (!$("quests-box").classList.contains("hidden")) fillToday();
}

// after anything changed: did the next step just get done?
function goalChanged() {
  if (!goalInfo) return;
  const ready = goalReady();
  if (ready && !goalWasReady && !tourActive()) {
    toast("Big goal step done! Collect your prize in Today");
    music.sfx("chime");
  }
  goalWasReady = ready;
}

async function claimGoal() {
  const result = await act(() => backend.claimGoal());
  if (!result) return;
  state = result.state;
  goalInfo = { claimed: result.claimed };
  goalWasReady = goalReady();
  refreshPanel();
  showQuestDot();
  fillToday();
  const next = goalNext();
  const paws = result.paws === 1 ? "a golden paw print" : result.paws + " golden paw prints";
  let text = "You got " + result.sparkles + " Sparkles and " + paws + (result.steps > 1 ? " for " + result.steps + " steps!" : "!");
  text += next ? " Next step: " + goalText(next).replace(/^./, c => c.toLowerCase()) + "." : " You did the whole big goal. Your Pal has the best home in town!";
  showPopup(next ? "Big goal step done!" : "Big goal done!", text, state.pet.skin, "wish");
  music.sfx("chime");
}

function goalGo(s) {
  if (s.kind === "save") {
    closeBoxes();
    openBox("games-box");
    fillGames();
  } else if (s.kind === "own") {
    openBox("premium-box");
  } else {
    document.getElementById("quest-list").scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

function fillGoal() {
  const card = $("goal-card");
  card.innerHTML = "";
  if (!goalInfo) {
    card.textContent = "Looking at your big goal...";
    return;
  }
  const s = goalNext();
  if (!s) {
    card.textContent = "You did the whole big goal! Every room and building is yours.";
    return;
  }
  const done = goalStepDone(s);
  const [have, need] = goalProgress(s);
  // steps you can collect in one go, the prize helps with saving steps
  let ready = 0;
  let prizeSum = 0;
  if (done) {
    const st = { pet: { ...state.pet }, items: state.items };
    for (let i = goalInfo.claimed; GOAL_STEPS[i] && goalStepDone(GOAL_STEPS[i], st); i++) {
      ready++;
      prizeSum += GOAL_STEPS[i].sparkles;
      st.pet.sparkles += GOAL_STEPS[i].sparkles;
    }
  }
  const row = document.createElement("div");
  row.className = "milestone";
  const prize = document.createElement("span");
  prize.className = "quest-prize";
  prize.textContent = (done ? prizeSum : s.sparkles) + " Sparkles";
  const name = document.createElement("b");
  name.textContent = goalText(s);
  const what = document.createElement("div");
  what.className = "small";
  what.textContent = !done ? goalHow(s) : ready > 1 ? "Done! " + ready + " steps are ready, collect them all" : "Done! Collect your prize";
  const track = document.createElement("div");
  track.className = "milestone-bar";
  const bar = document.createElement("i");
  bar.style.width = (have / need) * 100 + "%";
  track.append(bar);
  const step = document.createElement("small");
  step.textContent = "Step " + (goalInfo.claimed + 1) + " of " + GOAL_STEPS.length;
  if (done) {
    const get = document.createElement("button");
    get.className = "big quest-go";
    get.textContent = "Collect";
    get.onclick = claimGoal;
    prize.append(get);
  } else if (s.kind !== "level") {
    const go = document.createElement("button");
    go.className = "light quest-go";
    go.textContent = "Go";
    go.onclick = () => goalGo(s);
    prize.append(go);
  }
  row.append(prize, name, what, track, step);
  card.append(row);
}

// ---------- today ----------

// other features add what they have with TODAY_THINGS.push(() => rows): a function that gives
// null, one row or a list of rows { icon, text, go, button }. icon is a name from ICONS in art.js,
// go runs when the button is tapped, button is its label (Go if left out)
const TODAY_THINGS = [];

const NEED_TODAY = {
  hungry: ["hungry", "is hungry", "eat"],
  sleepy: ["sleepy", "is sleepy", "sleep"],
  dirty: ["dirty", "needs a bath", "bath"],
  bored: ["bored", "is bored, play a game together", "play"],
};

function needRow() {
  const need = needBubbleIcon(currentStats());
  if (!need) return null;
  const name = state.pet.name;
  if (need === "cold" || need === "hot") {
    return {
      icon: need, text: name + (need === "cold" ? " is cold, put on something warm" : " is too warm, put on something cool"),
      go: () => { openBox("wardrobe-box"); fillWardrobe(); },
    };
  }
  const [icon, text, quest] = NEED_TODAY[need];
  return { icon, text: name + " " + text, go: () => goToQuest({ id: quest, goal: 1 }, "Today") };
}

function gardenRows() {
  const rows = [];
  const plots = state.pet.garden || [];
  const now = plots.map(p => (p ? plotNow(p) : null));
  if (now.some(n => n && n.grown >= 1)) {
    rows.push({ icon: "sprout", text: "Something in the garden is ready to pick", go: () => goToQuest({ id: "harvest", goal: 1 }, "Today") });
  }
  const dry = now.filter(n => n && n.grown < 1 && !n.wet).length;
  if (dry) {
    rows.push({ icon: "drop", text: dry === 1 ? "A plant needs water" : dry + " plants need water", go: () => goToQuest({ id: "water", goal: 1 }, "Today") });
  }
  if (plots.some(p => !p)) {
    rows.push({ icon: "sprout", text: "There's room to plant seeds in the garden", later: true, go: () => goToQuest({ id: "water", goal: 1 }, "Today") });
  }
  return rows;
}

// the first two people in town who need a hand, then one line for the rest so the list stays short
function helpRows() {
  if (!bookInfo) return [];
  const places = BOOK_ORDER.filter(place => openAsk(place) && TOWN_HELPERS[place]);
  const rows = places.slice(0, 2).map(place => ({
    icon: "hand",
    text: TOWN_BOOK[place].helper + " at the " + TOWN_BOOK[place].name + " needs a hand",
    go: () => {
      const h = TOWN_HELPERS[place];
      if (TOWN_ASKS[bookInfo.asks[place].ask].kind === "bring") {
        goToPlace({ room: h.room, box: h.box, note: "Tap " + TOWN_BOOK[place].helper + " to help" }, "help_" + place, "Help");
        return;
      }
      helpPlace = place;
      goHelp();
    },
  }));
  const more = places.length - 2;
  if (more > 0) {
    rows.push({
      icon: "hand", later: true, button: "Map",
      text: more === 1 ? "1 more friend in town needs a hand" : more + " more friends in town need a hand",
      go: () => { closeBoxes(); openBox("map-box"); },
    });
  }
  return rows;
}

function todayRows() {
  const rows = [];
  const add = r => {
    if (!r) return;
    for (const one of Array.isArray(r) ? r : [r]) if (one) rows.push(one);
  };
  const n = questsToCollect();
  if (n) {
    add({ icon: "gift", text: n === 1 ? "A quest prize is waiting" : n + " quest prizes are waiting", button: "Collect", go: () => $("quests-claim").click() });
  }
  if (wishInfo && wishInfo.wish && !wishInfo.wish.done) {
    add({ icon: wishIcon(wishInfo.wish), text: state.pet.name + " wishes to " + wishShort(wishInfo.wish), go: goToWish });
  }
  add(needRow());
  if (state.pet.waiting && state.pet.waiting.length) {
    add({ icon: "heart", text: state.pet.waiting.length === 1 ? "Someone is visiting your garden" : state.pet.waiting.length + " visitors are in your garden", go: () => goToQuest({ id: "greet", goal: 1 }, "Today") });
  }
  for (const fn of TODAY_THINGS) {
    try {
      add(fn());
    } catch (e) {
      // one broken thing shouldn't hide the rest
    }
  }
  add(gardenRows());
  add(helpRows());
  if (hasNewVersion()) {
    add({ icon: "letter", text: "There's a letter in your mailbox", go: () => goToPlace({ room: "garden", box: () => MAILBOX, note: "Tap the mailbox to read your letter" }, "mail", "Today") });
  }
  if (!$("phone-dot").classList.contains("hidden")) {
    add({ icon: "phone", text: "Something new on your phone", button: "Open", go: () => { closeBoxes(); openPhone(); } });
  }
  const season = currentSeason();
  if (season && SEASONS[season].until) {
    add({ icon: "bauble", text: SEASONS[season].name + " is open, " + seasonTimeLeft(season, true) + " left", later: true, button: "Open", go: () => { closeBoxes(); openBox("season-box"); } });
  }
  // the ones that can wait go last
  return [...rows.filter(r => !r.later), ...rows.filter(r => r.later)];
}

// little pictures for the rows that ICONS doesn't have
const TODAY_ICONS = {
  sprout: { colors: { g: "#6e8a4a", l: "#9ab86a", b: "#7a5236" }, rows: [
    ".l...g.",
    "lll.ggg",
    ".lllgg.",
    "...g...",
    "...g...",
    ".bbbbb.",
    "..bbb..",
  ]},
  hand: { colors: { t: "#d8a878", d: "#8a5a3a" }, rows: [
    ".t.t...",
    ".t.t.t.",
    ".ttttt.",
    "tttttt.",
    ".ttttd.",
    "..tttd.",
    "..ddd..",
  ]},
  gift: { colors: { r: "#b8443a", y: "#e8c860", d: "#7a2a22" }, rows: [
    "..y.y..",
    "...y...",
    "rrryrrr",
    "rrryrrr",
    "dddyddd",
    ".rryrr.",
    ".ddydd.",
  ]},
  letter: { colors: { w: "#f4ecdc", k: "#7a5c48", r: "#b8443a" }, rows: [
    ".......",
    "kkkkkkk",
    "kwkwkwk",
    "kwwkwwk",
    "kwwrwwk",
    "kwwwwwk",
    "kkkkkkk",
  ]},
  phone: { colors: { k: "#3e2e28", s: "#8cc8a8" }, rows: [
    "..kkk..",
    "..sss..",
    "..sss..",
    "..sss..",
    "..sss..",
    "..kkk..",
    "..k.k..",
  ]},
  bauble: { colors: { r: "#b8443a", y: "#e8c860", h: "#e88a7a" }, rows: [
    "...y...",
    "..yyy..",
    ".rrrrr.",
    "rhrrrrr",
    "rrrrrrr",
    ".rrrrr.",
    "..rrr..",
  ]},
};

Object.assign(TODAY_ICONS, {
  pack: { colors: { b: "#8a5a3a", d: "#5a3a22", y: "#e8c860" }, rows: [
    "..ddd..",
    ".d...d.",
    "bbbbbbb",
    "bbbybbb",
    "bdddddb",
    "bbbbbbb",
    ".bbbbb.",
  ]},
  glass: { colors: { k: "#5a4636", g: "#bfe0e8", h: "#ffffff" }, rows: [
    ".kkk...",
    "khggk..",
    "kgggk..",
    "kgggk..",
    ".kkkk..",
    "....kk.",
    ".....kk",
  ]},
});

// trips, the rare plant and today's lost thing, from js/adventures.js
TODAY_THINGS.push(() => {
  if (typeof advWaiting !== "function") return null;
  return advWaiting().map(text => {
    const part = /rare/.test(text) ? "rare" : /lost/.test(text) ? "lost" : "trip";
    const icon = part === "rare" ? "sprout" : part === "lost" ? "glass" : "pack";
    return { icon, text, button: "Open", later: part === "trip" && !tripBack(), go: () => openAdventures(part) };
  });
});

function todayIcon(name) {
  const c = document.createElement("canvas");
  c.width = 9;
  c.height = 9;
  c.className = "today-icon";
  const ctx = c.getContext("2d");
  const icon = TODAY_ICONS[name] || NEED_ICONS[name] || ICONS[name];
  if (icon) drawGrid(ctx, icon.rows, Math.floor((9 - icon.rows[0].length) / 2), Math.floor((9 - icon.rows.length) / 2), icon.colors);
  return c;
}

let todayAskedBook = false;

function fillToday() {
  if (!state || !state.pet) return;
  if (!bookInfo && !todayAskedBook && typeof loadBook === "function") {
    todayAskedBook = true;
    loadBook().then(() => {
      if (!$("quests-box").classList.contains("hidden")) fillToday();
    });
  }
  const list = $("today-list");
  list.innerHTML = "";
  const rows = todayRows();
  if (!rows.length) {
    const p = document.createElement("p");
    p.className = "small";
    p.textContent = "All done for now! Work on your big goal or today's quests below.";
    list.append(p);
  }
  for (const r of rows) {
    const row = document.createElement("div");
    row.className = "today-row";
    const text = document.createElement("span");
    text.textContent = r.text;
    const go = document.createElement("button");
    go.className = r.button === "Collect" ? "big quest-go" : "light quest-go";
    go.textContent = r.button || "Go";
    go.onclick = r.go;
    row.append(todayIcon(r.icon), text, go);
    list.append(row);
  }
  fillGoal();
}
