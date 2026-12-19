// The secret island: take the ferry from the bottom right corner of the Map.
// It starts overgrown, only the ferry dock is open. Golden paw prints (js/paws.js) clear one part
// at a time, in the order of ISLAND_PARTS. Each open part has things to do, a find spot (one find a day,
// island-only clothes) and some parts have island folk to chat with.
// The numbers here are in sql/051_secret_island.sql too, change both!

const ISLAND_PARTS = [
  { id: "island_beach",      name: "Sunny beach",    cost: 3,  finds: ["shellnecklace", "starclip"],
    clear: "The vines are gone and there's a sunny beach with soft sand and a palm tree!" },
  { id: "island_pools",      name: "Rock pools",     cost: 5,  finds: ["snorkel"],
    clear: "Behind the beach: rock pools full of crabs, starfish and little shiny things." },
  { id: "island_lighthouse", name: "Lighthouse",     cost: 8,  finds: ["captainhat", "seasidetop"],
    clear: "A path up the cliff to an old lighthouse. Someone lives there..." },
  { id: "island_cafe",       name: "Driftwood café", cost: 12, finds: ["flowerlei"],
    clear: "A tiny café made of driftwood! A puffin is wiping the counter." },
  { id: "island_grove",      name: "Firefly grove",  cost: 15, finds: ["fireflycrown"],
    clear: "The last path leads into a secret grove with a waterfall and fireflies." },
];
const ISLAND_PART = Object.fromEntries(ISLAND_PARTS.map(p => [p.id, p]));
const FIND_SPARKLES = 5;

PLACES.island = {
  group: "island", name: "Ferry dock", tune: "island", outdoor: true,
  hint: "The secret island! Tap the signpost for the island map. Golden paw prints clear the overgrown paths. Sit on the pier, look through the telescope or tap Captain Pim to chat.",
  travel: ["Boarding the ferry...", "Splish, splash, across the sea...", "Land ho!"],
};
TOWN_IDS.push("island");
PLACE_ORDER.island = ["island"];
ROOMS.island = { name: PLACES.island.name, hint: PLACES.island.hint };
ROOM_START.island = { x: 76, y: 46 };
TRAVEL_TEXTS.island = PLACES.island.travel;

const ISLAND_SCREENS = {
  island: {
    things: {
      sign:   { box: { x: 86, y: 16, w: 22, h: 30 }, tap: () => openIslandMap() },
      scope:  { box: { x: 66, y: 22, w: 14, h: 26 }, act: "seaspy" },
      pier:   { box: { x: 0,  y: 54, w: 34, h: 18 }, act: "pierfeet" },
    },
  },
  island_beach: {
    start: { x: 60, y: 46 },
    hint: "Build a sandcastle, jump the waves or nap under the umbrella. Something is buried where the X is!",
    things: {
      castle: { box: { x: 4,  y: 42, w: 34, h: 26 }, act: "islecastle" },
      waves:  { box: { x: 40, y: 30, w: 28, h: 14 }, act: "wavehop" },
      towel:  { box: { x: 70, y: 26, w: 32, h: 38 }, act: "sunnap" },
      find:   { box: { x: 42, y: 56, w: 20, h: 14 }, tap: () => islandFind("island_beach") },
    },
  },
  island_pools: {
    start: { x: 30, y: 46 },
    hint: "Watch the crab, have a splash in the big rock pool or peek in the little one, something shiny is in there.",
    things: {
      crab:   { box: { x: 4,  y: 38, w: 30, h: 20 }, act: "crabwatch" },
      pool:   { box: { x: 40, y: 50, w: 48, h: 20 }, act: "pooldip" },
      find:   { box: { x: 88, y: 54, w: 22, h: 16 }, tap: () => islandFind("island_pools") },
    },
  },
  island_lighthouse: {
    start: { x: 40, y: 48 },
    hint: "Climb the lighthouse, blow the foghorn or open the old sea chest. Old Barnaby keeps the light, tap him to chat.",
    things: {
      tower:  { box: { x: 62, y: 0,  w: 26, h: 48 }, act: "lightclimb" },
      horn:   { box: { x: 92, y: 28, w: 18, h: 24 }, act: "foghorn" },
      find:   { box: { x: 42, y: 52, w: 20, h: 16 }, tap: () => islandFind("island_lighthouse") },
    },
  },
  island_cafe: {
    start: { x: 40, y: 48 },
    hint: "Poppy makes island treats you can't get anywhere else: coconut drinks and shell cakes. Have a look in the lost and found basket.",
    things: {
      coconut: { box: { x: 30, y: 22, w: 18, h: 18 }, act: "coconut" },
      cake:    { box: { x: 74, y: 20, w: 18, h: 20 }, act: "shellcake" },
      find:    { box: { x: 94, y: 50, w: 18, h: 18 }, tap: () => islandFind("island_cafe") },
    },
  },
  island_grove: {
    start: { x: 40, y: 48 },
    hint: "A shower under the waterfall, a nap in the hammock or a dance with the fireflies. The hollow log glows a little...",
    things: {
      falls:   { box: { x: 0,  y: 2,  w: 28, h: 60 }, act: "isleshower" },
      flies:   { box: { x: 32, y: 24, w: 30, h: 30 }, act: "fireflydance" },
      hammock: { box: { x: 66, y: 26, w: 44, h: 24 }, act: "islehammock" },
      find:    { box: { x: 82, y: 54, w: 24, h: 14 }, tap: () => islandFind("island_grove") },
    },
  },
};

// price 0, all free: island treats aren't sold anywhere. say pops up, pose puts your Pal in place (k is 0..1)
const ISLAND_ACTS = {
  seaspy:       { name: "Telescope", fun: 6, xp: 1, wait: 10, length: 3,
                  say: n => n + " looks through the telescope and sees " + pick(["a whale!", "the town, very tiny.", "a seagull looking back.", "a boat with a funny flag."]),
                  pose: a => pose(76, 36, true) },
  pierfeet:     { name: "Dangle paws", fun: 8, energy: 4, clean: 4, xp: 1, wait: 10, length: 4,
                  say: n => n + " sits on the pier and dangles its paws in the sea. Splish.", pose: a => pose(10, 40 + (Math.floor(a.t * 2) % 2), false) },
  islecastle:   { name: "Sandcastle", fun: 12, energy: -3, clean: -6, xp: 2, wait: 10, length: 4,
                  say: () => pick(["A sandcastle with a moat and a shell door!", "A sandcastle with three towers. And a flag!"]), pose: a => pose(34, 44, true) },
  wavehop:      { name: "Wave jumping", fun: 14, energy: -4, clean: 6, xp: 2, wait: 10, length: 3.5, say: () => "Jump! Splash! Jump! Splash!", pose: waveHop },
  sunnap:       { name: "Beach nap", fun: 4, energy: 12, xp: 1, wait: 10, length: 4, say: n => n + " naps on the towel. Sea sounds are the best lullaby.",
                  pose: a => pose(78, 44, false) },
  crabwatch:    { name: "Crab watching", fun: 8, xp: 1, wait: 10, length: 3.5, say: () => pick(["The crab waves a claw. Hello, crab!", "The crab walks sideways. Your Pal tries too!"]),
                  pose: a => pose(36, 44, true) },
  pooldip:      { name: "Rock pool splash", fun: 10, energy: -2, clean: 8, xp: 2, wait: 10, length: 4, say: () => "A little starfish says hi from the bottom of the pool.",
                  pose: a => pose(54, 42 + Math.round(Math.sin(a.t * 3)), false) },
  lightclimb:   { name: "Lighthouse climb", fun: 10, energy: -5, xp: 2, wait: 10, length: 4.5, say: n => "All the way up! " + n + " can see the whole sea from here.",
                  pose: lightClimb },
  foghorn:      { name: "Foghorn", fun: 8, xp: 1, wait: 10, length: 2.5, say: () => "HOOOOONK! Every seagull flies up at once.", pose: a => pose(84, 44, false) },
  coconut:      { name: "Coconut drink", hunger: 12, fun: 6, xp: 1, wait: 10, length: 3, say: () => "Sip, sip. Cold coconut milk with a tiny umbrella!",
                  pose: a => pose(30, 46, false) },
  shellcake:    { name: "Shell cake", hunger: 22, fun: 6, xp: 2, wait: 10, length: 3, say: () => "A little cake shaped like a shell, with sea salt caramel. Yum!",
                  pose: a => pose(78, 46, true) },
  islehammock:  { name: "Hammock", energy: 18, xp: 1, wait: 10, length: 4.5, say: n => n + " swings slowly in the hammock and dozes off...", pose: hammockSway },
  fireflydance: { name: "Firefly dance", fun: 12, energy: -2, xp: 2, wait: 10, length: 4, say: () => "The fireflies dance in circles and your Pal dances with them!",
                  pose: fireflyDance },
  isleshower:   { name: "Waterfall shower", fun: 6, energy: -2, clean: 30, xp: 2, wait: 10, length: 3.5, say: () => "Brrr! A waterfall shower. Squeaky clean!",
                  pose: a => pose(4, 36, false) },
};

