// The living world: food, soaps, garden visitors, dreams and the scrapbook.
// Numbers and names here must match sql/001_schema.sql

// ---------- food ----------

// what each animal loves and what makes it pull a face
const TASTES = {
  dog:         { likes: "cookie", dislikes: "carrot" },
  cat:         { likes: "fish",   dislikes: "candy" },
  raccoon:     { likes: "apple",  dislikes: "carrot" },
  snowleopard: { likes: "fish",   dislikes: "candy" },
  redfox:      { likes: "apple",  dislikes: "cookie" },
  monkey:      { likes: "candy",  dislikes: "fish" },
  waffledeer:  { likes: "carrot", dislikes: "fish" },
};

const START_PANTRY = { apple: 2, cookie: 1 };

// ---------- soaps ----------

// the starlight soap can't be bought, the fireflies give it to you
const SOAPS = {
  soap_plain:     { name: "Plain soap",     price: 0,  color: "#c8c0b0", reaction: "Squeaky clean!" },
  soap_lavender:  { name: "Lavender soap",  price: 20, color: "#9a88b8", reaction: "It smells so calm. Your Pal yawns happily." },
  soap_honey:     { name: "Honey soap",     price: 25, color: "#d8b060", reaction: "Your Pal tries to lick the bubbles!" },
  soap_pine:      { name: "Pine soap",      price: 25, color: "#8a9a52", reaction: "Achoo! Pine makes your Pal sneeze." },
  soap_rain:      { name: "Rain soap",      price: 30, color: "#a8bccc", reaction: "Smells like a rainy morning." },
  soap_cocoa:     { name: "Cocoa soap",     price: 30, color: "#8a5a3a", reaction: "Your Pal thinks this is a snack." },
  soap_starlight: { name: "Starlight soap", price: 0,  color: "#e8e0a0", gift: true, reaction: "The bubbles twinkle like tiny stars!" },
};
for (const id of Object.keys(SOAPS)) ITEMS[id] = { ...SOAPS[id], slot: "soap" };

// ---------- garden visitors ----------

const VISITOR_TIERS = {
  common:   { name: "Common",    stars: 1, weight: 60, sparkles: 5 },
  uncommon: { name: "Uncommon",  stars: 2, weight: 30, sparkles: 10 },
  rare:     { name: "Rare",      stars: 3, weight: 9,  sparkles: 20 },
  veryrare: { name: "Very rare", stars: 4, weight: 1,  sparkles: 50 },
};

// visits before a visitor gives you its present
const VISITS_FOR_GIFT = 5;
// a new visitor every 20 minutes, up to 8 waiting in the garden
const VISIT_MINUTES = 20;
const MAX_WAITING = 8;

