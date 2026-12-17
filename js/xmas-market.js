// The Christmas market: a seasonal place on the Map, only there while the Christmas season is on
// (SEASONS in js/seasons.js). Three screens like the other town places: the market square,
// the toy stalls and lantern lane, full of townsfolk out shopping.
// The numbers in XMAS_ACTS are in sql/030_christmas_market.sql too, change both!
//
// Another season can get its own place the same way: a group of screens with season: "<id>"
// on the first one, a spot on the Map and the acts in a new sql file.

PLACES.xmas = {
  group: "xmas", name: "Frostberry market", tune: "xmas", outdoor: true, season: "christmas",
  hint: "Tap the chestnut stall for hot chestnuts, the punch stall for a warm drink or the big tree to light it up. Tap Hazel to chat. Walk right for the toy stalls and lantern lane.",
  travel: ["Walking to the Christmas market...", "Hearing the bells...", "Here we are!"],
  // where it glows at night
  lights: [{ x: 64, y: 22, r: 30 }, { x: 20, y: 36, r: 18 }, { x: 108, y: 36, r: 18 }],
};
TOWN_IDS.push("xmas");
PLACE_ORDER.xmas = ["xmas"];
ROOMS.xmas = { name: PLACES.xmas.name, hint: PLACES.xmas.hint };
ROOM_START.xmas = { x: 54, y: 48 };

const XMAS_SCREENS = {
  xmas: {
    things: {
      chestnuts: { box: { x: 4,  y: 16, w: 32, h: 32 }, act: "chestnuts" },
      tree:      { box: { x: 50, y: 0,  w: 28, h: 44 }, act: "treelights" },
      punch:     { box: { x: 92, y: 16, w: 32, h: 32 }, act: "punch" },
    },
  },
  xmas_toys: {
    name: "Toy stalls", start: { x: 60, y: 48 },
    hint: "Paint a bauble at the bauble stall, decorate a gingerbread pal or hang a wish on the wish tree. Tap Bramwell to chat.",
    lights: [{ x: 22, y: 34, r: 18 }, { x: 106, y: 34, r: 18 }, { x: 68, y: 20, r: 16 }],
    things: {
      baubles:   { box: { x: 4,  y: 16, w: 34, h: 32 }, act: "bauble" },
      wishtree:  { box: { x: 56, y: 4,  w: 26, h: 40 }, act: "wish" },
      ginger:    { box: { x: 90, y: 16, w: 34, h: 32 }, act: "gingerdeco" },
    },
  },
  xmas_lane: {
    name: "Lantern lane", start: { x: 60, y: 48 },
    hint: "Ride the carousel, sing along with the carolers or build a snowman. Tap the contest sign for the Snowman Contest. Tap Sprig to chat.",
    lights: [{ x: 22, y: 22, r: 22 }, { x: 64, y: 12, r: 12 }, { x: 100, y: 12, r: 12 }],
    things: {
      carousel: { box: { x: 2,  y: 8,  w: 40, h: 46 }, act: "carousel" },
      carols:   { box: { x: 46, y: 24, w: 34, h: 24 }, act: "carols" },
      snowman:  { box: { x: 100, y: 22, w: 20, h: 30 }, act: "snowman" },
      contest:  { box: { x: 119, y: 26, w: 9, h: 26 }, tap: () => askToPlay("snowman") },
    },
  },
};

// price below 0 means you get Sparkles. say pops up, pose puts your Pal in place (k is 0..1)
const XMAS_ACTS = {
  chestnuts:  { name: "Hot chestnuts", price: 3, hunger: 12, fun: 4, xp: 1, wait: 10, length: 3, warmth: 15,
                say: () => "A paper cone of hot chestnuts. Warm paws!", pose: a => pose(36, 48, true) },
  punch:      { name: "Apple punch",   price: 3, hunger: 6, fun: 6, energy: 4, xp: 1, wait: 10, length: 3, warmth: 20,
                say: () => "Warm apple punch with a cinnamon stick. Mmm, cosy.", pose: a => pose(74, 48, false) },
  treelights: { name: "Tree lights",   fun: 8, xp: 1, wait: 10, length: 3,
                say: n => n + " flicks the switch. The whole tree lights up! Everyone cheers.", pose: a => pose(54, 48, false) },
  bauble:     { name: "Bauble painting", price: 2, fun: 10, xp: 2, wait: 10, length: 3.5,
                say: n => n + " paints a bauble " + pick(["with snowflakes", "with tiny stars", "gold and red", "with your Pal's face on it"]) + ". So pretty!",
                pose: a => pose(36, 48, true) },
  gingerdeco: { name: "Gingerbread decorating", price: 3, hunger: 10, fun: 10, xp: 2, wait: 10, length: 3.5,
                say: () => "Icing buttons, a smile and a little scarf. Then... crunch!", pose: a => pose(72, 48, false) },
  wish:       { name: "Wish tree",     fun: 8, xp: 1, wait: 10, length: 3,
                say: n => n + " hangs a wish on the tree: " + pick(["snow for sledging", "cake for everyone", "a hug from a friend", "more Sparkles", "a happy new year"]) + ".",
                pose: a => pose(56, 48, false) },
  carousel:   { name: "Carousel",      price: 2, fun: 16, energy: -3, xp: 2, wait: 10, length: 5,
                say: () => "Round and round on a wooden reindeer. Wheee!", pose: carouselRide },
  carols:     { name: "Carols",        fun: 12, energy: -2, xp: 2, wait: 10, length: 4,
                say: n => n + " sings along with the carolers. La la laaa!", pose: a => pose(70, 48, Math.floor(a.t * 2) % 2 === 0) },
  snowman:    { name: "Snowman",       fun: 12, energy: -4, clean: -4, xp: 2, wait: 10, length: 4, warmth: -10,
                say: () => "A carrot nose, two pebble eyes... the snowman is ready!", pose: a => pose(80, 48, Math.floor(a.t * 3) % 2 === 0) },
};

