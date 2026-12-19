// Adventures: send your Pal on a little trip. It packs its backpack, goes away for a while
// (20 minutes to 8 hours) and comes back with Sparkles, golden paw prints (2 for 4 hours or more),
// a snack, a keepsake for the
// Adventure book, sometimes a rare seed for the garden pot, and a postcard story.
// Find all 3 keepsakes of a place and you win that place's piece of clothing.
// While your Pal is away the house is quiet, call it home early any time (no loot then).
// Same numbers in sql/049_adventures.sql (trip_places), change both!

// ?advfast=1 in local mode makes trips and plant waits 60 times faster, for testing
const ADV_SPEED = CONFIG.mode === "local" && new URLSearchParams(location.search).get("advfast") ? 60 : 1;

const TRIP_PLACES = {
  meadow: {
    name: "Sunny meadow", minutes: 20, level: 1, sparkles: [10, 20], seedChance: 15,
    seeds: ["moonbell"], foods: ["berries", "apple"],
    finds: ["clover", "ladybug", "dandelion"], prize: "flowercrown",
    sky: "#9ab8c8", far: "#7a9a5a", near: "#6a8a4a",
  },
  woods: {
    name: "Misty woods", minutes: 60, level: 1, sparkles: [30, 50], seedChance: 30,
    seeds: ["moonbell", "sunpetal"], foods: ["apple", "berries"],
    finds: ["acorncap", "owlfeather", "mushroom"], prize: "explorerhat",
    sky: "#8a9a98", far: "#4e6a4a", near: "#3e5a3a",
  },
  beach: {
    name: "Pebble beach", minutes: 120, level: 3, sparkles: [60, 90], seedChance: 40,
    seeds: ["sunpetal", "frostlily"], foods: ["fish"],
    finds: ["seashell", "seaglass", "starfish"], prize: "shellnecklace",
    sky: "#a8c4d0", far: "#5a8aa0", near: "#d8c8a0",
  },
  peaks: {
    name: "Snowy peaks", minutes: 240, level: 5, sparkles: [100, 150], seedChance: 55,
    seeds: ["frostlily", "sunpetal"], foods: ["milk", "cheese"],
    finds: ["icecrystal", "pinecone", "edelweiss"], prize: "snowgoggles",
    sky: "#b8c4d4", far: "#8a94a8", near: "#e8ecf0",
  },
  caves: {
    name: "Starfall caves", minutes: 480, level: 8, sparkles: [180, 260], seedChance: 70,
    seeds: ["starorchid", "frostlily"], foods: ["bread", "cookie"],
    finds: ["geode", "glowworm", "fossil"], prize: "crystalpendant",
    sky: "#2a2438", far: "#3e3448", near: "#4a3e4e",
  },
};

const TRIP_ORDER = ["meadow", "woods", "beach", "peaks", "caves"];