function waveHop(a, k) {
  pose(46, 30 - Math.round(Math.abs(Math.sin(a.t * 3)) * 8), false);
}

function lightClimb(a, k) {
  // to the door, then up on the balcony at the top
  if (k < 0.25) return pose(Math.round(48 + k / 0.25 * 16), 46, false);
  pose(64, 0, false);
}

function hammockSway(a, k) {
  pose(Math.round(80 + Math.sin(a.t * 1.6) * 2), 26, false);
}

function fireflyDance(a, k) {
  pose(36, 44 - Math.round(Math.abs(Math.sin(a.t * 4)) * 4), Math.floor(a.t * 1.5) % 2 === 1);
}

for (const [kind, rule] of Object.entries(ISLAND_ACTS)) {
  const { length, say, pose: where, ...numbers } = rule;
  OUTSIDE[kind] = numbers;
  ACT_LENGTH[kind] = length;
  TOWN_POSES[kind] = where;
  SCREEN_ACTS[kind] = rule;
}

// the overgrown edge on the right of the last open part, tap it to clear more
for (const s of Object.values(ISLAND_SCREENS)) {
  s.things.vines = { box: { x: 112, y: 10, w: 16, h: 62 }, tap: () => islandVinesTap() };
}

TOWN_SCREENS.island = { group: "island", ...ISLAND_SCREENS.island };
for (const part of ISLAND_PARTS) {
  const s = ISLAND_SCREENS[part.id];
  TOWN_SCREENS[part.id] = { group: "island", ...s };
  PLACES[part.id] = { group: "island", name: part.name, hint: s.hint, tune: "island", outdoor: true };
  ROOMS[part.id] = { name: part.name, hint: s.hint };
  ROOM_START[part.id] = s.start;
}

// ---------- what's open ----------

function islandCleared() {
  return state && state.pet && state.pet.decor ? state.pet.decor._isle || [] : [];
}

function islandNext() {
  const done = islandCleared();
  return ISLAND_PARTS.find(p => !done.includes(p.id)) || null;
}

// you walk through the dock and every cleared part, in order
function islandOrder() {
  const done = islandCleared();
  PLACE_ORDER.island.length = 0;
  PLACE_ORDER.island.push("island", ...ISLAND_PARTS.filter(p => done.includes(p.id)).map(p => p.id));
}

function onIsland() {
  return !!(PLACES[room] && PLACES[room].group === "island");
}

function onIslandEdge() {
  const order = PLACE_ORDER.island;
  return onIsland() && order[order.length - 1] === room && !!islandNext();
}

function islandVinesTap() {
  if (onIslandEdge()) openIslandMap();
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function islandFindReady(part) {
  const finds = state.pet.decor._isleFinds || {};
  return finds[part] !== todayUtc();
}

refreshPanel = (base => function () {
  islandOrder();
  base();
  if (onIsland()) $("next-room").disabled = PLACE_ORDER.island.indexOf(room) === PLACE_ORDER.island.length - 1 && !islandNext();
})(refreshPanel);

goToRoom = (base => function (id) {
  base(id);
  if (onIsland() && onIslandEdge()) $("next-room").disabled = false;
  if (id === "island") markIslandVisited();
})(goToRoom);

walk = (base => function (step) {
  if (step > 0 && onIslandEdge() && !outsideBusy()) return openIslandMap();
  base(step);
})(walk);

// ---------- clearing and finding ----------

async function islandClear(id) {
  const part = ISLAND_PART[id];
  const result = await act(() => backend.islandClear(id));
  if (!result) return;
  state = result.state;
  closeBoxes();
  refreshPanel();
  music.sfx("pop");
  showPopup("A new path on the island!", part.clear + " Walk right from the " + islandPrevName(id) + " to get there.", state.pet.skin);
  if (onIsland()) goToRoom(id);
}

function islandPrevName(id) {
  const i = ISLAND_PARTS.findIndex(p => p.id === id);
  return (i === 0 ? "ferry dock" : ISLAND_PARTS[i - 1].name).toLowerCase();
}

const ISLAND_JUNK = ["a pretty pebble", "a bit of green sea glass", "a seagull feather", "a tiny bottle with no message in it", "a very round stone"];

async function islandFind(id) {
  if (!islandFindReady(id)) return toast("You already looked here today. Come back tomorrow for another find!");
  const result = await act(() => backend.islandFind(id));
  if (!result) return;
  state = result.state;
  refreshPanel();
  music.sfx("pop");
  pal.hop = 0.4;
  if (result.item) {
    const item = ITEMS[result.item];
    showPopup("Island find!", state.pet.name + " found a " + item.name + "! You can only find it here on the island. It's in the Wardrobe.", state.pet.skin);
  } else {
    toast(state.pet.name + " found " + pick(ISLAND_JUNK) + " and " + result.sparkles + " Sparkles. Come back tomorrow!");
  }
}

// ---------- the island map window ----------

const ISLAND_MAP_SPOTS = {
  island:            { x: 8,  y: 50, w: 26, h: 20 },
  island_beach:      { x: 38, y: 54, w: 28, h: 16 },
  island_pools:      { x: 72, y: 50, w: 26, h: 18 },
  island_lighthouse: { x: 86, y: 14, w: 24, h: 32 },
  island_cafe:       { x: 50, y: 30, w: 26, h: 18 },
  island_grove:      { x: 18, y: 12, w: 30, h: 28 },
};

function openIslandMap() {
  closeBoxes();
  openBox("island-box");
  fillIslandMap();
}

function fillIslandMap() {
  const have = goldenPaws();
  $("island-paws").textContent = "You have " + pawWords(have) + ". You get them from the Today board, secret Town book finds and expeditions, never with Sparkles.";
  const list = $("island-list");
  list.innerHTML = "";
  const next = islandNext();
  const done = islandCleared();
  for (const part of ISLAND_PARTS) {
    const row = document.createElement("div");
    row.className = "island-row";
    const label = document.createElement("span");
    const button = document.createElement("button");
    if (done.includes(part.id)) {
      label.textContent = part.name + ": open";
      button.textContent = onIsland() ? "Go there" : "Take the ferry";
      button.onclick = () => islandGo(part.id);
    } else if (part === next) {
      label.textContent = part.name + ": overgrown";
      button.textContent = "Clear it for " + pawWords(part.cost);
      button.disabled = have < part.cost;
      button.onclick = () => islandClear(part.id);
    } else {
      label.textContent = part.name + ": overgrown, " + pawWords(part.cost);
      button.textContent = "Clear the " + ISLAND_PARTS[ISLAND_PARTS.indexOf(part) - 1].name.toLowerCase() + " first";
      button.disabled = true;
    }
    row.append(label, button);
    list.append(row);
  }
  if (!next) {
    const p = document.createElement("p");
    p.textContent = "The whole island is open! Come back every day for new finds.";
    list.append(p);
  }
  const canvas = $("island-canvas");
  const c = canvas.getContext("2d");
  const draw = () => {
    if ($("island-box").classList.contains("hidden")) return;
    drawIslandMap(c);
    requestAnimationFrame(draw);
  };
  draw();
  canvas.onclick = e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 128;
    const y = (e.clientY - r.top) / r.height * 80;
    for (const [id, box] of Object.entries(ISLAND_MAP_SPOTS)) {
      if (!inBox(x, y, box)) continue;
      if (id === "island" || done.includes(id)) return islandGo(id);
      if (ISLAND_PART[id] === next && have >= next.cost) return islandClear(id);
      return toast(ISLAND_PART[id].name + " is still overgrown. It needs " + pawWords(ISLAND_PART[id].cost) + ".");
    }
  };
}