// your Pal sits still on the front reindeer, both go gently up and down while the carousel turns behind
function carouselBob(t) {
  return Math.round(Math.sin(t * 2.5) * 2);
}

function carouselRide(a, k) {
  pose(12, 22 + carouselBob(a.t), false);
}

for (const [kind, rule] of Object.entries(XMAS_ACTS)) {
  const { length, say, pose: where, warmth, ...numbers } = rule;
  OUTSIDE[kind] = numbers;
  ACT_LENGTH[kind] = length;
  TOWN_POSES[kind] = where;
  SCREEN_ACTS[kind] = rule;
  if (warmth) WARMTH.outside[kind] = warmth;
}

TOWN_SCREENS.xmas = { group: "xmas", ...XMAS_SCREENS.xmas };
for (const id of ["xmas_toys", "xmas_lane"]) {
  const s = XMAS_SCREENS[id];
  TOWN_SCREENS[id] = { group: "xmas", ...s };
  PLACES[id] = { group: "xmas", name: s.name, hint: s.hint, tune: "xmas", outdoor: true, lights: s.lights };
  PLACE_ORDER.xmas.push(id);
  ROOMS[id] = { name: s.name, hint: s.hint };
  ROOM_START[id] = s.start;
}

// ---------- the townsfolk you can talk to ----------