const VISITORS = {
  sparrow: {
    name: "Pip the sparrow", tier: "common", hint: "Always around",
    souvenir: "a feather", gift: "flowerbed",
    colors: { b: "#8a6e4e", w: "#d8cfc4", k: "#241a18", y: "#c9a85a" },
    rows: [".bb....", "bkbb...", "bbbbbbb", ".wwbb..", "..y.y.."],
  },
  ladybird: {
    name: "Dot the ladybird", tier: "common", hint: "Always around",
    souvenir: "a clover", gift: "clover",
    colors: { r: "#a8443a", k: "#241a18" },
    rows: ["..kk..", ".rkrr.", "rkrrkr", "rrkrrr", ".k..k."],
  },
  snail: {
    name: "Slowpoke the snail", tier: "common", hint: "Always around",
    souvenir: "a shiny trail pebble", gift: "pond",
    colors: { s: "#a8644a", S: "#7e4a34", b: "#c8b890", k: "#241a18" },
    rows: ["..sss..", ".sSSs..", ".sSsk.k", "bbbbbbb"],
  },
  frog: {
    name: "Mossy the frog", tier: "uncommon", hint: "Likes still water (a pond)",
    souvenir: "a lily pad", gift: "lilypads",
    colors: { g: "#6e8a4a", w: "#d8cfc4", k: "#241a18" },
    rows: [".w..w.", "gkggkg", "gggggg", "g.gg.g"],
  },
  moth: {
    name: "Duster the moth", tier: "uncommon", hint: "Loves flowers or a garden lamp",
    souvenir: "a glowing wing scale", gift: "gardenlamp",
    colors: { m: "#b8a890", M: "#8a7a64", k: "#241a18" },
    rows: ["m.k.m", "mMkMm", ".mkm.", "m.k.m"],
  },
  mole: {
    name: "Burrow the mole", tier: "uncommon", hint: "Comes when your Pal reaches level 5",
    souvenir: "an old brass key", gift: "mushrooms", level: 5,
    colors: { m: "#4a3e44", p: "#c98a7e", k: "#241a18" },
    rows: [".mmmm..", "mmkmmmp", "mmmmmm.", "p.mm.p."],
  },
  squirrel: {
    name: "Pinecone the squirrel", tier: "uncommon", hint: "Comes when your Pal reaches level 8",
    souvenir: "an acorn cap", gift: "swing", level: 8,
    colors: { s: "#a8603a", l: "#d8b890", k: "#241a18" },
    rows: ["s...ss.", "ss.skss", ".sssss.", "s.lss..", "..s.s.."],
  },
  owl: {
    name: "Hush the owl", tier: "rare", hint: "Only at night, needs a garden lamp",
    souvenir: "a letter about the Hollow Wood", gift: "lanternpost",
    colors: { o: "#7a6448", w: "#d8cfc4", k: "#241a18", y: "#c9a85a" },
    rows: ["o.ooo.o", "owkowko", "ooyyyoo", "ooooooo", ".y...y."],
  },
  hedgehog: {
    name: "Bramble the hedgehog", tier: "rare", hint: "Needs a flower bed and a pond out together",
    souvenir: "a tiny knitted hat", gift: null,
    colors: { h: "#5a4434", f: "#c8a888", k: "#241a18" },
    rows: [".h.h.h.", "hhhhhhf", "hhhhfkf", ".f..f.."],
  },
  fireflies: {
    name: "Glim the fireflies", tier: "rare", hint: "Come when your Pal reaches level 15",
    souvenir: "a jar of light", gift: "starlight", level: 15,
    colors: { y: "#e8e0a0", Y: "#c9a85a" },
    rows: ["y...Y..", "..y...y", "Y...y..", "..Y...y"],
  },
  keeper: {
    name: "The Lantern Keeper", tier: "veryrare", hint: "Meet the owl, hedgehog and fireflies, and put up a lantern post",
    souvenir: "a lantern page for the scrapbook", gift: null,
    colors: { f: "#a8aeb0", F: "#7e8a8e", y: "#e8c860" },
    rows: ["f.f..f.f", ".ff..ff.", "..ffff..", "..fyyf..", "..ffff..", "..f..f.."],
  },
  tortoise: {
    name: "Old Tortoise", tier: "veryrare", hint: "Visit 30 days in a row (daily gift streak)",
    souvenir: "a golden souvenir", gift: null,
    colors: { s: "#6e5a3a", S: "#a8844a", g: "#7a8a5a", k: "#241a18" },
    rows: ["..sSs...", ".sSSSs..", "sSSSSSsg", "gg..ggkg"],
  },
};

// can this visitor come right now?
// garden: furniture ids out in the garden, met: visitors met so far
function visitorCanCome(id, { level, garden, night, streak, met }) {
  const has = item => garden.includes(item);
  switch (id) {
    case "frog": return has("pond");
    case "moth": return has("flowerbed") || has("gardenlamp");
    case "mole": return level >= 5;
    case "squirrel": return level >= 8;
    case "owl": return night && has("gardenlamp");
    case "hedgehog": return has("flowerbed") && has("pond");
    case "fireflies": return level >= 15;
    case "keeper": return met.includes("owl") && met.includes("hedgehog") && met.includes("fireflies") && has("lanternpost");
    case "tortoise": return streak >= 30;
    default: return true;
  }
}

// pick who visits: first a rarity tier, then someone from it
function rollVisitor(info, random = Math.random) {
  const allowed = Object.keys(VISITORS).filter(id => visitorCanCome(id, info));
  const tiers = Object.keys(VISITOR_TIERS).filter(t => allowed.some(id => VISITORS[id].tier === t));
  let total = 0;
  for (const t of tiers) total += VISITOR_TIERS[t].weight;
  let roll = random() * total;
  let tier = tiers[0];
  for (const t of tiers) {
    roll -= VISITOR_TIERS[t].weight;
    if (roll < 0) { tier = t; break; }
  }
  const choices = allowed.filter(id => VISITORS[id].tier === tier);
  // lily pads bring the frog more often, mushrooms the fireflies
  if (info.garden.includes("lilypads") && choices.includes("frog")) choices.push("frog");
  if (info.garden.includes("mushrooms") && choices.includes("fireflies")) choices.push("fireflies");
  return choices[Math.floor(random() * choices.length)];
}

function visitSparkles(id, garden) {
  const tier = VISITORS[id].tier;
  return VISITOR_TIERS[tier].sparkles + (tier === "common" && garden.includes("clover") ? 2 : 0);
}

// ---------- day and night ----------

// ?hour=22 in the address bar pretends it's 10 at night, handy for testing
function currentHour() {
  const fake = new URLSearchParams(location.search).get("hour");
  if (fake !== null) return Number(fake);
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60;
}