function islandGo(id) {
  closeBoxes();
  if (!onIsland()) return travel("island");
  if (room !== id && !outsideBusy()) goToRoom(id);
}

function drawIslandMap(ctx) {
  const t = now();
  px(ctx, 0, 0, 128, 80, "#4e6a7a");
  for (let i = 0; i < 18; i++) px(ctx, (i * 37 + Math.floor(t * 2)) % 128, (i * 23) % 80, 4, 1, "#6e8a9a");
  // the island: sand all round, grass and woods inside
  const blob = [[14, 8, 64, 8], [8, 14, 104, 10], [4, 22, 112, 30], [6, 50, 108, 12], [10, 62, 96, 8], [30, 70, 56, 4]];
  for (const [x, y, w, h] of blob) px(ctx, x, y, w, h, "#c8b088");
  for (const [x, y, w, h] of blob) px(ctx, x + 4, y + 3, w - 8, h - 4, "#5a6a38");
  px(ctx, 36, 60, 70, 10, "#c8b088");
  px(ctx, 8, 52, 30, 14, "#c8b088");
  // paths between the parts
  const path = "#a8987a";
  px(ctx, 24, 58, 20, 2, path);
  px(ctx, 60, 58, 16, 2, path);
  px(ctx, 84, 40, 2, 14, path);
  px(ctx, 62, 44, 2, 12, path);
  px(ctx, 36, 36, 16, 2, path);
  const done = islandCleared();
  const open = id => id === "island" || done.includes(id);
  const s = ISLAND_MAP_SPOTS;
  // ferry dock with the boat
  let b = s.island;
  px(ctx, b.x, b.y + 10, 14, 3, "#8a6a4a");
  for (const x of [b.x + 1, b.x + 6, b.x + 11]) px(ctx, x, b.y + 13, 1, 3, "#5e4430");
  const bob = Math.round(Math.sin(t * 2));
  px(ctx, b.x - 6, b.y + 15 + bob, 12, 3, "#8a4a3a");
  px(ctx, b.x - 3, b.y + 12 + bob, 6, 3, "#d8ccb4");
  // beach: umbrella and palm
  b = s.island_beach;
  if (open(b === s.island_beach && "island_beach")) {
    px(ctx, b.x + 4, b.y + 4, 20, 10, "#d8c098");
    px(ctx, b.x + 6, b.y + 4, 1, 6, "#6e5438");
    px(ctx, b.x + 3, b.y + 3, 7, 2, "#c0504a");
    px(ctx, b.x + 21, b.y, 2, 10, "#8a6a4a");
    px(ctx, b.x + 17, b.y - 1, 10, 2, "#4e6a3a");
  }
  // rock pools
  b = s.island_pools;
  if (open("island_pools")) {
    px(ctx, b.x + 2, b.y + 6, 22, 10, "#86807a");
    px(ctx, b.x + 5, b.y + 9, 8, 4, "#5a8a96");
    px(ctx, b.x + 15, b.y + 10, 6, 3, "#5a8a96");
    px(ctx, b.x + 8, b.y + 10, 2, 1, "#d8784a");
  }
  // lighthouse
  b = s.island_lighthouse;
  if (open("island_lighthouse")) {
    px(ctx, b.x + 9, b.y + 6, 6, 22, "#e8e0d0");
    for (let y = b.y + 10; y < b.y + 28; y += 6) px(ctx, b.x + 9, y, 6, 3, "#a8443a");
    px(ctx, b.x + 8, b.y + 2, 8, 4, "#5e4430");
    px(ctx, b.x + 10, b.y + 3, 4, 2, Math.floor(t * 2) % 2 ? "#f0e070" : "#c9a85a");
  }
  // driftwood café
  b = s.island_cafe;
  if (open("island_cafe")) {
    px(ctx, b.x + 4, b.y + 6, 18, 9, "#8a6a4a");
    for (let i = 0; i < 4; i++) px(ctx, b.x + 2 + i, b.y + 5 - i, 22 - i * 2, 1, "#c8a868");
    px(ctx, b.x + 10, b.y + 9, 6, 6, "#4a3220");
  }
  // firefly grove
  b = s.island_grove;
  if (open("island_grove")) {
    for (const [tx, ty] of [[2, 2], [12, 0], [20, 6], [4, 12]]) {
      px(ctx, b.x + tx + 2, b.y + ty + 6, 2, 5, "#4a3220");
      px(ctx, b.x + tx, b.y + ty, 7, 7, "#3e5a2a");
    }
    px(ctx, b.x + 14, b.y + 14, 3, 10, "#a8c8d0");
    for (let i = 0; i < 4; i++) if (Math.floor(t * 3 + i) % 3) px(ctx, b.x + 4 + i * 6, b.y + 18 + (i % 2) * 4, 1, 1, "#f0e070");
  }
  // still overgrown parts: a tangle and a sign with what it costs
  const next = islandNext();
  for (const part of ISLAND_PARTS) {
    if (open(part.id)) continue;
    b = s[part.id];
    drawTangle(ctx, b.x, b.y, b.w, b.h);
    const glow = part === next && goldenPaws() >= part.cost && Math.floor(t * 2) % 2;
    const w = pawSignWidth(part.cost);
    drawPawSign(ctx, Math.round(b.x + b.w / 2 - w / 2), Math.round(b.y + b.h / 2 - 5), part.cost, glow);
  }
  // where you are
  const here = onIsland() ? s[room] : s.island;
  if (onIsland() && Math.floor(performance.now() / 400) % 2) {
    const hx = Math.round(here.x + here.w / 2);
    px(ctx, hx - 2, here.y - 4, 5, 5, "#e8c860");
    px(ctx, hx, here.y + 1, 1, 2, "#e8c860");
  }
}

// a little wooden sign: a golden paw print and the number of them
function pawSignWidth(n) {
  return 13 + String(n).length * 4;
}

function drawPawSign(ctx, x, y, n, glow) {
  const w = pawSignWidth(n);
  px(ctx, x, y, w, 11, glow ? "#e8c860" : "#8a6a4a");
  px(ctx, x + 1, y + 1, w - 2, 9, "#e8dcc0");
  drawGoldenPaw(ctx, x + 1, y + 1, { y: "#a8782a", W: "#e8c860" });
  drawNumber(ctx, n, x + 11, y + 3, "#5a4432");
}