Object.assign(FOLK, {
  hedgehog: {
    name: "Hazel", job: "who roasts the chestnuts", room: "xmas",
    box: { x: 38, y: 34, w: 12, h: 16 }, face: { x: 33, y: 28 },
    hello: [
      "Hot chestnuts, hot chestnuts! Oh, hello there. I'm Hazel. Mind my prickles, they're festive.",
      "You're back! I saved you the toastiest spot by the fire.",
      "My favourite customer! Come here, warm your paws. Careful, prickly hug.",
    ],
    topics: [
      { ask: "How do you roast chestnuts?", lines: [
        { v: "Cut a little cross on top, shake them in the pan, and wait for the POP." },
        { p: "They pop?" },
        { v: "Like tiny fireworks. That's how you know they're ready. And that's how I lost my eyebrows in 2019." },
      ] },
      { ask: "Is it cold out here?", lines: [
        { v: "Freezing! But I've got three scarves, two pairs of mittens and a fire." },
        { choose: [
          { p: "Three scarves?", v: "One for my neck, one for my nose and one just in case a friend gets cold." },
          { p: "Can I warm up here?", v: "Always. That's what the fire is for. Well, that and chestnuts." },
        ] },
      ] },
      { ask: "What's the best thing at the market?", lines: [
        { v: "Hmm, besides my chestnuts?" },
        { choose: [
          { p: "The big tree!", v: "When the lights come on, the whole square goes 'oooh'. Every single night." },
          { p: "The carousel!", v: "Sprig's carousel! I rode it once. Got so dizzy I rolled into a ball." },
          { p: "Your chestnuts, Hazel!", v: "Oh, stop it. Here, have an extra one. Shh." },
        ] },
      ] },
      { ask: "Where do you go after Christmas?", min: 3, lines: [
        { v: "When the market packs up, I curl up somewhere warm and sleep until spring." },
        { p: "The whole winter?" },
        { v: "Most of it. Hedgehogs need their naps. I dream about chestnuts, mostly." },
      ] },
      { ask: "Do you have a Christmas wish?", min: 6, lines: [
        { v: "I wish everyone in town had someone to share a warm drink with." },
        { p: "You have me!" },
        { v: "...Oh. Well. Now my wish came true early. Don't tell, my prickles go soft when I'm happy." },
      ] },
      { ask: "Tell me a market secret", min: 10, lines: [
        { v: "Every year, on the last night, Bramwell hides one golden bauble on the big tree." },
        { p: "What happens if you find it?" },
        { v: "Nobody knows! Nobody's ever found it. Maybe you'll be the first." },
      ] },
    ],
    gift: "For my best chestnut friend. I found these Sparkles in the bottom of the pan!",
    bye: "Off you go! Stay warm, and come back when your paws are cold.",
  },

  badger: {
    name: "Bramwell", job: "the toymaker", room: "xmas_toys",
    box: { x: 42, y: 30, w: 14, h: 20 }, face: { x: 37, y: 26 },
    hello: [
      "Ah, a visitor! Bramwell, toymaker, at your service. Mind the sawdust.",
      "Back again! I've just finished a wooden owl. It almost hoots.",
      "My dear friend! Come, come, I made you something. Well, I'm still making it. Soon!",
    ],
    topics: [
      { ask: "What toys do you make?", lines: [
        { v: "Wooden trains, spinning tops, dolls with button eyes, a duck that waddles when you pull it." },
        { p: "All by paw?" },
        { v: "All by paw. And a little help from my glasses. They see the tiny bits." },
      ] },
      { ask: "Can I paint a bauble?", lines: [
        { v: "Of course! Just tap the bauble stall. Pick any colours you like." },
        { choose: [
          { p: "Even purple and orange?", v: "Especially purple and orange. The tree needs a brave bauble." },
          { p: "What if I make a mistake?", v: "Then it's a one of a kind bauble. That's even better." },
        ] },
      ] },
      { ask: "Who makes the most wishes?", lines: [
        { v: "The little ones, of course. But the grown ups sneak over when they think nobody sees." },
        { p: "What do grown ups wish for?" },
        { v: "Sleep, mostly. And socks. They always wish for socks." },
      ] },
      { ask: "What was your first toy?", min: 3, lines: [
        { v: "A wonky wooden badger. One leg was shorter, so it always leaned left." },
        { p: "Do you still have it?" },
        { v: "It's on my shelf at home. Still leaning. We're both a bit wonky now." },
      ] },
      { ask: "Why do you love Christmas?", min: 6, lines: [
        { v: "Because a toy I made in summer gets opened by someone who smiles. Then all the sawdust was worth it." },
        { p: "{happy}" },
        { v: "Like that smile, right there. That's the one." },
      ] },
      { ask: "Is the golden bauble real?", min: 10, lines: [
        { v: "Ah. Hazel told you, did she?" },
        { choose: [
          { p: "Please tell me!", v: "Look high, look low, and look where the lights blink slowest. That's all I'll say." },
          { p: "I'll keep it secret!", v: "Good. A bit of mystery keeps Christmas sparkly." },
        ] },
      ] },
    ],
    gift: "Here, a little something from the workshop. Sparkles, freshly polished!",
    bye: "Merry making! Come back and tell me what you painted.",
  },

  reindeer: {
    name: "Sprig", job: "who runs the carousel", room: "xmas_lane",
    box: { x: 84, y: 26, w: 14, h: 24 }, face: { x: 82, y: 21 },
    hello: [
      "Jingle jingle! Hi! I'm Sprig. I run the carousel. Want a spin?",
      "You're here! The carousel's been going round all day waiting for you.",
      "My bestest friend! I polished the shiniest horse just for you. Okay, it's a reindeer. Like me!",
    ],
    topics: [
      { ask: "Why does the carousel have reindeer?", lines: [
        { v: "Horses are fine. But reindeer are FESTIVE." },
        { p: "Did you carve them?" },
        { v: "Bramwell did. He used me as a model. That one with the big nose? Not me. Totally not me." },
      ] },
      { ask: "Can reindeer fly?", lines: [
        { v: "Hmm. Can YOU keep a secret?" },
        { choose: [
          { p: "Yes!", v: "...I can jump REALLY high. Like, almost-flying high. That's the secret." },
          { p: "Nope!", v: "Ha! Then no secret for you. Maybe next time." },
        ] },
      ] },
      { ask: "What songs do the carolers sing?", lines: [
        { v: "Old songs about snow and bells and friends coming home." },
        { p: "Do you sing too?" },
        { v: "I hum. My bell goes jingle on every beat, so I'm basically the drummer." },
      ] },
      { ask: "Where do you live?", min: 3, lines: [
        { v: "Up north, where the snow is so deep you can only see my antlers." },
        { p: "Do you miss home?" },
        { v: "A little. But here I have the carousel, and the lights, and you. That's a lot of good things." },
      ] },
      { ask: "Do you ever get dizzy?", min: 6, lines: [
        { v: "Every single day." },
        { p: "Then why do you do it?" },
        { v: "Because everybody laughs when they get off. Dizzy and laughing. Best sound in the world." },
      ] },
      { ask: "What's your Christmas wish?", min: 10, lines: [
        { v: "To pull a real sleigh, once. Through the snow, under the stars." },
        { p: "I bet you'll do it one day." },
        { v: "You think so? Then I'll practise. Jingle jingle! Sleigh champion Sprig!" },
      ] },
    ],
    gift: "A present! I found these Sparkles under the carousel. They're yours.",
    bye: "Jingle jingle, bye! Come for another spin soon!",
  },
});

// ---------- only while the season is on ----------

function xmasOpen() {
  return seasonOpen(PLACES.xmas.season);
}

if (xmasOpen()) MAP_SPOTS.xmas = { x: 50, y: 78, w: 28, h: 16 };

for (const button of document.querySelectorAll("[data-season-place]")) {
  button.classList.toggle("hidden", !xmasOpen());
}

// ---------- the townsfolk out shopping ----------

const SHOPPER_LOOKS = [
  { fur: "#e8e0d0", coat: "#9a3a30", scarf: "#4e6a44", ears: "bunny" },
  { fur: "#8a6040", coat: "#4e6a7a", scarf: "#e8c860", ears: "round", hat: "#9a3a30" },
  { fur: "#c8783a", coat: "#5e4a6a", scarf: "#ece4d8", ears: "pointy" },
  { fur: "#a8a094", coat: "#6e7e44", scarf: "#c0504a", ears: "mouse" },
  { fur: "#d8b890", coat: "#7a3622", scarf: "#c8c0b4", ears: "pointy", hat: "#4e6a44" },
  { fur: "#5e5450", coat: "#c9a85a", scarf: "#9a3a30", ears: "round" },
  { fur: "#ece4d8", coat: "#3e5a6a", scarf: "#c98a7e", ears: "mouse", hat: "#ece4d8" },
];