// how dark it is, from 0 (day) to 1 (deep night)
function darkness(hour = currentHour()) {
  if (hour >= 8 && hour < 18) return 0;
  if (hour >= 18 && hour < 21) return (hour - 18) / 3 * 0.8;
  if (hour >= 6 && hour < 8) return (8 - hour) / 2 * 0.8;
  return 1;
}

function isNight(hour = currentHour()) {
  return darkness(hour) > 0.5;
}

// sunrise and sunset colours. power is how strong the glow is (0 = none),
// high is the sky up top, mid is the pink in the middle, low is the sky near the ground
const SUN_TIMES = [
  { hour: 5.8,  power: 0 },
  { hour: 6.8,  power: 1,   high: "#8a7ea8", mid: "#e8a0b4", low: "#f8c4a0" },
  { hour: 7.6,  power: 0.8, high: "#a0a4c0", mid: "#f0bcc4", low: "#f8d8b0" },
  { hour: 8.6,  power: 0 },
  { hour: 16.6, power: 0 },
  { hour: 17.6, power: 0.7, high: "#a49ab8", mid: "#ecb4b8", low: "#f4cc98" },
  { hour: 18.6, power: 1,   high: "#8a78a8", mid: "#ec94b0", low: "#f8b088" },
  { hour: 19.6, power: 0.95, high: "#5e5490", mid: "#d07aa4", low: "#f0948a" },
  { hour: 20.6, power: 0.6, high: "#302e5c", mid: "#6e4c80", low: "#a8687e" },
  { hour: 21.3, power: 0 },
];

function hexRgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function mixRgb(a, b, k) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * k));
}

function rgbHex(c) {
  return "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
}

// { power, high, mid, low, rising } right now, power 0 in the day and deep night
function sunGlow(hour = currentHour()) {
  const none = { power: 0, high: [0, 0, 0], mid: [0, 0, 0], low: [0, 0, 0], rising: hour < 12 };
  for (let i = 0; i < SUN_TIMES.length - 1; i++) {
    const a = SUN_TIMES[i];
    const b = SUN_TIMES[i + 1];
    if (hour < a.hour || hour >= b.hour) continue;
    const k = (hour - a.hour) / (b.hour - a.hour);
    const from = a.low ? a : b;
    const to = b.low ? b : a;
    if (!from.low) return none;
    const mix = key => mixRgb(hexRgb(from[key]), hexRgb(to[key]), k);
    return {
      power: a.power + (b.power - a.power) * k,
      high: mix("high"),
      mid: mix("mid"),
      low: mix("low"),
      rising: hour < 12,
    };
  }
  return none;
}

// sky colour from the top (k = 0) down to the horizon (k = 1),
// purple up top fading into pink and then a warm peach by the hills
function sunSkyColor(glow, k) {
  const e = k * k * (3 - 2 * k);
  return e < 0.55
    ? mixRgb(glow.high, glow.mid, e / 0.55)
    : mixRgb(glow.mid, glow.low, (e - 0.55) / 0.45);
}

// 0 when the sun is up high, 1 when it's at the ground. Used to put the sun low in the sky
function sunDown(hour = currentHour()) {
  if (hour < 12) return Math.min(1, Math.max(0, (8.2 - hour) / 1.6));
  return Math.min(1, Math.max(0, (hour - 17) / 2.4));
}

// ---------- dreams and the scrapbook ----------

const STORY_LEVELS = [3, 6, 9, 12, 15];