function drawTangle(ctx, x, y, w, h) {
  px(ctx, x, y, w, h, "#3e4e28");
  for (let i = 0; i < w * h / 12; i++) {
    const tx = x + (i * 7) % w;
    const ty = y + (i * 11) % h;
    px(ctx, tx, ty, 3, 2, i % 3 ? "#4e5e32" : "#2e3e20");
  }
  for (let i = 0; i < w; i += 5) px(ctx, x + i, y + (i * 3) % h, 1, 4, "#6e5438");
}

// ---------- island folk ----------

FOLK.pelican = {
  name: "Captain Pim", job: "the ferry captain", room: "island",
  box: { x: 42, y: 20, w: 22, h: 30 }, face: { x: 43, y: 15 },
  hello: [
    "Ahoy there, little one! Captain Pim, at your service. Mind the gap between the boat and the pier!",
    "Ahoy! Back on my island already? The sea missed you. So did I. A bit.",
    "Welcome aboard, er, ashore! I keep forgetting which is which.",
  ],
  topics: [
    { ask: "Why is the island so overgrown?", lines: [
      { v: "Nobody's lived here for ages. The vines grew and grew and swallowed all the paths." },
      { v: "But I hear golden paw prints make the vines curl right back up. Magic, that is." },
      { p: "Where do I get golden paw prints?" },
      { v: "Not with Sparkles, that's for sure! Finish things on the Today board, find the secret things in the Town book, go on expeditions." },
    ] },
    { ask: "Can I steer the ferry?", lines: [
      { v: "Steer my Wobbly Wendy? Hmm." },
      { choose: [
        { p: "Please please please?", v: "When you're a bit taller. For now you can ring the bell. Ding ding!" },
        { p: "I'd be a great captain!", v: "You've got the look, I'll give you that. Practise on the bathtub first." },
      ] },
    ] },
    { ask: "What's in your beak?", min: 3, lines: [
      { v: "My beak? Oh, just my lunch. And my map. And a spare sock." },
      { p: "{happy}" },
      { v: "A captain must be ready for anything. Especially cold feet." },
    ] },
    { ask: "Have you seen the whole island?", min: 6, lines: [
      { v: "Once, long ago, from up in the lighthouse. There's a grove at the top where the fireflies live." },
      { v: "Old Barnaby says they glow brighter when someone kind is near. So they'll be very bright for you." },
    ] },
  ],
  gift: "For my best passenger! Ferry tips. Well, Sparkles.",
  bye: "Fair winds, little one! Ferry leaves whenever you like.",
};

FOLK.seal = {
  name: "Old Barnaby", job: "the lighthouse keeper", room: "island_lighthouse",
  box: { x: 14, y: 26, w: 26, h: 30 }, face: { x: 15, y: 24 },
  hello: [
    "Hrrm? Oh! A visitor. Haven't had one of those since... hrrm... ever, I think. I'm Barnaby.",
    "Ah, you again. Good. I polished the lamp. Twice.",
    "Mind the steps, they're slippery. Everything here is slippery. I'm slippery.",
  ],
  topics: [
    { ask: "What does a lighthouse keeper do?", lines: [
      { v: "Keeps the light on at night so the boats don't bump into the rocks." },
      { p: "Every night?" },
      { v: "Every night. In the day I nap. Seals are very good at napping." },
    ] },
    { ask: "Why the yellow hat?", lines: [
      { v: "It's a sou'wester. Keeps the rain off my head." },
      { choose: [
        { p: "But you're a seal, you like water!", v: "In the sea, yes. Down my neck, no. There's a difference." },
        { p: "It looks great!", v: "Hrrm. Thank you. I knitted the inside myself." },
      ] },
    ] },
    { ask: "Is the sea chest yours?", min: 3, lines: [
      { v: "Washes up full of odd things every morning. Hats, glasses, shells." },
      { v: "Take what you find. I only need my hat. And my lamp. And my naps." },
    ] },
    { ask: "Do you get lonely?", min: 6, lines: [
      { v: "Used to. Then the vines went and you came along. And that puffin at the café talks enough for ten." },
      { n: "Barnaby looks out to sea and smiles a little." },
    ] },
  ],
  gift: "Here. Found these in a bottle. Sparkles. You have them, you're the visitor.",
  bye: "Off you go. Watch the light tonight, I'll flash it twice for you.",
};

FOLK.puffin = {
  name: "Poppy", job: "the café puffin", room: "island_cafe",
  box: { x: 52, y: 14, w: 20, h: 24 }, face: { x: 50, y: 12 },
  hello: [
    "Hi hi hi! Welcome to the Driftwood café! I'm Poppy! Want a coconut? Everyone wants a coconut!",
    "You're back! I saved you the best stool. They're all the same stool. But this one's the best!",
    "Oh good, a customer! The seagulls don't count, they never pay.",
  ],
  topics: [
    { ask: "What's good today?", lines: [
      { v: "Coconut drink with a tiny umbrella! Or a shell cake with sea salt caramel! Both free, it's an island, we share!" },
      { p: "Free?!" },
      { v: "Yep! Sparkles don't work here anyway, the sea washes them off. Hee hee." },
    ] },
    { ask: "Why is your beak so colourful?", lines: [
      { v: "It's my summer beak! In winter it goes a bit grey." },
      { choose: [
        { p: "Really?", v: "Really really! Puffin fact. Write it down." },
        { p: "Can I have a colourful nose?", v: "Try the salon in town, they do fur colours! Not beaks though. I asked." },
      ] },
    ] },
    { ask: "Who left all the things in the basket?", min: 3, lines: [
      { v: "Lost and found! Sailors, tourists, a confused crab." },
      { v: "If something fits you, take it! It's been waiting for you." },
    ] },
    { ask: "Can I work in the café?", min: 6, lines: [
      { v: "Ooh! You can be my official coconut taster. Very important job." },
      { p: "{happy}" },
      { v: "First test: is this coconut coconutty? ...Yes? HIRED!" },
    ] },
  ],
  gift: "Tips jar! You've earned it, official coconut taster!",
  bye: "Bye bye bye! Come back for another coconut!",
};

for (const id of ["seal", "puffin"]) {
  const place = PLACES[FOLK[id].room];
  if (!place.hint.includes(FOLK[id].name)) place.hint += " Tap " + FOLK[id].name + " to chat.";
  ROOMS[FOLK[id].room].hint = place.hint;
}

function folkTalking(id) {
  return !!(talk && talk.folk && talk.id === id && talk.speaker === "v");
}

// Captain Pim: a white pelican with a big orange beak and pouch, a navy scarf
function drawPelican(ctx, x, y) {
  const bob = Math.floor(now() * 1.2) % 2;
  const open = folkTalking("pelican") && Math.floor(now() * 6) % 2;
  const white = "#e8e0d0", shade = "#c8bca8", beak = "#d89040";
  px(ctx, x + 6, y + 23, 1, 5, beak);
  px(ctx, x + 11, y + 23, 1, 5, beak);
  px(ctx, x + 4, y + 27, 4, 1, beak);
  px(ctx, x + 10, y + 27, 4, 1, beak);
  px(ctx, x + 2, y + 12 + bob, 14, 11 - bob, white);
  px(ctx, x + 1, y + 14 + bob, 1, 6, white);
  px(ctx, x + 4, y + 15 + bob, 10, 6, shade);
  px(ctx, x + 2, y + 21, 14, 2, shade);
  px(ctx, x + 10, y + 5 + bob, 4, 8, white);
  px(ctx, x + 8, y + bob, 8, 6, white);
  px(ctx, x + 12, y + 2 + bob, 1, 1, "#2a1e18");
  px(ctx, x + 9, y - 1 + bob, 5, 1, "#c8bca8");
  // the long beak and its pouch
  px(ctx, x + 16, y + 3 + bob, 9, 2, beak);
  px(ctx, x + 24, y + 4 + bob, 1, 1, "#a8602a");
  px(ctx, x + 15, y + 5 + bob + (open ? 1 : 0), 9, 2, "#e8b070");
  px(ctx, x + 16, y + 7 + bob + (open ? 1 : 0), 6, 1, "#e8b070");
  // navy scarf
  px(ctx, x + 9, y + 10 + bob, 6, 2, "#3a4a5e");
  px(ctx, x + 9, y + 12 + bob, 2, 4, "#3a4a5e");
}

