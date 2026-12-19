// Secrets in the town book. A page of ??? cards and nobody says how to get them.
// You find them by trying odd things. When you get close a little riddle shows up on the card
// (once, kept in this browser), the rest you have to work out yourself.
// near: you're close, found: you did it. Both are checked every second, taps call secretMoonTap
// and secretTickle. Same ids as sql/046_town_secrets.sql, the Sparkles too
// On localhost ?month=7 pretends it's July, like ?hour and ?weather

const SECRET_SPARKLES = 25;
// golden paw prints, one per secret and more for the whole page (sql/048_secret_paws.sql)
const SECRET_PAWS = 1;
const SECRET_PAGE_PAWS = 3;
const SECRET_PRIZE = "secretkey";
const SECRET_HINTS_KEY = "pocket-pals-secret-hints";
const SECRET_WALK_KEY = "pocket-pals-secret-walk";
const SECRET_NAP_KEY = "pocket-pals-secret-nap";
const WALK_PLACES = ["park", "market", "cafe", "salon", "library", "pond", "boutique", "vet"];

function secretMonth() {
  const fake = new URLSearchParams(location.search).get("month");
  return fake !== null ? Number(fake) : new Date().getMonth() + 1;
}

function hereGroup() {
  return PLACES[room] ? PLACES[room].group : null;
}

function wearingChristmas() {
  return Object.values(state.pet.outfit || {}).some(id => ITEMS[id] && ITEMS[id].season === "christmas");
}

function palNapping() {
  return room === "bedroom" && roomState.lightsOff && roomState.inBed;
}

function napHours() {
  const since = Number(localStorage.getItem(SECRET_NAP_KEY) || 0);
  return since ? (Date.now() - since) / 3600000 : 0;
}

function walkedToday() {
  try {
    const w = JSON.parse(localStorage.getItem(SECRET_WALK_KEY) || "null");
    return w && w.day === new Date().toDateString() ? w.places : [];
  } catch (e) {
    return [];
  }
}

const moonTaps = { n: 0, at: 0 };
const tickles = [];

const SECRETS = {
  moon: {
    name: "The winking moon", icon: "wish",
    found: () => room === "garden" && isNight() && moonTaps.n >= 10,
    near: () => room === "garden" && isNight() && moonTaps.n >= 3,
    hint: "Knock knock, says the sky. Who's there? Keep knocking...",
    done: "You tapped the moon 10 times and it winked back!",
  },
  midnight: {
    name: "Midnight books", icon: "clock",
    found: () => hereGroup() === "library" && currentHour() < 0.17,
    near: () => hereGroup() === "library" && (currentHour() >= 22 || currentHour() < 1),
    hint: "Hoo... the books wake up when both clock hands point up.",
    done: "At midnight the library books whispered their stories to you.",
  },
  summerxmas: {
    name: "Snow in summer", icon: "snowflake",
    found: () => wearingChristmas() && [6, 7, 8].includes(secretMonth()),
    near: () => wearingChristmas() && ![12, 1].includes(secretMonth()),
    hint: "These cozy clothes dream of the hottest days of the year.",
    done: "You wore Christmas clothes in the middle of summer. Silly and brave!",
  },
  longnap: {
    name: "The longest nap", icon: "zzz",
    found: () => napHours() >= 24,
    near: () => napHours() >= 1,
    hint: "Your Pal yawns: just a liiittle longer... like a whole day and night?",
    done: "Your Pal slept a whole day and night. Best nap in town!",
  },
  earlybird: {
    name: "Early bird", icon: "croissant",
    found: () => hereGroup() === "cafe" && currentHour() >= 5 && currentHour() < 6,
    near: () => hereGroup() === "cafe" && currentHour() >= 6 && currentHour() < 9,
    hint: "Barley mumbles: you just missed the very first buns... before the sun...",
    done: "You got to the café before sunrise and Barley shared the first warm bun.",
  },
  townwalk: {
    name: "Town explorer", icon: "acorn",
    found: () => walkedToday().length >= WALK_PLACES.length,
    near: () => walkedToday().length >= 4,
    hint: "Your Pal's paws tingle. So many places today... why not every single one?",
    done: "You visited every place in town in one day!",
  },
  giggles: {
    name: "Giggle fit", icon: "heart",
    found: () => tickles.length >= 15,
    near: () => tickles.length >= 7,
    hint: "Hee hee... HEE HEE... your Pal is about to burst! Faster!",
    done: "You tickled your Pal so fast it got a giggle fit!",
  },
  rainpond: {
    name: "Rainy day frog", icon: "drop",
    found: () => hereGroup() === "pond" && weatherNow() === "rain",
    near: () => hereGroup() === "pond" && weatherNow() === "cloudy",
    hint: "Queen Lily croaks: my pond is too dry. Come back when the sky cries.",
    done: "Queen Lily danced in the rain with you at the pond!",
  },
};