const STORIES = {
  dog: [
    "Before anyone else came, there was only the dog and the old house at the edge of the Hollow Wood.",
    "One night the dog barked at the door. A small cat sat outside, pretending it had just been passing by.",
    "More lanterns went dark in the wood. More tired animals followed the warm windows of the house.",
    "The dog learned every visitor's footsteps: the soft paws, the clicking claws, the waffle-crunch hooves.",
    "Now the dog sleeps by the door every night, so nobody who knocks is ever turned away.",
  ],
  cat: [
    "The cat came over the hill from town and said it only stayed for the warm windowsill.",
    "At night the cat slips out the window. It says it is chasing moths. It is not chasing moths.",
    "From the top of the hill you can see the Hollow Wood. The cat counts the lanterns still lit.",
    "There were twelve lanterns when the cat first counted. Last night there were four.",
    "The cat has started leaving the porch light on. Just in case someone needs to find the way.",
  ],
  waffledeer: [
    "Deep in the Hollow Wood is a bakery forest, where the trees drip syrup and the leaves crunch like waffles.",
    "The waffle deer remembers a warm smell, and a family that baked all night before the lantern festival.",
    "When the lanterns started going out, the bakery ovens went cold. The deer ran and ran and forgot the way back.",
    "Bit by bit it comes back: cinnamon, a big wooden spoon, a song you hum while the batter rests.",
    "The last page is a recipe: Lantern Waffles, baked with one spoon of honey and a lot of patience.",
  ],
  redfox: [
    "The red fox has been everywhere. It leaves odd things around the house: a coin, a map scrap, a feather.",
    "The coin is from a town that is not on any map. The fox paid for a lantern there, once.",
    "The map scrap shows the paths of the Hollow Wood, with one path crossed out in red ink.",
    "The feather belongs to the owl who guards the oldest lantern. The fox borrowed it. Probably.",
    "The fox looks at you and says: the lanterns did not go out by themselves. Then it winks and changes the subject.",
  ],
  raccoon: [
    "In the Hollow Wood the raccoon lived in a hollow tree full of lost and shiny things.",
    "Buttons, keys, spoons, a single earring. The raccoon knew where every one came from.",
    "When the dark came it could only carry one small box. It has not opened it since.",
    "Inside the box, wrapped in a sock, is the last spark from the biggest lantern in the wood.",
    "The raccoon kept it safe all this time. Maybe one day it can light the lanterns again.",
  ],
  snowleopard: [
    "High on the cold mountain above the wood stood the tallest lantern of all.",
    "The snow leopard was its keeper. It brushed the snow off the glass every morning.",
    "When the other lanterns faded, the snow leopard curled around its lantern to keep it warm.",
    "It held on for a long time, longer than anyone. But one night the flame got very, very small.",
    "It carried the tiny flame down the mountain in its paws. The flame is still alive, in your house.",
  ],
  monkey: [
    "The monkey was the messenger of the Hollow Wood, swinging from tree to tree with news.",
    "Here is a message it never finished: 'Dear owl, the lanterns on the east side are...'",
    "Another one: 'URGENT! Bring more oil to the... oh wait, a banana. Never mind.'",
    "And this one: 'To everyone: do not panic. Okay, a little panic. Meet at the house with the warm lights.'",
    "The monkey's last message is for you: 'Thank you for keeping the lights on. Everyone found their way.'",
  ],
};

// little everyday dreams while there's no new story page
const EVERYDAY_DREAMS = ["chasing a butterfly", "a snack as big as a house", "rolling down a soft hill", "a bath full of bubbles"];

// colours and a little picture for each animal's dream
const DREAM_LOOKS = {
  dog:         { sky: "#4a3e30", ground: "#6e5440", motif: "door" },
  cat:         { sky: "#2e2a3a", ground: "#4a5440", motif: "lanterns" },
  waffledeer:  { sky: "#5a3e24", ground: "#9a6428", motif: "syrup" },
  redfox:      { sky: "#1e1c2a", ground: "#4a3e30", motif: "coin" },
  raccoon:     { sky: "#2e3a2a", ground: "#4a3220", motif: "box" },
  snowleopard: { sky: "#3e4a5e", ground: "#c8d4e0", motif: "lanterns" },
  monkey:      { sky: "#3a4a2a", ground: "#5e6a38", motif: "letter" },
};

// draws a tiny dream scene, 24 x 16 pixels. t is time in seconds, so it moves
function drawDreamScene(ctx, x, y, animal, everyday, t) {
  const look = DREAM_LOOKS[animal] || DREAM_LOOKS.dog;
  px(ctx, x, y, 24, 16, everyday ? "#5e6a7a" : look.sky);
  px(ctx, x, y + 12, 24, 4, everyday ? "#6e8a5a" : look.ground);
  const blink = Math.floor(t * 3) % 2;
  if (everyday) {
    const bx = x + 4 + Math.round((Math.sin(t * 2) + 1) * 7);
    px(ctx, bx, y + 5 + blink, 2, 2, "#e8c860");
    px(ctx, bx + 2, y + 4, 2, 2, "#e8c860");
    return;
  }
  if (look.motif === "syrup") {
    for (const tx of [3, 11, 18]) {
      px(ctx, x + tx, y + 6, 2, 6, "#5a3414");
      px(ctx, x + tx - 2, y + 3, 6, 4, "#c8904a");
      px(ctx, x + tx, y + 7 + ((Math.floor(t * 4) + tx) % 5), 1, 1, "#e8c860");
    }
  } else if (look.motif === "coin") {
    px(ctx, x + 2, y + 13, 20, 1, "#6e5440");
    if (blink) px(ctx, x + 14, y + 11, 2, 2, "#e8c860");
    px(ctx, x + 18, y + 3, 2, 2, "#d8c890");
  } else if (look.motif === "box") {
    px(ctx, x + 8, y + 2, 8, 11, "#5a3e24");
    px(ctx, x + 10, y + 5, 4, 4, "#241a18");
    if (blink) px(ctx, x + 11, y + 6, 2, 2, "#e8c860");
  } else if (look.motif === "letter") {
    px(ctx, x + 2, y + 2, 20, 1, "#5e4430");
    const lx = x + 6 + Math.round(Math.sin(t * 3) * 5);
    px(ctx, lx, y + 3, 1, 4, "#5e4430");
    px(ctx, lx - 2, y + 7, 5, 3, "#ece4d8");
  } else if (look.motif === "door") {
    px(ctx, x + 9, y + 3, 7, 9, "#5e3a24");
    px(ctx, x + 10, y + 4, 5, 3, blink ? "#e8c860" : "#c9a85a");
    px(ctx, x + 3, y + 10, 3, 2, "#241a18");
  } else {
    for (let i = 0; i < 5; i++) {
      const on = (Math.floor(t * 2) + i) % 5 !== 0;
      px(ctx, x + 2 + i * 5, y + 4 + (i % 2) * 2, 2, 3, on ? "#e8c860" : "#5a4a30");
    }
  }
}