// a little animal in a winter coat, 8 wide, feet at y + 13
function drawShopper(ctx, x, y, look, step, left, mouth = false) {
  x = Math.round(x);
  const dark = "#2a1e18";
  px(ctx, x + 2, y + 11, 1, 2 - (step ? 1 : 0), dark);
  px(ctx, x + 5, y + 11, 1, 1 + (step ? 1 : 0), dark);
  px(ctx, x + 1, y + 6, 6, 5, look.coat);
  px(ctx, x + 1, y + 6, 6, 1, look.scarf);
  px(ctx, left ? x + 5 : x + 1, y + 7, 2, 2, look.scarf);
  px(ctx, x + 1, y + 2, 6, 4, look.fur);
  if (look.ears === "bunny") {
    px(ctx, x + 2, y - 2, 1, 4, look.fur);
    px(ctx, x + 5, y - 2, 1, 4, look.fur);
  } else if (look.ears === "pointy") {
    px(ctx, x + 1, y + 1, 1, 1, look.fur);
    px(ctx, x + 6, y + 1, 1, 1, look.fur);
  } else if (look.ears === "mouse") {
    px(ctx, x, y + 1, 2, 2, look.fur);
    px(ctx, x + 6, y + 1, 2, 2, look.fur);
  } else {
    px(ctx, x + 1, y + 1, 2, 1, look.fur);
    px(ctx, x + 5, y + 1, 2, 1, look.fur);
  }
  if (look.hat) {
    px(ctx, x + 1, y + 1, 6, 2, look.hat);
    px(ctx, x + 3, y, 2, 1, "#ece4d8");
  }
  px(ctx, left ? x + 2 : x + 5, y + 3, 1, 1, dark);
  if (mouth) px(ctx, left ? x + 2 : x + 4, y + 5, 2, 1, dark);
}

// walks between a and b and back, the same on every computer, no need to remember where
function drawWalker(ctx, t, a, b, y, speed, look, offset) {
  const span = b - a;
  const p = ((t * speed + offset) % (span * 2) + span * 2) % (span * 2);
  const left = p > span;
  const x = a + (left ? span * 2 - p : p);
  drawShopper(ctx, x, y, look, Math.floor(t * 4 + offset) % 2, left);
}

// ---------- drawing ----------

const XMAS_BULBS = ["#e8c860", "#c0504a", "#7a9ab0", "#8ab060"];

function xmasSky(ctx) {
  px(ctx, 0, 0, 128, 44, "#2e2a3e");
  px(ctx, 0, 26, 128, 18, "#3a3450");
  for (const [x, y] of [[8, 4], [22, 12], [40, 3], [88, 6], [104, 14], [120, 4], [30, 20], [96, 22]]) px(ctx, x, y, 1, 1, "#d8d4e0");
}

function xmasGround(ctx) {
  px(ctx, 0, 44, 128, 28, "#d4d8dc");
  px(ctx, 0, 44, 128, 1, "#b8bcc4");
  for (let y = 48; y < 72; y += 5)
    for (let x = (y % 10) * 2; x < 128; x += 14) px(ctx, x, y, 6, 1, "#c4c8d0");
}

// little houses behind the stalls, with warm windows
function xmasHouses(ctx, xs) {
  for (const [x, color] of xs) {
    px(ctx, x, 18, 22, 26, color);
    for (let i = 0; i < 6; i++) px(ctx, x - 1 + i, 17 - i, 24 - i * 2, 1, "#4a3220");
    px(ctx, x + 4, 12, 14, 2, "#ece4d8");
    px(ctx, x + 4, 22, 5, 5, "#e8c860");
    px(ctx, x + 13, 22, 5, 5, "#e8c860");
    px(ctx, x + 6, 22, 1, 5, "#8a6040");
    px(ctx, x + 15, 22, 1, 5, "#8a6040");
  }
}

// a string of lights sagging across the top, blinking slowly
function xmasGarland(ctx, t, y0, sag) {
  for (let x = 0; x < 128; x++) {
    const y = y0 + Math.round(sag * Math.sin(Math.PI * (x % 43) / 43));
    px(ctx, x, y, 1, 1, "#1e1a18");
    if (x % 6 === 3) {
      const on = (Math.floor(t * 1.5) + x / 6) % 4 !== 0;
      px(ctx, x, y + 1, 1, 2, on ? XMAS_BULBS[(x / 6 | 0) % 4] : "#4a4450");
    }
  }
}

// a wooden market hut with a striped awning and snow on the roof
function xmasStall(ctx, x, w, a, b) {
  px(ctx, x, 22, w, 26, "#6e4a30");
  for (let i = 4; i < w; i += 5) px(ctx, x + i, 22, 1, 26, "#5a3a24");
  px(ctx, x + 3, 26, w - 6, 12, "#2e2018");
  for (let i = 0; i < 6; i++) px(ctx, x - 2 + i, 21 - i, w + 4 - i * 2, 1, "#4a3220");
  px(ctx, x + 3, 15, w - 6, 2, "#ece4d8");
  px(ctx, x - 2, 20, w + 4, 1, "#ece4d8");
  for (let i = 0; i < w; i += 4) {
    px(ctx, x + i, 22, 2, 4, a);
    px(ctx, x + i + 2, 22, 2, 4, b);
    px(ctx, x + i, 26, 2, 1, a);
  }
  px(ctx, x + 1, 38, w - 2, 3, "#8a6040");
  px(ctx, x + 1, 41, w - 2, 1, "#4a3220");
}