// Old Barnaby: a grey seal with whiskers and a yellow sou'wester
function drawSeal(ctx, x, y) {
  const bob = Math.round(Math.sin(now() * 1.5));
  const open = folkTalking("seal") && Math.floor(now() * 5) % 2;
  const grey = "#7e8288", light = "#a8aaa8", dark = "#5e6268";
  px(ctx, x + 2, y + 24, 18, 4, dark);
  px(ctx, x + 3, y + 10, 15, 16, grey);
  px(ctx, x + 2, y + 14, 17, 10, grey);
  px(ctx, x + 6, y + 14, 9, 11, light);
  px(ctx, x + 1, y + 18, 3, 6, dark);
  px(ctx, x + 17, y + 18, 3, 6, dark);
  px(ctx, x + 5, y + 3 + bob, 12, 10, grey);
  px(ctx, x + 7, y + 6 + bob, 1, 2, "#2a1e18");
  px(ctx, x + 13, y + 6 + bob, 1, 2, "#2a1e18");
  px(ctx, x + 9, y + 8 + bob, 4, 3, light);
  px(ctx, x + 10, y + 8 + bob, 2, 1, "#3e3238");
  if (open) px(ctx, x + 10, y + 11 + bob, 2, 1, "#8a4a4a");
  for (const dy of [9, 10]) {
    px(ctx, x + 4, y + dy + bob, 4, 1, "#d8d4c8");
    px(ctx, x + 14, y + dy + bob, 4, 1, "#d8d4c8");
  }
  // sou'wester
  px(ctx, x + 6, y - 1 + bob, 10, 5, "#d8b040");
  px(ctx, x + 3, y + 3 + bob, 16, 1, "#d8b040");
  px(ctx, x + 3, y + 4 + bob, 3, 1, "#b8902a");
  px(ctx, x + 6, y + 2 + bob, 10, 1, "#b8902a");
}

// Poppy: a puffin with a bright beak and a little apron, only her top shows over the counter
function drawPuffin(ctx, x, y) {
  const bob = Math.floor(now() * 2.2) % 2;
  const open = folkTalking("puffin") && Math.floor(now() * 7) % 2;
  const black = "#3a3438", white = "#ece4d8";
  px(ctx, x + 3, y + 8, 12, 16, black);
  px(ctx, x + 6, y + 11, 6, 13, white);
  px(ctx, x + 5, y + 17, 8, 7, "#a8c8c0");
  px(ctx, x + 4, y + bob, 10, 9, black);
  px(ctx, x + 5, y + 2 + bob, 8, 6, white);
  px(ctx, x + 6, y + 4 + bob, 1, 1, "#2a1e18");
  px(ctx, x + 6, y + 3 + bob, 2, 1, "#c84a3a");
  px(ctx, x + 13, y + 3 + bob, 4, 4, "#d8603a");
  px(ctx, x + 13, y + 3 + bob, 1, 4, "#e8c860");
  px(ctx, x + 17, y + 4 + bob, 1, 2, "#d8603a");
  if (open) px(ctx, x + 14, y + 5 + bob, 3, 1, "#7a2a2a");
  px(ctx, x + 2, y + 12, 2, 6, black);
  px(ctx, x + 14, y + 12, 2, 6, black);
}

// ---------- drawing the screens ----------

const SEA = "#4e6a7a", SEA_LIGHT = "#6e8a9a", SAND = "#c8b088", SAND_DARK = "#b09a74", SKY = "#8a9498";

function seaSky(ctx, horizon) {
  px(ctx, 0, 0, 128, horizon, SKY);
  px(ctx, 0, 0, 128, 8, "#7e8a90");
  px(ctx, 18, 6, 20, 3, "#a8aea8");
  px(ctx, 84, 10, 14, 2, "#a8aea8");
  px(ctx, 0, horizon, 128, 1, "#5e7a88");
}

function seaBand(ctx, top, h, speed = 3) {
  px(ctx, 0, top, 128, h, SEA);
  const t = now();
  for (let i = 0; i < 9; i++) px(ctx, (i * 19 + Math.floor(t * speed)) % 128, top + 2 + (i * 5) % Math.max(1, h - 3), 5, 1, SEA_LIGHT);
}

function sandFloor(ctx, top) {
  px(ctx, 0, top, 128, 72 - top, SAND);
  for (let i = 0; i < 40; i++) px(ctx, (i * 29) % 128, top + 2 + (i * 13) % (70 - top), 1, 1, SAND_DARK);
}

function findSparkle(ctx, part, x, y) {
  if (!islandFindReady(part)) return;
  const t = now();
  if (Math.floor(t * 3) % 3 === 0) return;
  const k = Math.floor(t * 3) % 2;
  px(ctx, x, y - 1 - k, 1, 3 + k * 2, "#f4e4a0");
  px(ctx, x - 1 - k, y, 3 + k * 2, 1, "#f4e4a0");
}

function drawIslandDock(ctx) {
  seaSky(ctx, 24);
  seaBand(ctx, 24, 48);
  // the sandy shore on the right
  for (let y = 36; y < 72; y++) px(ctx, 60 - Math.round((y - 36) * 0.3), y, 128, 1, SAND);
  for (let i = 0; i < 30; i++) px(ctx, 64 + (i * 29) % 60, 38 + (i * 13) % 32, 1, 1, SAND_DARK);
  px(ctx, 60, 36, 68, 1, "#d8c098");
  // the ferry, bobbing at the end of the pier
  const bob = Math.round(Math.sin(now() * 1.6));
  const fy = 30 + bob;
  px(ctx, 2, fy + 6, 38, 8, "#8a4a3a");
  px(ctx, 4, fy + 14, 34, 2, "#6e3a30");
  px(ctx, 2, fy + 8, 38, 1, "#e8e0d0");
  px(ctx, 14, fy - 4, 18, 10, "#d8ccb4");
  px(ctx, 14, fy - 5, 18, 1, "#8a6a4a");
  for (const wx of [17, 23]) px(ctx, wx, fy - 1, 4, 3, "#8ab0b8");
  px(ctx, 26, fy - 12, 4, 7, "#a8443a");
  px(ctx, 26, fy - 12, 4, 1, "#3e3238");
  px(ctx, 6, fy + 10, 3, 2, "#e8c860");
  // the pier: planks on posts
  px(ctx, 0, 48, 66, 12, "#8a6a4a");
  for (let x = 0; x < 66; x += 6) px(ctx, x, 48, 1, 12, "#6e5438");
  px(ctx, 0, 48, 66, 1, "#a8845a");
  px(ctx, 0, 60, 66, 2, "#5e4430");
  for (const x of [4, 22, 40, 58]) px(ctx, x, 62, 3, 10, "#5e4430");
  // the coin telescope
  px(ctx, 71, 32, 2, 16, "#5e4430");
  px(ctx, 67, 26, 10, 5, "#6e7a80");
  px(ctx, 66, 27, 2, 3, "#3e4a50");
  px(ctx, 70, 31, 4, 2, "#5e6a70");
  // the signpost with the island map
  px(ctx, 96, 30, 2, 18, "#5e4430");
  px(ctx, 86, 16, 22, 15, "#8a6a4a");
  px(ctx, 87, 17, 20, 13, "#e8dcc0");
  px(ctx, 90, 20, 14, 8, "#8ab0b8");
  px(ctx, 92, 21, 10, 6, "#5a6a38");
  px(ctx, 93, 26, 6, 1, SAND);
  px(ctx, 99, 22, 1, 1, "#c0302a");
  drawPelican(ctx, 42, 20);
}