const SECRET_ORDER = Object.keys(SECRETS);

let secretInfo = null;
const secretAsking = new Set();

function secretHints() {
  try {
    return JSON.parse(localStorage.getItem(SECRET_HINTS_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

async function loadSecrets() {
  if (!state || !state.pet) return;
  try {
    secretInfo = await backend.townSecrets();
  } catch (e) {
    return;
  }
  if (!$("book-box").classList.contains("hidden")) fillBook();
}

async function foundSecret(id) {
  if (secretAsking.has(id)) return;
  secretAsking.add(id);
  let result;
  try {
    result = await backend.findSecret(id);
  } catch (e) {
    secretAsking.delete(id);
    return;
  }
  secretAsking.delete(id);
  secretInfo = { found: result.found, sparkles: result.sparkles };
  state = result.state;
  refreshPanel();
  if (result.got) {
    music.sfx("chime");
    pal.hop = 0.4;
    for (let i = 0; i < 3; i++) pal.floaters.push({ icon: "heart", x: pal.x + 4 + i * 5, y: pal.y - 2 - i * 2, life: 1.2 + i * 0.2 });
    showPopup("You found a secret!", SECRETS[id].done + " It's in your Town book now. +" + result.got + " Sparkles and a golden paw print", state.pet.skin, SECRETS[id].icon);
  }
  if (result.prize) setTimeout(() => showSecretPrize(), 3500);
  if (!$("book-box").classList.contains("hidden")) fillBook();
}

function showSecretPrize() {
  const item = ITEMS[SECRET_PRIZE];
  showPopup("Every secret found!", "You found all " + SECRET_ORDER.length + " secrets in town, so you get the " + item.name +
    ". Nobody else knows how to get it!", state.pet.skin);
  const c = $("popup-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawPal(c, state.pet.skin, 10, 12, "happy", false, { [item.slot]: SECRET_PRIZE }, activeDye());
}

function checkSecrets() {
  if (!state || !state.pet || !secretInfo || minigame || talk || tourActive()) return;
  const g = hereGroup();
  if (WALK_PLACES.includes(g)) {
    const places = walkedToday();
    if (!places.includes(g)) localStorage.setItem(SECRET_WALK_KEY, JSON.stringify({ day: new Date().toDateString(), places: [...places, g] }));
  }
  if (palNapping()) {
    if (!localStorage.getItem(SECRET_NAP_KEY)) localStorage.setItem(SECRET_NAP_KEY, String(Date.now()));
  }
  const t = performance.now();
  while (tickles.length && t - tickles[0] > 10000) tickles.shift();
  if (t - moonTaps.at > 8000) moonTaps.n = 0;

  const hints = secretHints();
  for (const id of SECRET_ORDER) {
    if (secretInfo.found.includes(id)) continue;
    const s = SECRETS[id];
    if (s.found()) {
      foundSecret(id);
    } else if (!hints.includes(id) && s.near()) {
      hints.push(id);
      localStorage.setItem(SECRET_HINTS_KEY, JSON.stringify(hints));
      toast("Hmm... something secret is close. \u201c" + s.hint + "\u201d");
      music.sfx("pop");
    }
  }
  // the nap only counts while the lights stay off. Saved, so closing the game doesn't wake your Pal
  if (!palNapping() && localStorage.getItem(SECRET_NAP_KEY) && !secretAsking.has("longnap") && napStarted) localStorage.removeItem(SECRET_NAP_KEY);
}

// coming back to the game: a nap that was going on when you left counts, then it's over
let napStarted = false;
function napCheckOnStart() {
  if (napStarted) return;
  napStarted = true;
  if (napHours() >= 24 && secretInfo && !secretInfo.found.includes("longnap")) foundSecret("longnap");
}

function secretMoonTap(x, y) {
  if (!isNight() || !inBox(x, y, { x: 16, y: 1, w: 12, h: 11 })) return false;
  const t = performance.now();
  moonTaps.n = t - moonTaps.at > 8000 ? 1 : moonTaps.n + 1;
  moonTaps.at = t;
  return false;
}

function secretTickle() {
  tickles.push(performance.now());
}

// the page in the book
function secretsPage() {
  const found = secretInfo ? secretInfo.found : [];
  const hints = secretHints();
  const section = document.createElement("div");
  section.className = "book-page";
  section.dataset.place = "secrets";
  const head = document.createElement("h3");
  head.textContent = "Secrets " + found.length + "/" + SECRET_ORDER.length;
  const note = document.createElement("p");
  note.className = "small";
  note.textContent = "Nobody knows how to find these. Explore, try silly things, come back at odd times...";
  const grid = document.createElement("div");
  grid.className = "piece-grid";
  for (const id of SECRET_ORDER) {
    const s = SECRETS[id];
    const have = found.includes(id);
    const el = document.createElement("div");
    el.className = "piece-card secret" + (have ? "" : " locked");
    const c = document.createElement("canvas");
    c.width = 11;
    c.height = 11;
    const ctx = c.getContext("2d");
    px(ctx, 0, 0, 11, 11, have ? "#4a3a6a" : "#3a2e3e");
    px(ctx, 1, 1, 9, 9, have ? "#f4ecdc" : "#4e4252");
    if (have) drawIcon(ctx, s.icon, 3, 3);
    else drawGrid(ctx, ["aaa", "..a", ".aa", "...", ".a."], 4, 3, { a: "#c8b0e0" });
    const name = document.createElement("b");
    name.textContent = have ? s.name : "???";
    const how = document.createElement("span");
    how.className = "small";
    how.textContent = have ? s.done : hints.includes(id) ? "\u201c" + s.hint + "\u201d" : "???";
    el.append(c, name, how);
    grid.append(el);
  }
  const item = ITEMS[SECRET_PRIZE];
  const prize = document.createElement("div");
  const won = state.items.includes(SECRET_PRIZE);
  prize.className = "piece-card prize" + (won ? "" : " locked");
  const pc = document.createElement("canvas");
  pc.width = 28;
  pc.height = 28;
  if (won) drawPal(pc.getContext("2d"), state.pet.skin, 4, 10, "happy", false, { [item.slot]: SECRET_PRIZE }, activeDye());
  else drawGrid(pc.getContext("2d"), ["aaaa", "...a", "..aa", ".a..", "....", ".a.."], 12, 10, { a: "#c8b0e0" });
  const pn = document.createElement("b");
  pn.textContent = won ? item.name : "???";
  const ph = document.createElement("span");
  ph.className = "small";
  ph.textContent = won ? "Yours! It's in the Wardrobe" : "Find every secret to win it";
  prize.append(pc, pn, ph);
  grid.append(prize);
  section.append(head, note, grid);
  return section;
}

// the necklace for finding them all. Only from the secrets, free, can't go on the Market
ITEMS[SECRET_PRIZE] = {
  name: "Secret key necklace", slot: "neck", price: 0, gift: true, secretPrize: true,
  x: 6, y: 9,
  colors: { c: "#b08a3a", k: "#e8c860", K: "#8a6a2a" },
  rows: [
    "c......c",
    ".c....c.",
    "..cccc..",
    "...kk...",
    "...kK...",
    "...k....",
    "...kk...",
  ],
};

setInterval(() => {
  if (!state || !state.pet) return;
  if (!secretInfo) {
    if (!secretAsking.has("load")) {
      secretAsking.add("load");
      loadSecrets().then(() => {
        secretAsking.delete("load");
        napCheckOnStart();
      });
    }
    return;
  }
  checkSecrets();
}, 1000);