function xmasTree(ctx, t, cx, top, bottom, lit) {
  const h = bottom - top;
  for (let r = 0; r < h; r++) {
    const width = 3 + Math.floor(r / 12) * 4 + Math.floor((r % 12) * 1.2);
    px(ctx, cx - Math.floor(width / 2), top + r, width, 1, r % 3 === 0 ? "#2e4a2e" : "#3e5a3a");
  }
  px(ctx, cx - 3, bottom, 6, 4, "#4a3220");
  const star = Math.floor(t * 2) % 2 ? "#e8c860" : "#f4e2b8";
  px(ctx, cx - 1, top - 3, 3, 3, star);
  px(ctx, cx - 2, top - 2, 5, 1, star);
  const baubles = [[-2, 8], [3, 12], [-5, 17], [4, 20], [-1, 24], [-8, 29], [6, 30], [1, 34], [-10, 38], [9, 37], [-4, 40]];
  baubles.forEach(([dx, dy], i) => {
    if (dy >= h) return;
    const on = lit || (Math.floor(t * 1.2) + i) % 3 !== 0;
    px(ctx, cx + dx, top + dy, 2, 2, on ? XMAS_BULBS[i % 4] : "#4a4450");
  });
}

function drawXmasSquare(ctx) {
  const t = now();
  markXmasVisited();
  xmasSky(ctx);
  xmasHouses(ctx, [[2, "#7a5a48"], [30, "#6e5a6a"], [84, "#6a5a48"], [106, "#7a4a3a"]]);
  xmasGround(ctx);
  xmasGarland(ctx, t, 2, 4);
  // shoppers walking about behind the tree and stalls
  drawWalker(ctx, t, 30, 90, 32, 7, SHOPPER_LOOKS[0], 0);
  drawWalker(ctx, t, 20, 100, 34, 5, SHOPPER_LOOKS[1], 40);
  drawWalker(ctx, t, 36, 96, 31, 6, SHOPPER_LOOKS[3], 75);
  const lit = outsideAct && outsideAct.kind === "treelights";
  xmasTree(ctx, t, 64, 6, 44, lit);
  // chestnut stall: a pan over a fire
  xmasStall(ctx, 4, 32, "#9a3a30", "#ece4d8");
  px(ctx, 10, 34, 18, 4, "#3e3a36");
  for (let i = 0; i < 6; i++) px(ctx, 11 + i * 3, 33, 2, 2, "#7a4a2a");
  px(ctx, 12, 30 + Math.floor(t * 2) % 2, 1, 2, "rgba(236,228,216,0.6)");
  px(ctx, 22, 29 + Math.floor(t * 2 + 1) % 2, 1, 2, "rgba(236,228,216,0.6)");
  // punch stall: a big pot and mugs
  xmasStall(ctx, 92, 32, "#4e6a44", "#ece4d8");
  px(ctx, 98, 31, 12, 7, "#3e3a36");
  px(ctx, 99, 31, 10, 1, "#8a3a30");
  for (const mx of [112, 116]) {
    px(ctx, mx, 34, 3, 4, "#ece4d8");
    px(ctx, mx + 3, 35, 1, 2, "#ece4d8");
  }
  px(ctx, 102, 28 + Math.floor(t * 2) % 2, 1, 2, "rgba(236,228,216,0.6)");
  // townsfolk in front: one at each stall and one by the tree
  drawShopper(ctx, 26, 38, SHOPPER_LOOKS[2], 0, true);
  drawShopper(ctx, 92, 38, SHOPPER_LOOKS[4], 0, false);
  drawShopper(ctx, 80, 36, SHOPPER_LOOKS[6], 0, true, Math.floor(t) % 3 === 0);
  drawHedgehog(ctx, 38, 34);
}

function drawXmasToys(ctx) {
  const t = now();
  xmasSky(ctx);
  xmasHouses(ctx, [[0, "#6a5a48"], [44, "#7a5a48"], [96, "#6e5a6a"]]);
  xmasGround(ctx);
  xmasGarland(ctx, t, 3, 3);
  drawWalker(ctx, t, 34, 94, 32, 6, SHOPPER_LOOKS[5], 10);
  drawWalker(ctx, t, 24, 104, 34, 4, SHOPPER_LOOKS[0], 60);
  // wish tree: a bare little tree with paper wishes and ribbons
  px(ctx, 67, 18, 3, 26, "#5a3a24");
  for (const [bx, by, w] of [[58, 14, 10], [69, 12, 10], [62, 22, 6], [70, 24, 9], [60, 30, 8]]) px(ctx, bx, by, w, 1, "#5a3a24");
  for (const [wx, wy, c] of [[59, 15, "#ece4d8"], [64, 16, "#e8c860"], [72, 13, "#ece4d8"], [76, 14, "#c98a7e"], [63, 23, "#ece4d8"], [74, 25, "#e8c860"], [61, 31, "#c98a7e"], [66, 31, "#ece4d8"]]) {
    px(ctx, wx, wy, 1, 1, "#9a3a30");
    px(ctx, wx, wy + 1 + Math.round(Math.sin(t * 2 + wx) * 0.6), 2, 3, c);
  }
  // bauble stall: rows of baubles hanging and a paint pot
  xmasStall(ctx, 4, 34, "#5e4a6a", "#ece4d8");
  for (let i = 0; i < 7; i++) {
    const bx = 8 + i * 4;
    px(ctx, bx + 1, 27, 1, 2 + (i % 2) * 2, "#c9a85a");
    px(ctx, bx, 29 + (i % 2) * 2, 3, 3, XMAS_BULBS[i % 4]);
  }
  px(ctx, 12, 35, 4, 3, "#9a3a30");
  px(ctx, 18, 35, 4, 3, "#4e6a7a");
  px(ctx, 24, 35, 4, 3, "#e8c860");
  // gingerbread stall: a tray of gingerbread pals
  xmasStall(ctx, 90, 34, "#9a3a30", "#e8c860");
  for (let i = 0; i < 5; i++) drawIcon(ctx, "gingerbread", 94 + i * 6, 32);
  px(ctx, 94, 37, 28, 1, "#c8c0b4");
  // townsfolk at the stalls
  drawShopper(ctx, 32, 37, SHOPPER_LOOKS[3], 0, true);
  drawShopper(ctx, 86, 37, SHOPPER_LOOKS[1], 0, false);
  drawShopper(ctx, 76, 38, SHOPPER_LOOKS[6], 0, true);
  drawBadger(ctx, 42, 30);
}