// scrapbook covers and ribbon bookmarks, bought with Sparkles
const BOOK_STYLES = {
  cover_leather: { name: "Leather cover", slot: "cover",    price: 0,  color: "#6e4a30" },
  cover_moss:    { name: "Moss cover",    slot: "cover",    price: 40, color: "#4e5a30", sticker: "#c9a85a" },
  cover_plum:    { name: "Plum cover",    slot: "cover",    price: 50, color: "#5a3a4e", sticker: "#c98a7e" },
  cover_stars:   { name: "Starry cover",  slot: "cover",    price: 80, color: "#2e2a3a", sticker: "#e8e0a0" },
  mark_red:      { name: "Red ribbon",    slot: "bookmark", price: 0,  color: "#8a3a30" },
  mark_gold:     { name: "Gold ribbon",   slot: "bookmark", price: 30, color: "#c9a85a" },
  mark_blue:     { name: "Blue ribbon",   slot: "bookmark", price: 30, color: "#4a6070" },
};
for (const id of Object.keys(BOOK_STYLES)) ITEMS[id] = BOOK_STYLES[id];

const SCRAPBOOK_SHELF = { x: 46, y: 18, w: 18, h: 10 };

function drawBookIcon(ctx, x, y, cover, ribbon, sticker) {
  px(ctx, x, y, 8, 8, "#241a18");
  px(ctx, x + 1, y, 7, 7, cover);
  px(ctx, x + 1, y + 7, 7, 1, "#d8cfc4");
  if (sticker) px(ctx, x + 3, y + 2, 2, 2, sticker);
  px(ctx, x + 6, y + 6, 1, 3, ribbon);
}

// things you can't buy and that don't show up as free either
function isFreeItem(id) {
  const item = ITEMS[id];
  return !!item && item.price === 0 && !item.gift && ["furniture", "soap", "cover", "bookmark", "can"].includes(item.slot);
}

function owns(save, id) {
  return isFreeItem(id) || save.items.includes(id);
}

// ---------- garden presents from visitors ----------