function drawIslandDockFront(ctx) {
  // a little splash at the pier when your Pal dangles its paws
  const a = actNow("pierfeet");
  if (a && Math.floor(a.t * 4) % 2) bit(16 + Math.random() * 10, 62, "#a8c8d0", (Math.random() - 0.5) * 10, -10, 0.4, 30);
}

function drawIslandBeach(ctx) {
  seaSky(ctx, 22);
  seaBand(ctx, 22, 22);
  sandFloor(ctx, 42);
  // the waves roll in and out over the sand
  const t = now();
  const reach = Math.round(2 + Math.sin(t * 1.2) * 2);
  px(ctx, 0, 42, 128, reach + 1, "#a89070");
  px(ctx, 0, 42 + reach, 128, 1, "#ece4d8");
  for (let x = 4; x < 128; x += 9) px(ctx, x, 41 + reach, 4, 1, "#ece4d8");
  // the palm tree
  for (let i = 0; i < 30; i++) px(ctx, 102 - Math.round(Math.pow(i / 30, 2) * 6), 44 - i, 3, 1, i % 4 ? "#8a6a4a" : "#6e5438");
  for (const [dx, dy, w] of [[-12, 0, 12], [2, 0, 12], [-8, -2, 8], [0, -3, 8], [-16, 2, 6], [10, 2, 6]]) px(ctx, 96 + dx, 14 + dy, w, 2, "#4e6a3a");
  px(ctx, 95, 15, 3, 3, "#6e5438");
  // the towel and the umbrella
  px(ctx, 74, 56, 26, 6, "#c98a7e");
  for (let x = 76; x < 100; x += 6) px(ctx, x, 56, 3, 6, "#ece4d8");
  px(ctx, 86, 30, 1, 28, "#6e5438");
  px(ctx, 74, 28, 26, 4, "#c0504a");
  for (let x = 76; x < 100; x += 8) px(ctx, x, 28, 4, 4, "#ece4d8");
  px(ctx, 78, 26, 18, 2, "#c0504a");
  // bucket and spade, the castle grows while you build
  const c = actNow("islecastle");
  const size = c ? Math.min(3, 1 + Math.floor(c.t / c.length * 3)) : 1;
  px(ctx, 10, 62 - size * 4, 20, size * 4 + 2, "#d8c098");
  for (let i = 0; i < size; i++) px(ctx, 12 + i * 7, 58 - size * 4, 3, 3, "#d8c098");
  if (size >= 3) px(ctx, 20, 46, 1, 6, "#5e4430"), px(ctx, 21, 46, 3, 2, "#c0504a");
  px(ctx, 32, 60, 5, 6, "#4e8aa0");
  px(ctx, 32, 59, 5, 1, "#3e6a80");
  px(ctx, 6, 58, 1, 8, "#8a6a4a");
  px(ctx, 5, 65, 3, 2, "#a8a094");
  // X marks the spot
  for (let i = 0; i < 5; i++) {
    px(ctx, 50 + i, 62 + i, 1, 1, "#8a4a3a");
    px(ctx, 54 - i, 62 + i, 1, 1, "#8a4a3a");
  }
  findSparkle(ctx, "island_beach", 52, 58);
}

function drawIslandBeachFront(ctx) {
  const w = actNow("wavehop");
  if (w && Math.random() < 0.3) bit(52 + Math.random() * 14, 44, "#ece4d8", (Math.random() - 0.5) * 20, -14, 0.5, 40);
}

function drawIslandPools(ctx) {
  seaSky(ctx, 20);
  seaBand(ctx, 20, 16);
  px(ctx, 0, 36, 128, 36, "#9a9488");
  // big rocks
  for (const [x, y, w, h] of [[0, 32, 30, 12], [24, 34, 22, 8], [90, 30, 38, 14], [100, 40, 28, 8], [0, 64, 40, 8]]) {
    px(ctx, x, y, w, h, "#86807a");
    px(ctx, x + 2, y, w - 4, 2, "#a8a094");
    px(ctx, x, y + h - 2, w, 2, "#6e6a62");
  }
  for (let i = 0; i < 30; i++) px(ctx, (i * 23) % 128, 44 + (i * 7) % 26, 2, 1, "#86807a");
  // the big pool and the little one
  const t = now();
  px(ctx, 42, 52, 46, 16, "#6e6a62");
  px(ctx, 44, 53, 42, 14, "#5a8a96");
  for (let i = 0; i < 4; i++) px(ctx, 46 + (i * 11 + Math.floor(t * 2)) % 38, 56 + i * 3, 4, 1, "#7aa8b0");
  px(ctx, 74, 63, 3, 1, "#d8784a");
  px(ctx, 75, 62, 1, 3, "#d8784a");
  px(ctx, 90, 56, 20, 12, "#6e6a62");
  px(ctx, 92, 57, 16, 10, "#5a8a96");
  px(ctx, 95, 60, 2, 2, "#e8c860");
  findSparkle(ctx, "island_pools", 100, 58);
  // seaweed
  for (const x of [48, 52, 82]) px(ctx, x, 60, 1, 6, "#4e6a3a");
}

function drawIslandPoolsFront(ctx) {
  // the crab scuttles about on its rock, faster when someone's watching
  const t = now();
  const w = actNow("crabwatch");
  const cx = Math.round(14 + Math.sin(t * (w ? 2.5 : 0.8)) * 8);
  const cy = 42;
  const red = "#c0503a";
  px(ctx, cx, cy, 8, 4, red);
  px(ctx, cx + 1, cy - 1, 6, 1, red);
  px(ctx, cx + 2, cy - 2, 1, 1, "#2a1e18");
  px(ctx, cx + 5, cy - 2, 1, 1, "#2a1e18");
  const claw = w && Math.floor(t * 3) % 2 ? -2 : 0;
  px(ctx, cx - 2, cy - 1 + claw, 2, 2, red);
  px(ctx, cx + 8, cy - 1, 2, 2, red);
  for (const lx of [cx, cx + 2, cx + 5, cx + 7]) px(ctx, lx, cy + 4, 1, 1, "#8a3a2a");
  if (actNow("pooldip") && Math.random() < 0.15) bubbles.push(bubble(pal.x + 8 + Math.random() * 6, 60));
}