function drawXmasLane(ctx) {
  const t = now();
  xmasSky(ctx);
  xmasHouses(ctx, [[44, "#7a4a3a"], [70, "#6a5a48"], [100, "#7a5a48"]]);
  xmasGround(ctx);
  // lantern posts
  for (const lx of [64, 100]) {
    px(ctx, lx, 12, 1, 32, "#2a2420");
    px(ctx, lx - 2, 8, 5, 5, "#2a2420");
    px(ctx, lx - 1, 9, 3, 3, Math.floor(t * 3 + lx) % 7 ? "#e8c860" : "#f4e2b8");
  }
  drawWalker(ctx, t, 44, 120, 33, 5, SHOPPER_LOOKS[2], 20);
  // carousel: striped roof, poles and wooden reindeer going up and down
  const riding = outsideAct && outsideAct.kind === "carousel";
  for (let i = 0; i < 8; i++) px(ctx, 6 + i, 14 - i, 32 - i * 2, 1, i % 2 ? "#9a3a30" : "#ece4d8");
  px(ctx, 4, 14, 36, 3, "#c9a85a");
  for (let i = 0; i < 36; i += 6) px(ctx, 6 + i, 17, 2, 1, XMAS_BULBS[(i / 6 + Math.floor(t * 2)) % 4]);
  px(ctx, 21, 4, 2, 2, "#e8c860");
  px(ctx, 4, 46, 36, 4, "#8a6040");
  px(ctx, 4, 46, 36, 1, "#c9a85a");
  const spin = t * 0.8;
  for (let i = 0; i < 3; i++) {
    const a = spin + i * 2.1;
    const hx = Math.round(20 + Math.sin(a) * 13);
    if (Math.cos(a) < -0.2) continue;
    const hy = 30 + Math.round(Math.sin(t * 3 + i) * 2);
    px(ctx, hx + 2, 17, 1, 29, "#c9a85a");
    // while your Pal rides, only the poles turn so nothing crosses its reindeer
    if (riding) continue;
    px(ctx, hx - 1, hy, 8, 4, "#a8703a");
    px(ctx, hx + 5, hy - 3, 3, 4, "#a8703a");
    px(ctx, hx + 6, hy - 5, 1, 2, "#5a3a24");
    px(ctx, hx, hy + 4, 1, 3, "#a8703a");
    px(ctx, hx + 5, hy + 4, 1, 3, "#a8703a");
    px(ctx, hx + 1, hy - 1, 3, 1, "#9a3a30");
  }
  // the big reindeer your Pal rides, in front of the others
  if (riding) {
    const b = carouselBob(outsideAct.t);
    px(ctx, 22, 17, 1, 29, "#c9a85a");
    px(ctx, 13, 38 + b, 20, 5, "#a8703a");
    px(ctx, 13, 42 + b, 20, 1, "#8a5a2a");
    for (const lx of [14, 18, 27, 31]) px(ctx, lx, 43 + b, 2, 3, "#a8703a");
    px(ctx, 31, 31 + b, 5, 8, "#a8703a");
    px(ctx, 35, 33 + b, 2, 2, "#8a5a2a");
    px(ctx, 33, 32 + b, 1, 1, "#2a1e18");
    px(ctx, 32, 27 + b, 1, 4, "#5a3a24");
    px(ctx, 31, 27 + b, 3, 1, "#5a3a24");
    px(ctx, 30, 38 + b, 6, 1, "#9a3a30");
    px(ctx, 12, 37 + b, 2, 3, "#ece4d8");
  }
  // carolers with a lantern and songbooks, mouths open on the beat
  const sing = Math.floor(t * 2.5) % 2 === 0;
  drawShopper(ctx, 50, 36, SHOPPER_LOOKS[0], 0, false, sing);
  drawShopper(ctx, 60, 35, SHOPPER_LOOKS[5], 0, false, !sing);
  drawShopper(ctx, 70, 36, SHOPPER_LOOKS[4], 0, true, sing);
  for (const cx of [54, 64]) px(ctx, cx + 2, 43, 3, 2, "#ece4d8");
  px(ctx, 72, 40, 1, 3, "#2a2420");
  px(ctx, 71, 43, 3, 3, "#e8c860");
  if (sing) px(ctx, 58 + Math.floor(t) % 3 * 6, 28, 2, 3, "#ece4d8");
  // a snowman with a scarf
  px(ctx, 103, 38, 16, 12, "#f0f0f0");
  px(ctx, 105, 29, 12, 10, "#f4f4f4");
  px(ctx, 107, 22, 8, 8, "#f8f8f8");
  px(ctx, 109, 25, 1, 1, "#2a1e18");
  px(ctx, 112, 25, 1, 1, "#2a1e18");
  px(ctx, 110, 27, 3, 1, "#d8783a");
  px(ctx, 106, 30, 10, 2, "#9a3a30");
  px(ctx, 114, 32, 2, 4, "#9a3a30");
  px(ctx, 107, 19, 8, 3, "#2a2420");
  px(ctx, 106, 21, 10, 1, "#2a2420");
  for (const by of [33, 36, 41, 44]) px(ctx, 110, by, 1, 1, "#2a1e18");
  // the Snowman Contest sign with a blue ribbon, tap it to play
  px(ctx, 123, 34, 1, 16, "#5a3a24");
  px(ctx, 120, 28, 8, 8, "#8a6040");
  px(ctx, 121, 29, 6, 6, "#c9a85a");
  px(ctx, 122, 30, 4, 3, "#4e6a7a");
  px(ctx, 123, 31, 2, 1, "#e8c860");
  px(ctx, 122, 33, 1, 2, "#4e6a7a");
  px(ctx, 125, 33, 1, 2, "#4e6a7a");
  drawReindeer(ctx, 84, 26);
}