// these go only in the garden. light: where the lamp glows, from the spot
const GARDEN_GIFTS = {
  pond: {
    name: "Pond", from: "snail",
    colors: { o: "#3e4a3a", w: "#4a6070", l: "#7e9aa8" },
    rows: [
      "...oooooooooo...",
      ".oowwwwwwwwwwoo.",
      "owwwlllwwwwwwwwo",
      ".oowwwwwwwwlwoo.",
      "...oooooooooo...",
    ],
  },
  clover: {
    name: "Clover patch", from: "ladybird",
    colors: { g: "#6e8a4a", G: "#4e6a34", w: "#d8cfc4" },
    rows: [
      ".g.g...g.g..",
      "gGg.g.gGg.w.",
      ".g.gGg.g.www",
      "....g......w",
    ],
  },
  gardenlamp: {
    name: "Garden lamp", from: "moth", light: { x: 2, y: 2, r: 24 },
    colors: { o: "#2e2a28", y: "#e8c860" },
    rows: [
      ".ooo.",
      "oyyyo",
      "oyyyo",
      ".ooo.",
      "..o..", "..o..", "..o..", "..o..", "..o..", "..o..",
      "..o..", "..o..", "..o..", "..o..", "..o..",
      ".ooo.",
    ],
  },
  lilypads: {
    name: "Lily pad stones", from: "frog",
    colors: { s: "#8a8478", g: "#6e8a4a", p: "#c98a7e" },
    rows: [
      ".gg.....ss......",
      "gpgg...ssss..gg.",
      ".gg.....ss..gggg",
      "....ss.......gg.",
      "...ssss.........",
    ],
  },
  mushrooms: {
    name: "Mushroom ring", from: "mole",
    colors: { r: "#a8443a", w: "#e6dcc8", s: "#d8cfc4" },
    rows: [
      ".rr.....rr.....",
      "rwrr...rrwr..rr",
      ".s......s...rwrr",
      ".s..rr..s....s..",
      "...rwrr......s..",
      "....s...........",
    ],
  },
  swing: {
    name: "Tree swing", from: "squirrel",
    colors: { o: "#3e2818", w: "#8a6e4e", r: "#a8906a" },
    rows: [
      "oooooooooooooo",
      "o.r........r.o",
      "o.r........r.o",
      "o.r........r.o",
      "o.r........r.o",
      "o.r........r.o",
      "o.wwwwwwwwww.o",
      "o............o",
      "o............o",
      "o............o",
    ],
  },
  lanternpost: {
    name: "Lantern post", from: "owl", light: { x: 2, y: 4, r: 22 },
    colors: { o: "#2e2a28", y: "#e8c860", Y: "#c9a85a" },
    rows: [
      "ooooooo",
      ".....o.",
      "....ooo",
      "....yYy",
      "....yyy",
      "....ooo",
      ".....o.",
      "...o...", "...o...", "...o...", "...o...", "...o...", "...o...",
      "...o...", "...o...", "...o...", "...o...", "...o...", "...o...",
      "..ooo..",
    ],
  },
};
for (const id of Object.keys(GARDEN_GIFTS)) {
  FURNITURE[id] = { ...GARDEN_GIFTS[id], price: 0, gift: true, outdoor: true };
  ITEMS[id] = { ...FURNITURE[id], slot: "furniture" };
}
FURNITURE.floorlamp.light = { x: 0, y: 1, r: 20 };

function gardenThings(save) {
  return ((save.pet.decor.garden || {}).spots || []).filter(Boolean);
}

// ---------- lamps and the dark ----------

// the light hanging from the ceiling in each room. The bedroom has its bedside lamp instead
const CEILING_LAMPS = {
  hallway:  { x: 64, y: 0, w: 8, h: 10 },
  living:   { x: 76, y: 0, w: 8, h: 10 },
  kitchen:  { x: 56, y: 0, w: 8, h: 10 },
  bathroom: { x: 100, y: 0, w: 8, h: 10 },
};

const LAMPS_KEY = "pocket-pals-lamps";
const lampsOn = JSON.parse(localStorage.getItem(LAMPS_KEY) || "{}");

function lampOn(roomId) {
  return lampsOn[roomId] !== false;
}

function toggleCeilingLamp(roomId) {
  lampsOn[roomId] = !lampOn(roomId);
  localStorage.setItem(LAMPS_KEY, JSON.stringify(lampsOn));
}

function drawCeilingLamp(ctx, roomId) {
  const lamp = CEILING_LAMPS[roomId];
  if (!lamp) return;
  const on = lampOn(roomId);
  px(ctx, lamp.x + 3, 0, 2, 5, "#2e1e14");
  px(ctx, lamp.x + 1, 5, 6, 1, "#2e1e14");
  px(ctx, lamp.x, 6, 8, 3, on ? "#c9a85a" : "#5a4a30");
  px(ctx, lamp.x + 3, 9, 2, 1, on ? "#f4e8a0" : "#4a3e30");
}

// where the light comes from in this room right now
function roomLights(roomId, decor, bedroomLampOn) {
  const lights = [];
  const lamp = CEILING_LAMPS[roomId];
  if (lamp && lampOn(roomId)) lights.push({ x: lamp.x + 4, y: 9, r: 44 });
  if (roomId === "garden") lights.push(...gardenLights());
  if (roomId === "bedroom" && bedroomLampOn) lights.push({ x: 18, y: 32, r: 36 });
  lights.push(...propLights(roomId));
  const spots = spotsFor(state.pet, roomId);
  (decor.spots || []).forEach((id, i) => {
    const f = FURNITURE[id];
    if (f && f.light && spots[i]) {
      lights.push({ x: spots[i].x + f.light.x, y: spots[i].y - f.rows.length + f.light.y, r: f.light.r });
    }
  });
  return lights;
}

const nightLayer = document.createElement("canvas");
nightLayer.width = 128;
nightLayer.height = 72;
const nightCtx = nightLayer.getContext("2d");
const nightPixels = nightCtx.createImageData(128, 72);