// keepsakes for the Adventure book, 7x7 pictures
const FINDS = {
  clover: { name: "Four leaf clover", colors: { g: "#6a9a4a", G: "#4a7a30" }, rows: [
    ".gg.gg.", "gGggGgg", ".gGgGg.", "..ggg..", ".gGgGg.", "gGg.gGg", "...G...",
  ] },
  ladybug: { name: "Ladybug button", colors: { r: "#c0443a", k: "#241a18", w: "#f4ead8" }, rows: [
    "..kkk..", ".rrkrr.", "rkrkrkr", "rrrkrrr", "rkrkrkr", ".rrkrr.", "..r.r..",
  ] },
  dandelion: { name: "Dandelion puff", colors: { w: "#f4f0e8", s: "#c8c0b0", g: "#6a8a4a" }, rows: [
    ".w.w.w.", "w.sws.w", ".swwws.", "w.sws.w", ".w.g.w.", "...g...", "...g...",
  ] },
  acorncap: { name: "Acorn cap", colors: { b: "#6a4228", B: "#8a5a3a", o: "#b07a4e" }, rows: [
    "...b...", "..BBB..", ".BbBbB.", "BbBbBbB", ".ooooo.", ".ooooo.", "..ooo..",
  ] },
  owlfeather: { name: "Owl feather", colors: { c: "#c8a878", d: "#6a5038", w: "#ece0c8" }, rows: [
    "....cc.", "...cdc.", "..cwdc.", ".cwdc..", ".cdc...", "cdc....", "d......",
  ] },
  mushroom: { name: "Spotty mushroom", colors: { r: "#b0443a", w: "#f4ead8", s: "#e0d4bc" }, rows: [
    "..rrr..", ".rwrrr.", "rrrrwrr", "rwrrrrr", "..sss..", "..sss..", ".sssss.",
  ] },
  seashell: { name: "Pink seashell", colors: { p: "#e8a8a0", P: "#c07a78", w: "#f8e4dc" }, rows: [
    "...p...", "..pPp..", ".pwPwp.", "pPwPwPp", "pwPwPwp", ".pPPPp.", "..ppp..",
  ] },
  seaglass: { name: "Sea glass", colors: { g: "#8ac0a8", G: "#6aa08a", w: "#d8f0e4" }, rows: [
    ".......", "..ggg..", ".gwggg.", "gwgggGg", ".ggGGg.", "..gGg..", ".......",
  ] },
  starfish: { name: "Starfish", colors: { o: "#e08a4a", O: "#b8602e" }, rows: [
    "...o...", "...o...", "ooOOOoo", ".oOoOo.", "..OOO..", ".oO.Oo.", ".o...o.",
  ] },
  icecrystal: { name: "Ice crystal", colors: { b: "#a8d0e8", w: "#f0f8fc" }, rows: [
    "...w...", ".b.w.b.", "..bwb..", "wwwwwww", "..bwb..", ".b.w.b.", "...w...",
  ] },
  pinecone: { name: "Pine cone", colors: { b: "#8a5a3a", B: "#5e3a22", g: "#4e6a3a" }, rows: [
    "...g...", "..BbB..", ".bBbBb.", ".BbBbB.", ".bBbBb.", "..BbB..", "...B...",
  ] },
  edelweiss: { name: "Edelweiss", colors: { w: "#f4f0e8", y: "#e8c860", g: "#6a8a4a" }, rows: [
    "..w.w..", ".wwwww.", "wwyyyww", ".wyyyw.", "wwwwwww", "..wgw..", "...g...",
  ] },
  geode: { name: "Purple geode", colors: { k: "#6a5a5a", p: "#a070c8", P: "#d8b8f0" }, rows: [
    "..kkk..", ".kpppk.", "kpPpPpk", "kpPPPpk", "kpPpPpk", ".kpppk.", "..kkk..",
  ] },
  glowworm: { name: "Glow worm jar", colors: { g: "#b8d8c8", y: "#e8f070", c: "#8a6a4a" }, rows: [
    ".ccccc.", ".g...g.", "g.y...g", "g...y.g", "g.y...g", "g..y..g", ".ggggg.",
  ] },
  fossil: { name: "Snail fossil", colors: { s: "#b0a898", S: "#7a7064" }, rows: [
    ".sssss.", "sSSSSSs", "sSsssSs", "sSsSsSs", "sSsSSSs", "sSsssss", ".sssss.",
  ] },
};

// the clothes you win for all 3 keepsakes of a place. Only from adventures, can't go on the Market
Object.assign(ITEMS, {
  flowercrown: {
    name: "Flower crown", slot: "hat", price: 0, gift: true, tripPrize: "meadow",
    x: 3, y: -2,
    colors: { g: "#6e8a4a", p: "#e8a0b0", y: "#e8c860", w: "#f4ead8" },
    rows: [
      ".p..y..w..p..",
      "pgpygywgwpgp.",
      "ggggggggggggg",
    ],
  },
  explorerhat: {
    name: "Explorer hat", slot: "hat", price: 0, gift: true, tripPrize: "woods",
    x: 2, y: -4,
    colors: { b: "#c8a070", B: "#b08a58", d: "#6a4228" },
    rows: [
      ".....bbbbbb.....",
      "....bBBBBBBb....",
      "....bddddddb....",
      "bbbbbbbbbbbbbbbb",
    ],
  },
  shellnecklace: {
    name: "Shell necklace", slot: "neck", price: 0, gift: true, tripPrize: "beach",
    x: 4, y: 10,
    colors: { c: "#c8b090", p: "#f0c0b0", P: "#d88a8a" },
    rows: [
      "c..........c",
      ".c........c.",
      "..ccpccccc..",
      ".....pPp....",
      "......p.....",
    ],
  },
  snowgoggles: {
    name: "Snow goggles", slot: "eyes", price: 0, gift: true, tripPrize: "peaks",
    x: 4, y: 4,
    colors: { k: "#3a3040", b: "#6ab0d8", w: "#e8f4f8" },
    rows: [
      "kkkkkkkkkkkk",
      "kwbbkkkkwbbk",
      "kbbbk..kbbbk",
      "kkkk....kkkk",
    ],
  },
  crystalpendant: {
    name: "Crystal pendant", slot: "neck", price: 0, gift: true, tripPrize: "caves",
    x: 7, y: 10,
    colors: { c: "#b08a3a", p: "#b890e0", P: "#e8d8f8" },
    rows: [
      "c....c",
      ".c..c.",
      "..pp..",
      ".pPPp.",
      "..pp..",
    ],
  },
});