// ---------- the three to talk to ----------

function drawHedgehog(ctx, x, y) {
  const bob = Math.floor(now() * 1.6) % 2;
  for (let i = 0; i < 6; i++) px(ctx, x + 1 + i * 2, y + 1 + bob - (i % 2), 1, 2, "#4a3220");
  px(ctx, x, y + 3 + bob, 12, 8, "#6e4a30");
  px(ctx, x + 6, y + 5 + bob, 6, 5, "#d8b890");
  px(ctx, x + 9, y + 6 + bob, 1, 1, "#1e1a18");
  px(ctx, x + 11, y + 8 + bob, 2, 1, "#2a1e18");
  px(ctx, x + 2, y + 10, 9, 2, "#9a3a30");
  px(ctx, x + 2, y + 12, 9, 3, "#ece4d8");
  px(ctx, x + 3, y + 15, 2, 1, "#3e2a1a");
  px(ctx, x + 8, y + 15, 2, 1, "#3e2a1a");
}

function drawBadger(ctx, x, y) {
  const bob = Math.floor(now() * 1.3) % 2;
  px(ctx, x + 1, y + 8, 12, 12, "#6e6a64");
  px(ctx, x + 3, y + 10, 8, 9, "#a8703a");
  px(ctx, x + 2, y + 1 + bob, 10, 8, "#ece4d8");
  px(ctx, x + 2, y + 1 + bob, 2, 8, "#2a2420");
  px(ctx, x + 10, y + 1 + bob, 2, 8, "#2a2420");
  px(ctx, x + 6, y + bob, 2, 9, "#2a2420");
  px(ctx, x + 3, y + 4 + bob, 3, 2, "#c9a85a");
  px(ctx, x + 8, y + 4 + bob, 3, 2, "#c9a85a");
  px(ctx, x + 6, y + 4 + bob, 2, 1, "#c9a85a");
  px(ctx, x + 6, y + 7 + bob, 2, 1, "#1e1a18");
  px(ctx, x + 2, y + 20, 3, 1, "#2a2420");
  px(ctx, x + 9, y + 20, 3, 1, "#2a2420");
}

function drawReindeer(ctx, x, y) {
  const bob = Math.round(Math.sin(now() * 2));
  const fur = "#8a6040";
  for (const lx of [2, 5, 9, 12]) px(ctx, x + lx, y + 16, 1, 8, "#5a3a24");
  px(ctx, x + 1, y + 10, 13, 7, fur);
  px(ctx, x + 3, y + 14, 9, 2, "#c8a880");
  px(ctx, x + 10, y + 3 + bob, 5, 8, fur);
  px(ctx, x + 13, y + 7 + bob, 2, 2, "#5a3a24");
  px(ctx, x + 12, y + 5 + bob, 1, 1, "#1e1a18");
  px(ctx, x + 9, y + 2 + bob, 1, 2, fur);
  px(ctx, x + 10, y - 2 + bob, 1, 5, "#c8b090");
  px(ctx, x + 8, y - 3 + bob, 3, 1, "#c8b090");
  px(ctx, x + 13, y - 2 + bob, 1, 5, "#c8b090");
  px(ctx, x + 13, y - 3 + bob, 3, 1, "#c8b090");
  px(ctx, x + 9, y + 10 + bob, 6, 1, "#9a3a30");
  px(ctx, x + 11, y + 11 + bob, 2, 2, "#e8c860");
  px(ctx, x, y + 10, 1, 3, "#ece4d8");
}

// ---------- in front of your Pal ----------

function drawXmasFront(ctx) {
  const a = outsideAct;
  const t = now();
  if (a && a.kind === "treelights" && Math.random() < 0.5) bit(50 + Math.random() * 28, 4 + Math.random() * 38, pick(XMAS_BULBS), 0, -4, 0.6);
  if (a && a.kind === "carols" && every(a, 0.6)) pal.floaters.push({ icon: "note", x: pal.x + 12, y: pal.y - 4, life: 1.2 });
  if (a && a.kind === "wish" && every(a, 0.9)) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  if (a && (a.kind === "bauble" || a.kind === "gingerdeco") && Math.random() < 0.3) bit(pal.x + 6 + Math.random() * 10, pal.y + 6, pick(XMAS_BULBS), (Math.random() - 0.5) * 10, -8, 0.6, 20);
  if (a && a.kind === "snowman" && Math.random() < 0.4) bit(pal.x + 8 + Math.random() * 10, pal.y + 14, "#f4f4f4", (Math.random() - 0.5) * 30, -20, 0.5, 60);
  // a shopper strolls past in front now and then
  const p = (t * 9) % 260;
  if (p < 150) drawShopper(ctx, p - 12, 56, SHOPPER_LOOKS[(Math.floor(t * 9 / 260)) % SHOPPER_LOOKS.length], Math.floor(t * 4) % 2, false);
  drawScreenBits(ctx);
}