function drawIslandLighthouse(ctx) {
  seaSky(ctx, 26);
  seaBand(ctx, 26, 12);
  px(ctx, 0, 38, 128, 34, "#5a6a38");
  for (let i = 0; i < 30; i++) px(ctx, (i * 31) % 128, 40 + (i * 11) % 30, 2, 1, "#6e7e44");
  px(ctx, 40, 50, 30, 22, "#a8987a");
  // the lighthouse: white and red, a dark lamp room with the light going round
  const t = now();
  for (let y = 8; y < 48; y++) {
    const w = 14 + Math.round((y - 8) / 40 * 8);
    px(ctx, 75 - Math.floor(w / 2), y, w, 1, Math.floor((y - 8) / 8) % 2 ? "#a8443a" : "#e8e0d0");
  }
  px(ctx, 71, 38, 8, 10, "#5e4430");
  px(ctx, 72, 24, 4, 4, "#5e7a88");
  px(ctx, 66, 6, 18, 2, "#5e4430");
  px(ctx, 68, 0, 14, 6, "#4a4448");
  px(ctx, 70, 1, 10, 4, Math.floor(t * 2) % 2 ? "#f0e070" : "#d8b048");
  for (const x of [66, 70, 74, 78, 82]) px(ctx, x, 4, 1, 3, "#5e4430");
  // the beam sweeps across the sky
  const side = Math.sin(t * 1.2);
  if (Math.abs(side) > 0.2) {
    ctx.fillStyle = "rgba(240,224,112,0.18)";
    const dir = side > 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(75, 3);
    ctx.lineTo(75 + dir * 60, -4);
    ctx.lineTo(75 + dir * 60, 12);
    ctx.fill();
  }
  // foghorn on a post
  px(ctx, 100, 36, 2, 14, "#5e4430");
  px(ctx, 96, 30, 6, 6, "#c9a85a");
  px(ctx, 92, 28, 5, 10, "#c9a85a");
  px(ctx, 92, 29, 1, 8, "#a8843a");
  px(ctx, 101, 32, 3, 2, "#a8843a");
  // the old sea chest
  px(ctx, 44, 56, 16, 10, "#6e4a30");
  px(ctx, 44, 54, 16, 3, "#8a5a3a");
  px(ctx, 44, 59, 16, 1, "#c9a85a");
  px(ctx, 51, 58, 2, 3, "#c9a85a");
  findSparkle(ctx, "island_lighthouse", 58, 52);
  drawSeal(ctx, 16, 28);
}

function drawIslandLighthouseFront(ctx) {
  const h = actNow("foghorn");
  if (h && Math.random() < 0.3) bit(90, 30 + Math.random() * 6, "#ece4d8", -30, (Math.random() - 0.5) * 10, 0.6);
}

function drawIslandCafe(ctx) {
  seaSky(ctx, 24);
  seaBand(ctx, 24, 14);
  sandFloor(ctx, 38);
  // the hut: driftwood walls, a straw roof and a string of lights
  px(ctx, 28, 14, 68, 26, "#8a6a4a");
  for (let x = 30; x < 96; x += 7) px(ctx, x, 14, 1, 26, "#6e5438");
  px(ctx, 40, 16, 44, 18, "#5e4430");
  for (let i = 0; i < 6; i++) px(ctx, 24 + i, 14 - i * 2, 76 - i * 2, 2, i % 2 ? "#b8985a" : "#c8a868");
  const t = now();
  for (let x = 30; x < 96; x += 6) px(ctx, x, 16 + (x % 4 === 0 ? 1 : 0), 2, 2, Math.floor(t * 2 + x) % 3 ? "#e8c860" : "#c98a7e");
  drawPuffin(ctx, 54, 16);
  // the counter
  px(ctx, 26, 36, 72, 6, "#a8845a");
  px(ctx, 26, 36, 72, 1, "#c8a470");
  px(ctx, 28, 42, 68, 8, "#8a6a4a");
  // a coconut with a straw and a tiny umbrella
  px(ctx, 34, 30, 10, 6, "#6e4a30");
  px(ctx, 35, 29, 8, 1, "#ece4d8");
  px(ctx, 41, 24, 1, 6, "#e8e0d0");
  px(ctx, 38, 22, 6, 2, "#c98a9e");
  // shell cakes on a stand
  px(ctx, 78, 34, 12, 2, "#d8d4c8");
  px(ctx, 83, 30, 2, 4, "#d8d4c8");
  for (const [x, y] of [[78, 30], [86, 30], [82, 26]]) {
    px(ctx, x, y, 5, 4, "#e8b878");
    px(ctx, x + 1, y, 1, 3, "#c8904a");
    px(ctx, x + 3, y, 1, 3, "#c8904a");
  }
  // stools
  for (const x of [36, 60, 84]) {
    px(ctx, x, 54, 8, 2, "#8a6a4a");
    px(ctx, x + 3, 56, 2, 8, "#6e5438");
  }
  // lost and found basket
  px(ctx, 96, 58, 14, 8, "#b8985a");
  for (let x = 97; x < 110; x += 3) px(ctx, x, 58, 1, 8, "#8a6a4a");
  px(ctx, 98, 55, 4, 3, "#4a6a8a");
  px(ctx, 103, 54, 5, 4, "#c98a7e");
  findSparkle(ctx, "island_cafe", 106, 52);
}

function drawIslandCafeFront(ctx) {
  const c = actNow("coconut") || actNow("shellcake");
  if (c && Math.random() < 0.04) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
}

const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({ x: (i * 37) % 120 + 4, y: (i * 17) % 40 + 6, p: i * 0.7 }));

function drawIslandGrove(ctx) {
  // dusky green, a canopy of leaves overhead
  px(ctx, 0, 0, 128, 40, "#5e6a5e");
  px(ctx, 0, 0, 128, 10, "#3e4e2e");
  for (let x = 0; x < 128; x += 9) px(ctx, x, 8 + (x % 5), 10, 5, "#46562e");
  for (let x = 30; x < 128; x += 22) {
    px(ctx, x + 6, 10, 4, 32, "#4a3220");
    px(ctx, x + 2, 6, 12, 8, "#3e5a2a");
  }
  px(ctx, 0, 40, 128, 32, "#4e5e32");
  for (let i = 0; i < 30; i++) px(ctx, (i * 31) % 128, 42 + (i * 11) % 28, 2, 1, "#5e6e3a");
  // the waterfall into its pool
  const t = now();
  px(ctx, 0, 0, 30, 56, "#6e6a62");
  px(ctx, 6, 0, 16, 52, "#8ab0c0");
  for (let i = 0; i < 8; i++) px(ctx, 7 + (i * 5) % 14, (i * 9 + Math.floor(t * 30)) % 52, 1, 4, "#d8e8ec");
  px(ctx, 0, 52, 34, 10, "#5a8a96");
  px(ctx, 2, 52, 30, 1, "#a8c8d0");
  // hammock between two trees
  for (const x of [66, 108]) px(ctx, x, 14, 4, 40, "#5a3e24");
  const sway = actNow("islehammock") ? Math.round(Math.sin(t * 1.6) * 2) : 0;
  for (let i = 0; i <= 38; i++) {
    const sag = Math.round(Math.sin(i / 38 * Math.PI) * 8);
    px(ctx, 70 + i + sway, 32 + sag, 1, 3, i % 4 ? "#c8a868" : "#a8443a");
  }
  // the hollow log, glowing inside when there's a find
  px(ctx, 84, 58, 22, 9, "#6e4a30");
  px(ctx, 84, 58, 22, 1, "#8a5a3a");
  px(ctx, 84, 59, 5, 7, "#4a3220");
  if (islandFindReady("island_grove")) px(ctx, 85, 61, 3, 3, Math.floor(t * 2) % 2 ? "#f0e070" : "#c9a85a");
  findSparkle(ctx, "island_grove", 90, 54);
}

function drawIslandGroveFront(ctx) {
  const t = now();
  const dance = actNow("fireflydance");
  FIREFLIES.forEach((f, i) => {
    let x, y;
    if (dance && i < 8) {
      x = pal.x + 10 + Math.cos(t * 2 + i) * 14;
      y = pal.y + 6 + Math.sin(t * 2 + i) * 8;
    } else {
      x = f.x + Math.sin(t * 0.7 + f.p) * 6;
      y = f.y + 20 + Math.cos(t * 0.9 + f.p) * 4;
    }
    if (Math.sin(t * 2 + f.p * 3) > -0.3) px(ctx, Math.round(x), Math.round(y), 1, 1, "#f0e070");
  });
  const s = actNow("isleshower");
  if (s && Math.random() < 0.5) bit(8 + Math.random() * 18, 36, "#d8e8ec", (Math.random() - 0.5) * 6, 30, 0.6);
}