// dims the room with a blue night, and leaves round pools of light around the lamps.
// indoors with no lamp on, it's dark even in the day.
// outside the moon helps, so the night is softer and a bit bluer than indoors
function drawDarkness(ctx, roomId, lights) {
  const outside = darkness();
  const outdoor = roomId === "garden";
  const indoorDim = !outdoor && lights.length === 0 ? 0.35 : 0;
  const base = outdoor ? outside * 0.58 : Math.min(0.8, Math.max(outside * 0.75, indoorDim + outside * 0.6));
  if (base <= 0.01) return;
  const tint = outdoor ? [20, 28, 64] : [14, 16, 40];
  const data = nightPixels.data;
  for (let y = 0; y < 72; y++) {
    for (let x = 0; x < 128; x++) {
      let alpha = base;
      for (const l of lights) {
        const d = Math.hypot(x - l.x, (y - l.y) * 1.3) / l.r;
        // three steps of light, so it still looks like pixel art
        const lit = d < 0.45 ? 1 : d < 0.75 ? 0.6 : d < 1 ? 0.3 : 0;
        alpha = Math.min(alpha, base * (1 - lit));
      }
      const i = (y * 128 + x) * 4;
      data[i] = tint[0];
      data[i + 1] = tint[1];
      data[i + 2] = tint[2];
      data[i + 3] = alpha * 255;
    }
  }
  nightCtx.putImageData(nightPixels, 0, 0);
  ctx.drawImage(nightLayer, 0, 0);
  drawLampGlow(ctx, lights, 0.12 * Math.max(outside, 0.5));
}

function drawLampGlow(ctx, lights, strength) {
  ctx.fillStyle = "rgba(232, 200, 96, " + strength + ")";
  for (const l of lights) {
    const r = Math.round(l.r * 0.45);
    ctx.fillRect(l.x - r, l.y - Math.round(r / 1.3), r * 2, Math.round(r * 2 / 1.3));
  }
}

const STARS = [[3, 2], [9, 5], [15, 1], [6, 9], [13, 11], [18, 7], [2, 13]];

// plain sky colour for a window, with sunrise and sunset bands near the bottom.
// day is the colour in the middle of the day
function paintSky(ctx, x, y, w, h, day = "#8e9c9a") {
  const dark = darkness();
  const sky = dark > 0.7 ? "#1e2030" : dark > 0.3 ? "#5a5a70" : dark > 0 ? "#8a7a80" : day;
  px(ctx, x, y, w, h, sky);
  const glow = sunGlow();
  if (glow.power <= 0) return;
  // the sky turns from the high colour at the top to the low colour by the ground
  const base = hexRgb(sky);
  const bands = Math.min(h, 6);
  for (let b = 0; b < bands; b++) {
    const k = b / (bands - 1 || 1);
    const c = mixRgb(base, sunSkyColor(glow, k), glow.power * 0.9);
    const top = Math.round(h * b / bands);
    px(ctx, x, y + top, w, Math.round(h * (b + 1) / bands) - top, rgbHex(c));
  }
  // the sun sitting low, on the left in the morning and the right in the evening
  const down = sunDown();
  if (down < 1 && weatherNow() !== "rain" && weatherNow() !== "snow") {
    const sx = glow.rising ? x + 2 : x + w - 5;
    const sy = y + Math.round(1 + (h - 3) * down);
    const tall = Math.min(3, y + h - sy);
    if (tall > 0) {
      px(ctx, sx, sy, 3, tall, "#f8d890");
      if (tall > 1) px(ctx, sx + 1, sy + 1, 1, 1, "#fff0c0");
    }
  }
}

// the sky you see through a window
function drawWindowSky(ctx, x, y, w, h) {
  const dark = darkness();
  paintSky(ctx, x, y, w, h);
  if (dark > 0.7) {
    for (const [sx, sy] of STARS) if (sx < w && sy < h) px(ctx, x + sx, y + sy, 1, 1, "#d8d0a8");
    px(ctx, x + w - 6, y + 2, 3, 3, "#d8c890");
    if (typeof drawWindowFireworks === "function") drawWindowFireworks(ctx, x, y, w, h);
  } else if (dark === 0 && sunGlow().power === 0) {
    px(ctx, x + 2, y + 2, 4, 2, "#b8c4bc");
  }
  // today's weather outside, see js/garden.js
  const weather = weatherNow();
  const t = performance.now() / 1000;
  if (weather === "rain" || weather === "snow") {
    const rain = weather === "rain";
    for (let i = 0; i < 7; i++) {
      const fx = Math.abs(i * 7 + (rain ? 0 : Math.round(Math.sin(t + i)))) % w;
      const fy = Math.floor((i * 5 + t * (rain ? 18 : 5)) % (h - 1));
      px(ctx, x + fx, y + fy, 1, rain ? 2 : 1, rain ? "#a8bccc" : "#f4f0ec");
    }
    // snow piles up on the window sill
    if (!rain) {
      px(ctx, x, y + h - 1, w, 1, "#e4e2de");
      px(ctx, x + 1, y + h - 2, Math.max(1, Math.floor(w / 3)), 1, "#e4e2de");
    }
  }
}