Object.assign(PLACE_DRAW, {
  xmas: [drawXmasSquare, drawXmasFront],
  xmas_toys: [drawXmasToys, drawXmasFront],
  xmas_lane: [drawXmasLane, drawXmasFront],
});

// ---------- on the Map, in the little town square between the spa and the arcade ----------

drawPremiumMap = (base => ctx => {
  base(ctx);
  const s = MAP_SPOTS.xmas;
  if (!s || !xmasOpen()) return;
  const t = now();
  // a warm red square with a gold edge, so it looks special next to the other places
  px(ctx, s.x, s.y + 1, s.w, s.h - 1, "#e8c860");
  px(ctx, s.x + 1, s.y + 2, s.w - 2, s.h - 3, "#7a2a22");
  for (let i = 0; i < s.w - 4; i += 4) px(ctx, s.x + 2 + i, s.y + 15, 2, 1, "#5e1e18");
  for (const [hx, c] of [[1, "#9a3a30"], [18, "#4e6a44"]]) {
    px(ctx, s.x + hx, s.y + 8, 9, 7, "#6e4a30");
    for (let i = 0; i < 9; i += 2) px(ctx, s.x + hx + i, s.y + 6, 1, 2, i % 4 ? c : "#ece4d8");
    px(ctx, s.x + hx + 3, s.y + 10, 3, 3, "#e8c860");
  }
  px(ctx, s.x + 13, s.y, 2, 2, "#e8c860");
  for (let r = 0; r < 12; r++) px(ctx, s.x + 14 - Math.floor((r + 1) / 2), s.y + 2 + r, 1 + 2 * Math.floor((r + 1) / 2), 1, "#3e5a3a");
  for (let i = 0; i < 5; i++) px(ctx, s.x + 11 + (i * 3) % 6, s.y + 5 + i * 2, 1, 1, XMAS_BULBS[(i + Math.floor(t * 2)) % 4]);
  // a string of lights all around the square, so it stands out from the other buildings
  for (let i = 0; i < (s.w + s.h) * 2; i += 3) {
    const [lx, ly] = i < s.w ? [s.x + i, s.y + 1] : i < s.w + s.h ? [s.x + s.w - 1, s.y + 1 + i - s.w]
      : i < s.w * 2 + s.h ? [s.x + s.w * 2 + s.h - i, s.y + s.h] : [s.x, s.y + (s.w + s.h) * 2 - i];
    if ((i / 3 + Math.floor(t * 3)) % 3) px(ctx, lx, ly, 1, 1, XMAS_BULBS[(i / 3) % 4]);
  }
  // a twinkle here and there
  for (let i = 0; i < 3; i++) {
    const tw = (t * 1.3 + i * 0.37) % 1;
    if (tw > 0.5) continue;
    const sx = s.x + 3 + ((i * 11 + Math.floor(t * 1.3)) * 7) % (s.w - 6);
    const sy = s.y + 3 + ((i * 5 + Math.floor(t * 1.3)) * 3) % (s.h - 6);
    px(ctx, sx, sy - 1, 1, 3, "#f4e2b8");
    px(ctx, sx - 1, sy, 3, 1, "#f4e2b8");
  }
  if (!xmasVisited()) drawMapAlert(ctx, s.x + s.w - 3, s.y - 9 + Math.round(Math.abs(Math.sin(t * 4)) * -2));
})(drawPremiumMap);

// a little red bubble with ! that says "go here", until you've been to the market this season
function drawMapAlert(ctx, x, y) {
  px(ctx, x + 1, y, 5, 9, "#c0302a");
  px(ctx, x, y + 1, 7, 7, "#c0302a");
  px(ctx, x + 2, y + 9, 2, 1, "#c0302a");
  px(ctx, x + 2, y + 10, 1, 1, "#c0302a");
  px(ctx, x + 3, y + 2, 1, 3, "#ffffff");
  px(ctx, x + 3, y + 6, 1, 1, "#ffffff");
}

function xmasVisitKey() {
  return "pocket-pals-xmas-visited-" + new Date(seasonEndsAt(PLACES.xmas.season)).getUTCFullYear();
}

let xmasSeen = null;
function xmasVisited() {
  if (xmasSeen === null) xmasSeen = localStorage.getItem(xmasVisitKey()) === "1";
  return xmasSeen;
}

function markXmasVisited() {
  if (xmasVisited()) return;
  xmasSeen = true;
  localStorage.setItem(xmasVisitKey(), "1");
}

// ---------- music: a jingly waltz ----------

TUNES.xmas = {
  beat: 0.26, lead: "triangle", volume: 0.09, bass: [45, 52, 50, 52],
  notes: [
    [69, 2], [76, 1], [76, 1], [74, 1], [72, 1], [74, 2], [71, 1], [67, 3],
    [69, 2], [72, 1], [74, 1], [76, 1], [79, 1], [76, 2], [74, 1], [72, 3],
    [72, 1], [74, 1], [76, 2], [79, 1], [77, 1], [76, 2], [74, 2], [72, 2],
    [71, 1], [72, 1], [74, 2], [71, 1], [67, 1], [69, 4], [0, 2],
  ],
};