// postcards: one line from each list, picked by the trip's seed
const TRIP_STORY = {
  meadow: {
    start: ["The grass was taller than me!", "I followed a bumblebee all the way here."],
    middle: [
      "I rolled down a hill five times. Then six.",
      "A sleepy cow let me sit in her shade.",
      "I made a daisy chain, it's a bit wonky.",
      "I chased butterflies but they were faster.",
    ],
  },
  woods: {
    start: ["The fog was so thick I couldn't see my paws!", "The trees were whispering when I got here."],
    middle: [
      "A squirrel showed me his secret nut stash. Shh!",
      "I found a log shaped like a dragon and named it Gerald.",
      "An owl asked me who I was. I said me!",
      "I hopped over a little stream and only got one paw wet.",
    ],
  },
  beach: {
    start: ["I can hear the waves from my blanket!", "The sand is warm and squishy."],
    middle: [
      "I built a sandcastle and a crab moved in.",
      "A seagull tried to steal my snack. I won!",
      "I let the waves tickle my toes, brrr!",
      "I found a message in a bottle, it said hi!",
    ],
  },
  peaks: {
    start: ["It's sooo high up here, the clouds are below me!", "My breath makes little clouds!"],
    middle: [
      "I slid down a snowy slope on my tummy.",
      "A mountain goat taught me to hop on rocks.",
      "I made a snow Pal. It looks just like me!",
      "I yodeled and the mountain yodeled back!",
    ],
  },
  caves: {
    start: ["The cave ceiling is full of twinkly crystals!", "I brought a lantern and it was a good idea."],
    middle: [
      "Glow worms lit up the whole tunnel like stars.",
      "I found an underground lake as still as glass.",
      "A friendly bat showed me the way out.",
      "Drip drop drip, the cave was making music.",
    ],
  },
};

const TRIP_ENDINGS = [
  "I missed you though! See you soon.",
  "I'm a bit tired now. Can we nap together?",
  "Next time you should come too!",
];

function tripStory(place, seed, petName) {
  const s = TRIP_STORY[place];
  const lines = [
    s.start[seed % s.start.length],
    s.middle[Math.floor(seed / 7) % s.middle.length],
    TRIP_ENDINGS[Math.floor(seed / 53) % TRIP_ENDINGS.length],
  ];
  return lines.join(" ") + "\nLove, " + petName;
}

function tripMinutes(place) {
  return TRIP_PLACES[place].minutes / ADV_SPEED;
}

function tripPrizeOf(place) {
  return TRIP_PLACES[place].prize;
}

function findsOf(place) {
  return TRIP_PLACES[place].finds;
}

// ---------- pictures ----------

// a small scene of the place, for the trip cards and the away screen
function drawTripScene(c, place, w, h, t = 0) {
  const p = TRIP_PLACES[place];
  px(c, 0, 0, w, h, p.sky);
  if (place === "meadow") {
    px(c, w - 12, 3, 6, 6, "#e8c860");
    for (let x = 0; x < w; x += 2) px(c, x, Math.round(h * 0.55 + Math.sin(x / 7) * 2), 2, h, p.far);
    px(c, 0, Math.round(h * 0.7), w, h, p.near);
    for (let x = 3; x < w; x += 7) px(c, x, Math.round(h * 0.75) + (x % 3), 1, 1, x % 2 ? "#e8a0b0" : "#f4ead8");
  } else if (place === "woods") {
    px(c, 0, Math.round(h * 0.7), w, h, p.near);
    for (let x = 2; x < w; x += 9) {
      px(c, x + 2, Math.round(h * 0.35), 2, h, "#4a3220");
      px(c, x, Math.round(h * 0.2) + (x % 4), 6, Math.round(h * 0.3), p.far);
    }
    c.fillStyle = "rgba(220, 224, 220, 0.35)";
    c.fillRect(0, Math.round(h * 0.5) + Math.round(Math.sin(t) * 2), w, 4);
  } else if (place === "beach") {
    px(c, w - 14, 4, 6, 6, "#f0d880");
    px(c, 0, Math.round(h * 0.45), w, Math.round(h * 0.25), p.far);
    for (let x = 0; x < w; x += 6) px(c, (x + Math.floor(t * 4)) % w, Math.round(h * 0.55), 3, 1, "#d8ecf0");
    px(c, 0, Math.round(h * 0.68), w, h, p.near);
    px(c, 6, Math.round(h * 0.8), 2, 1, "#8a8478");
  } else if (place === "peaks") {
    for (let i = 0; i < 3; i++) {
      const cx = 8 + i * Math.round(w / 3);
      for (let y = 0; y < h * 0.6; y++) {
        const half = Math.round(y * 0.8);
        px(c, cx - half, Math.round(h * 0.15) + y, half * 2 + 1, 1, y < 4 ? "#f4f8fc" : p.far);
      }
    }
    px(c, 0, Math.round(h * 0.72), w, h, p.near);
    for (let i = 0; i < 10; i++) px(c, (i * 13 + Math.floor(t * 3)) % w, (i * 7 + Math.floor(t * 8)) % h, 1, 1, "#ffffff");
  } else {
    for (let i = 0; i < 12; i++) {
      if ((i + Math.floor(t * 2)) % 3) px(c, (i * 17) % w, (i * 5) % Math.round(h * 0.5), 1, 1, "#e8d8f8");
    }
    px(c, 0, Math.round(h * 0.7), w, h, p.near);
    for (let x = 4; x < w; x += 11) {
      px(c, x, Math.round(h * 0.7) - 3, 2, 3, "#b890e0");
      px(c, x + 1, Math.round(h * 0.7) - 5, 1, 2, "#d8b8f0");
    }
  }
}