// the vines at the right edge of the last open part
function drawIslandVines(ctx) {
  if (!onIslandEdge()) return;
  const t = now();
  for (let y = 10; y < 72; y += 3) {
    const w = 12 + Math.round(Math.sin(y * 0.7) * 3);
    px(ctx, 128 - w, y, w, 3, y % 2 ? "#3e4e28" : "#2e3e20");
    px(ctx, 128 - w - 2, y + 1, 3, 2, "#4e5e32");
  }
  for (let y = 12; y < 70; y += 7) px(ctx, 116 + (y % 5), y, 1, 6, "#6e5438");
  // a little sign: the paw print and what the next part costs
  const next = islandNext();
  const sy = 30 + (Math.floor(t * 2) % 2);
  const w = pawSignWidth(next.cost);
  drawPawSign(ctx, 127 - w, sy, next.cost, false);
  px(ctx, 127 - Math.round(w / 2), sy + 11, 2, 6, "#5e4430");
}

const withVines = front => ctx => {
  front(ctx);
  drawScreenBits(ctx);
  drawIslandVines(ctx);
};

Object.assign(PLACE_DRAW, {
  island: [drawIslandDock, withVines(drawIslandDockFront)],
  island_beach: [drawIslandBeach, withVines(drawIslandBeachFront)],
  island_pools: [drawIslandPools, withVines(drawIslandPoolsFront)],
  island_lighthouse: [drawIslandLighthouse, withVines(drawIslandLighthouseFront)],
  island_cafe: [drawIslandCafe, withVines(drawIslandCafeFront)],
  island_grove: [drawIslandGrove, withVines(drawIslandGroveFront)],
});

// ---------- the ferry on the Map, bottom right corner ----------

MAP_SPOTS.island = { x: 116, y: 77, w: 12, h: 19 };

drawPremiumMap = (base => ctx => {
  base(ctx);
  const s = MAP_SPOTS.island;
  const t = now();
  px(ctx, s.x, s.y, s.w, s.h, SEA);
  for (let i = 0; i < 4; i++) px(ctx, s.x + (i * 5 + Math.floor(t * 2)) % 10, s.y + 3 + i * 4, 3, 1, SEA_LIGHT);
  px(ctx, s.x, s.y, 1, s.h, "#c8b088");
  px(ctx, s.x, s.y + 6, 6, 2, "#8a6a4a");
  px(ctx, s.x + 2, s.y + 8, 1, 2, "#5e4430");
  const bob = Math.round(Math.sin(t * 2));
  px(ctx, s.x + 4, s.y + 12 + bob, 8, 3, "#8a4a3a");
  px(ctx, s.x + 6, s.y + 9 + bob, 4, 3, "#d8ccb4");
  px(ctx, s.x + 8, s.y + 7 + bob, 1, 2, "#a8443a");
  if (!islandVisited()) drawMapAlert(ctx, s.x + 3, s.y - 11 + Math.round(Math.abs(Math.sin(t * 4)) * -2));
})(drawPremiumMap);

const ISLAND_VISIT_KEY = "pocket-pals-island-visited";
let islandSeen = null;

function islandVisited() {
  if (islandSeen === null) islandSeen = localStorage.getItem(ISLAND_VISIT_KEY) === "1";
  return islandSeen;
}

function markIslandVisited() {
  if (islandVisited()) return;
  islandSeen = true;
  localStorage.setItem(ISLAND_VISIT_KEY, "1");
}

// ---------- island clothes, only from the find spots ----------

Object.assign(ITEMS, {
  shellnecklace: {
    name: "Shell necklace", slot: "neck", price: 0, gift: true, island: "island_beach",
    x: 3, y: 9,
    colors: { s: "#8a6a4a", w: "#ece4d8", p: "#e8a0b0", y: "#e8c860" },
    rows: [
      "s............s",
      ".s..........s.",
      "..ssssssssss..",
      "...w..p..y....",
      "..www.pp.yy...",
    ],
  },
  starclip: {
    name: "Starfish clip", slot: "hat", price: 0, gift: true, island: "island_beach",
    x: 12, y: -1,
    colors: { o: "#d8784a", O: "#f0a070" },
    rows: [
      "..o..",
      ".oOo.",
      "ooOoo",
      ".o.o.",
    ],
  },
  snorkel: {
    name: "Snorkel mask", slot: "eyes", price: 0, gift: true, island: "island_pools",
    x: 3, y: 0,
    colors: { k: "#3e6a7a", b: "#a8d0d8", B: "#ece4d8", y: "#e8c860" },
    rows: [
      "..............y",
      "..............y",
      "..............y",
      "kkkkkkkkkkkkk.y",
      "kbBbbbkbBbbbkyy",
      "kbbbbbkbbbbbk..",
      "kkkkkkkkkkkkk..",
    ],
  },
  captainhat: {
    name: "Captain's cap", slot: "hat", price: 0, gift: true, island: "island_lighthouse",
    x: 3, y: -5,
    colors: { w: "#ece4d8", W: "#c8c0b4", y: "#e8c860", k: "#3a4a5e" },
    rows: [
      "...wwwwwwww...",
      "..wwwwwwwwww..",
      "..WwwwyywwwW..",
      "..kkkkkkkkkk..",
      ".kkkkkkkkkkkkk",
    ],
  },
  seasidetop: {
    name: "Sailor top", slot: "top", price: 0, gift: true, island: "island_lighthouse",
    x: 0, y: 9, onBody: "bl",
    colors: { w: "#ece4d8", b: "#4a6a8a", r: "#a8443a" },
    rows: [
      "....wwwwwrrwwwww....",
      "....bbbbbrrbbbbb....",
      "....wwwwwwwwwwww....",
      "....bbbbbbbbbbbb....",
      "....wwwwwwwwwwww....",
    ],
  },
  flowerlei: {
    name: "Flower lei", slot: "neck", price: 0, gift: true, island: "island_cafe",
    x: 2, y: 9,
    colors: { p: "#e8a0b0", P: "#c06a8a", y: "#e8c860", r: "#d8784a", g: "#6e8a4a" },
    rows: [
      "pyrPpyrPpyrPpyrP",
      ".g..g..g..g..g..",
    ],
  },
  fireflycrown: {
    name: "Firefly crown", slot: "hat", price: 0, gift: true, island: "island_grove",
    x: 3, y: -4,
    colors: { t: "#6e5438", y: "#f0e070", Y: "#fff4b0" },
    rows: [
      "y.....Y.....y.",
      "t..y..t..y..t.",
      "tt.t.ttt.t.tt.",
      "tttttttttttttt",
    ],
  },
});

// they hide in the Wardrobe until you find them
fillWardrobe = (base => function () {
  const hidden = Object.keys(ITEMS).filter(id => ITEMS[id].island && !state.items.includes(id));
  const saved = hidden.map(id => [id, ITEMS[id]]);
  for (const id of hidden) delete ITEMS[id];
  try {
    base();
  } finally {
    for (const [id, item] of saved) ITEMS[id] = item;
  }
})(fillWardrobe);

// ---------- music: a slow, swaying island tune ----------

TUNES.island = {
  beat: 0.3, lead: "triangle", volume: 0.09, bass: [43, 48, 50, 43],
  notes: [
    [67, 1], [71, 1], [74, 2], [72, 1], [71, 1], [69, 2],
    [67, 1], [69, 1], [71, 1], [72, 1], [74, 3], [0, 1],
    [76, 1], [74, 1], [72, 2], [71, 1], [69, 1], [67, 2],
    [69, 1], [71, 1], [67, 2], [0, 4],
  ],
};