// fairy lights strung across the garden from the fence to the tree, and a lantern in the tree.
// They switch on by themselves when the evening comes
const FAIRY_COLORS = ["#e8c860", "#c98a7e", "#efe4d0", "#b0683a"];
const FAIRY_FROM = 0;
const FAIRY_TO = 94;
const FAIRY_Y = 22;
const TREE_LANTERN = { x: 114, y: 20 };

function fairySag(x) {
  const span = (FAIRY_TO - FAIRY_FROM) / 2;
  return Math.round(Math.sin(((x - FAIRY_FROM) % span) / span * Math.PI) * 5);
}

function fairyBulbs() {
  const bulbs = [];
  for (let x = FAIRY_FROM + 5; x < FAIRY_TO; x += 10) bulbs.push({ x, y: FAIRY_Y + fairySag(x) + 2 });
  return bulbs;
}

function gardenLightsOn() {
  return darkness() > 0.1;
}

function drawGardenLights(ctx) {
  const on = gardenLightsOn();
  const t = performance.now() / 1000;
  for (let x = FAIRY_FROM; x < FAIRY_TO; x++) px(ctx, x, FAIRY_Y + fairySag(x), 1, 1, "#4a3220");
  fairyBulbs().forEach((b, n) => {
    // they twinkle a little, one at a time
    const dim = on && Math.sin(t * 1.6 + n * 1.7) < -0.85;
    px(ctx, b.x, b.y - 1, 1, 1, "#3e2818");
    px(ctx, b.x - 1, b.y, 3, 2, !on ? "#5a4a3e" : dim ? "#8a6a48" : FAIRY_COLORS[n % FAIRY_COLORS.length]);
    if (on && !dim) px(ctx, b.x, b.y, 1, 1, "#fff4d0");
  });
  // the lantern hanging from the tree
  const l = TREE_LANTERN;
  px(ctx, l.x + 2, l.y - 2, 1, 2, "#2e2a28");
  px(ctx, l.x, l.y, 5, 1, "#2e2a28");
  px(ctx, l.x, l.y + 1, 5, 4, "#2e2a28");
  px(ctx, l.x + 1, l.y + 1, 3, 3, on ? "#e8c860" : "#6a5a3e");
  if (on) px(ctx, l.x + 2, l.y + 2, 1, 1, "#fff4d0");
  px(ctx, l.x + 1, l.y + 5, 3, 1, "#2e2a28");
}

// where the garden's own lights shine, for drawDarkness
function gardenLights() {
  if (!gardenLightsOn()) return [];
  const lights = fairyBulbs().map(b => ({ x: b.x, y: b.y + 1, r: 13 }));
  lights.push({ x: TREE_LANTERN.x + 2, y: TREE_LANTERN.y + 3, r: 22 });
  return lights;
}

// stars over the garden, drawn on top of the darkness so they shine
function drawGardenStars(ctx) {
  if (!isNight()) return;
  for (let i = 0; i < 14; i++) px(ctx, (i * 37 + 11) % 124 + 2, (i * 13) % 24 + 1, 1, 1, "#d8d0a8");
  px(ctx, 20, 4, 5, 5, "#d8c890");
  px(ctx, 19, 5, 1, 3, "#d8c890");
}

// ---------- drawing visitors ----------

// where visitors wait in the garden. Fliers sit higher up
const VISITOR_SPOTS = [
  { x: 16, y: 60 }, { x: 100, y: 62 }, { x: 40, y: 64 }, { x: 76, y: 60 },
  { x: 58, y: 66 }, { x: 116, y: 66 }, { x: 28, y: 56 }, { x: 88, y: 66 },
];
const FLIERS = ["sparrow", "moth", "owl", "fireflies", "keeper"];

function visitorSpot(id, index, t) {
  const spot = VISITOR_SPOTS[index % VISITOR_SPOTS.length];
  const v = VISITORS[id];
  const y = spot.y - v.rows.length - (FLIERS.includes(id) ? 10 + Math.round(Math.sin(t * 2 + index) * 1.5) : 0);
  return { x: spot.x - Math.floor(v.rows[0].length / 2), y, w: v.rows[0].length, h: v.rows.length };
}

function drawVisitor(ctx, id, x, y, hidden) {
  const v = VISITORS[id];
  if (!hidden) {
    drawGrid(ctx, v.rows, x, y, v.colors);
    return;
  }
  const shadow = {};
  for (const k of Object.keys(v.colors)) shadow[k] = "#2a201c";
  drawGrid(ctx, v.rows, x, y, shadow);
}