function drawFind(c, id, x, y, shadow = false) {
  const f = FINDS[id];
  if (!shadow) return drawGrid(c, f.rows, x, y, f.colors);
  const dark = {};
  for (const k of Object.keys(f.colors)) dark[k] = "#3a2c26";
  drawGrid(c, f.rows, x, y, dark);
}

// ---------- the backend side in local mode, same as sql/049_adventures.sql ----------

function advRand(lo, hi) {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

Object.assign(LocalBackend.prototype, {
  adv() {
    const a = this.save.adv || (this.save.adv = { trip: null, rare: null, lost: null });
    if (!a.rare) a.rare = { seeds: { moonbell: 1 }, plant: null, waters: 0, lastWater: null };
    return a;
  },

  advJson() {
    const a = this.adv();
    const day = questDay();
    const lost = a.lost && a.lost.day === day ? a.lost : { found: false, returned: false };
    return {
      now: Date.now(),
      trip: a.trip ? { ...a.trip } : null,
      rare: { ...a.rare, seeds: { ...a.rare.seeds } },
      lost: { found: !!lost.found, returned: !!lost.returned },
      counters: { ...this.save.counters },
    };
  },

  async adventures() {
    this.adv();
    this.write();
    return this.advJson();
  },

  async startTrip(place) {
    const p = TRIP_PLACES[place];
    if (!p) throw new Error("Unknown place");
    const a = this.adv();
    if (a.trip) throw new Error("Your Pal is already on an adventure");
    if (levelFromXp(this.save.pet.xp) < p.level) throw new Error("Your Pal needs level " + p.level + " for that trip");
    const now = Date.now();
    a.trip = { place, startedAt: now, backAt: now + tripMinutes(place) * 60000, seed: advRand(0, 99999) };
    this.bump("trip");
    this.write();
    return this.advJson();
  },

  async tripHome() {
    const a = this.adv();
    const trip = a.trip;
    if (!trip) throw new Error("Your Pal is at home");
    a.trip = null;
    if (Date.now() < trip.backAt) {
      this.write();
      return { early: true, place: trip.place, adv: this.advJson(), state: this.state() };
    }
    const p = TRIP_PLACES[trip.place];
    const pet = this.save.pet;
    const sparkles = advRand(p.sparkles[0], p.sparkles[1]);
    pet.sparkles += sparkles;
    const food = p.foods[advRand(0, p.foods.length - 1)];
    pet.pantry[food] = (pet.pantry[food] || 0) + 2;
    const missing = p.finds.filter(f => !this.save.counters["find_" + f]);
    const find = missing.length ? missing[advRand(0, missing.length - 1)] : p.finds[advRand(0, p.finds.length - 1)];
    this.bump("find_" + find);
    let seed = null;
    if (advRand(0, 99) < p.seedChance) {
      seed = p.seeds[advRand(0, p.seeds.length - 1)];
      a.rare.seeds[seed] = (a.rare.seeds[seed] || 0) + 1;
    }
    let prize = null;
    if (p.finds.every(f => this.save.counters["find_" + f]) && !this.save.items.includes(p.prize)) {
      this.save.items.push(p.prize);
      prize = p.prize;
    }
    this.bump("tripback");
    const paws = p.minutes >= 240 ? 2 : 1;
    this.givePaws(paws);
    this.write();
    return {
      early: false, place: trip.place, story: trip.seed, sparkles, food, find, seed, prize, paws,
      adv: this.advJson(), state: this.state(),
    };
  },
});
