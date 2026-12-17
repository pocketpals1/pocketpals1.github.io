// The arcade and the spa are bigger than the other buildings: five rooms each instead of three.
// The first room is the one in js/premium.js, these are the four you walk to from there with the arrows.
// They work like the town screens (js/town-screens.js): a box and an act for each thing you can tap.
// Every act here needs the building (place), the database checks that too.
// The numbers in BIG_ACTS are in sql/033_bigger_arcade_spa.sql too, change both!

const BIG_SCREENS = {
  arcade_prizes: {
    group: "arcade", name: "Prize counter", start: { x: 40, y: 48 },
    hint: "Spin the big ticket wheel, try the coin pusher or tap Pip the mouse behind the counter.",
    things: {
      wheel:  { box: { x: 2,  y: 2,  w: 36, h: 50 }, act: "spinwheel" },
      pusher: { box: { x: 94, y: 8,  w: 32, h: 46 }, act: "coinpush" },
      pip:    { box: { x: 56, y: 14, w: 16, h: 18 }, tap: () => { toast(pick(PIP_LINES)); music.sfx("pop"); } },
    },
  },
  arcade_racing: {
    group: "arcade", name: "Racing corner", start: { x: 54, y: 48 },
    hint: "Jump in a race car, play air hockey with the robot or roll balls up the skee-ball lane.",
    things: {
      racers:  { box: { x: 2,  y: 8,  w: 50, h: 46 }, act: "racecar" },
      hockey:  { box: { x: 54, y: 36, w: 44, h: 24 }, act: "airhockey" },
      skee:    { box: { x: 100, y: 8, w: 26, h: 52 }, act: "skeeball" },
    },
  },
  arcade_play: {
    group: "arcade", name: "Play zone", start: { x: 54, y: 48 },
    hint: "Dive in the ball pit, bounce on the trampoline or whoosh down the twisty tube slide.",
    things: {
      pit:    { box: { x: 2,  y: 38, w: 52, h: 30 }, act: "ballpit" },
      tramp:  { box: { x: 58, y: 44, w: 36, h: 18 }, act: "trampoline" },
      tube:   { box: { x: 96, y: 2,  w: 30, h: 58 }, act: "tubeslide" },
    },
  },
  arcade_snacks: {
    group: "arcade", name: "Snack bar", start: { x: 64, y: 48 },
    hint: "Get popcorn from the popcorn machine, a slushie or flop on the big beanbags for a rest.",
    things: {
      popcorn:  { box: { x: 4,  y: 8,  w: 32, h: 42 }, act: "arcpopcorn" },
      slushie:  { box: { x: 38, y: 10, w: 26, h: 40 }, act: "slushie" },
      beanbags: { box: { x: 74, y: 40, w: 52, h: 28 }, act: "beanbags" },
    },
  },
  spa_pool: {
    group: "spa", name: "Warm pool", start: { x: 40, y: 48 },
    hint: "Swim in the warm pool, float on the duck ring or go down the big water slide.",
    things: {
      pool:   { box: { x: 4,  y: 48, w: 56, h: 22 }, act: "warmswim" },
      duck:   { box: { x: 62, y: 48, w: 30, h: 20 }, act: "floaty" },
      slide:  { box: { x: 96, y: 2,  w: 30, h: 56 }, act: "spaslide" },
      window: windowThing(20, 6, 22, 16),
    },
  },
  spa_petals: {
    group: "spa", name: "Petal room", start: { x: 60, y: 48 },
    hint: "Soak in the rose petal bath, get wrapped in seaweed or put on a warm fluffy robe.",
    things: {
      bath:   { box: { x: 4,  y: 30, w: 42, h: 28 }, act: "petalbath" },
      wrap:   { box: { x: 50, y: 30, w: 40, h: 24 }, act: "seaweedwrap" },
      robes:  { box: { x: 96, y: 4,  w: 28, h: 46 }, act: "fluffyrobe" },
      window: windowThing(58, 5, 20, 14),
    },
  },
  spa_tea: {
    group: "spa", name: "Tea lounge", start: { x: 74, y: 48 },
    hint: "Sip flower tea on the cushions, swing in the hammock or grab something from the fruit bowl.",
    things: {
      tea:     { box: { x: 4,  y: 40, w: 42, h: 26 }, act: "spatea" },
      hammock: { box: { x: 48, y: 14, w: 50, h: 30 }, act: "hammock" },
      fruit:   { box: { x: 100, y: 24, w: 26, h: 26 }, act: "fruitbowl" },
      window:  windowThing(10, 6, 20, 14),
    },
  },
  spa_garden: {
    group: "spa", name: "Moon garden", outdoor: true, start: { x: 50, y: 46 },
    hint: "Rake the sand garden, feed the koi in the pond or sit in the hot tub under the sky.",
    lights: [{ x: 23, y: 38, r: 16 }, { x: 87, y: 38, r: 16 }, { x: 110, y: 44, r: 14 }],
    things: {
      sand:  { box: { x: 2,  y: 48, w: 44, h: 20 }, act: "sandrake" },
      koi:   { box: { x: 48, y: 50, w: 44, h: 20 }, act: "koifeed" },
      tub:   { box: { x: 94, y: 30, w: 32, h: 30 }, act: "hottub" },
    },
  },
};

// price below 0 means you get Sparkles. warmth warms (or cools) your Pal like in js/warmth.js
const BIG_ACTS = {
  spinwheel:   { name: "Ticket wheel",   place: "arcade", price: 2, fun: 10, xp: 1, wait: 10, length: 3.4,
                 say: () => "Clack clack clack... " + pick(["50 tickets!", "the jackpot! 500 tickets!", "10 tickets. Spin again?", "100 tickets!"]) + " Pip swaps them for " + pick(PRIZES) + ".",
                 pose: a => pose(36, 48, true) },
  coinpush:    { name: "Coin pusher",    place: "arcade", price: 1, fun: 10, xp: 1, wait: 10, length: 3.4,
                 say: () => pick(["Clink, clink... a whole pile falls! They're only arcade coins, but still.", "So close! One coin is hanging off the edge.", "Clatter clatter! You win a tiny rubber duck."]),
                 pose: a => pose(78, 48, false) },
  racecar:     { name: "Race cars",      place: "arcade", price: 2, fun: 16, energy: -2, xp: 3, wait: 10, length: 4.5,
                 say: n => n + " " + pick(["comes first! Vroom!", "comes second, right behind the robot.", "spins out on the banana and still comes third."]),
                 pose: a => pose(8 + (Math.floor(a.t * 8) % 2), 30, false) },
  airhockey:   { name: "Air hockey",     place: "arcade", fun: 14, energy: -4, xp: 2, wait: 10, length: 4,
                 say: () => "Clack! Clack! Goal! " + pick(["7 to 5 for you!", "The robot wins 7 to 6. Rematch!", "7 to 0. Poor robot."]),
                 pose: a => pose(54, 40 + Math.round(Math.sin(a.t * 6)), false) },
  skeeball:    { name: "Skee-ball",      place: "arcade", price: 1, fun: 12, xp: 2, wait: 10, length: 3.4,
                 say: () => "Roll... bump... " + pick(["in the 100 hole!", "in the 50 hole!", "in the little 10 hole. Oops."]),
                 pose: a => pose(82, 48, false) },
  ballpit:     { name: "Ball pit",       place: "arcade", fun: 16, energy: -4, clean: -4, xp: 2, wait: 10, length: 4,
                 say: n => n + " dives in the ball pit. Only the ears are sticking out!",
                 pose: a => pose(18 + Math.round(Math.sin(a.t * 2) * 8), 46, Math.cos(a.t * 2) < 0) },
  trampoline:  { name: "Trampoline",     place: "arcade", fun: 14, energy: -6, xp: 2, wait: 10, length: 4,
                 say: () => "Boing! Boing! Higher! Higher!",
                 pose: a => pose(66, 28 - Math.round(Math.abs(Math.sin(a.t * 4)) * 14), false) },
  tubeslide:   { name: "Tube slide",     place: "arcade", fun: 18, energy: -4, xp: 3, wait: 10, length: 3.4, pose: tubeRide,
                 say: () => "Round and round and round... WHOOSH! Out the bottom." },
  arcpopcorn:  { name: "Popcorn",        place: "arcade", price: 3, hunger: 12, fun: 4, xp: 1, wait: 10, length: 3,
                 say: () => "Pop pop pop! A big striped bag of warm popcorn.", pose: a => pose(34, 48, true) },
  slushie:     { name: "Slushie",        place: "arcade", price: 2, hunger: 6, fun: 8, xp: 1, wait: 10, length: 3, warmth: -10,
                 say: () => "A " + pick(["blue raspberry", "cherry", "lemon", "rainbow"]) + " slushie. Brain freeze!", pose: a => pose(60, 48, true) },
  beanbags:    { name: "Beanbags",       place: "arcade", energy: 14, fun: 2, xp: 1, wait: 10, length: 4,
                 say: n => n + " flops on the biggest beanbag. Fwoomp. So squishy.", pose: a => pose(90, 42, false) },
  warmswim:    { name: "Warm pool",      place: "spa", price: 4, fun: 12, energy: -4, clean: 10, xp: 2, wait: 10, length: 4.5, warmth: 10,
                 say: n => n + " paddles up and down the warm pool. Splish splash!",
                 pose: a => pose(10 + Math.round((1 - Math.cos(a.t * 1.4)) * 18), 46 + Math.round(Math.sin(a.t * 5)), Math.sin(a.t * 1.4) < 0) },
  floaty:      { name: "Duck ring",      place: "spa", energy: 10, fun: 6, xp: 1, wait: 10, length: 4,
                 say: n => n + " floats round and round on the rubber duck ring. Quack.",
                 pose: a => pose(66 + Math.round(Math.sin(a.t) * 3), 42 + Math.round(Math.sin(a.t * 2)), false) },
  spaslide:    { name: "Water slide",    place: "spa", price: 3, fun: 18, energy: -4, clean: 6, xp: 3, wait: 10, length: 3.4, pose: spaSlideRide,
                 say: () => "Wheee... SPLOOSH! Right into the warm pool." },
  petalbath:   { name: "Petal bath",     place: "spa", price: 6, clean: 20, fun: 6, xp: 2, wait: 10, length: 4.5,
                 say: n => n + " soaks in a bath full of rose petals. Smells like a garden!", pose: a => pose(14, 34, false) },
  seaweedwrap: { name: "Seaweed wrap",   place: "spa", price: 5, energy: 14, clean: 6, xp: 2, wait: 10, length: 4,
                 say: n => n + " gets wrapped up like a green burrito. Very good for the fur, they say.", pose: a => pose(58, 24, false) },
  fluffyrobe:  { name: "Fluffy robe",    place: "spa", energy: 8, fun: 4, xp: 1, wait: 10, length: 3, warmth: 10,
                 say: () => "A robe straight off the towel warmer. So soft and toasty!", pose: a => pose(80, 48, false) },
  spatea:      { name: "Flower tea",     place: "spa", price: 3, hunger: 6, energy: 8, xp: 1, wait: 10, length: 3.5, warmth: 10,
                 say: () => "A little cup of " + pick(["camomile", "rose", "peppermint", "lavender honey"]) + " tea. Sip, sip, ahhh.", pose: a => pose(18, 42, false) },
  hammock:     { name: "Hammock",        place: "spa", energy: 18, xp: 1, wait: 10, length: 4.5,
                 say: n => n + " swings gently in the hammock and nearly falls asleep.",
                 pose: a => pose(62 + Math.round(Math.sin(a.t * 1.6) * 3), 14, false) },
  fruitbowl:   { name: "Fruit bowl",     place: "spa", price: 2, hunger: 10, fun: 4, xp: 1, wait: 10, length: 2.6,
                 say: () => "A juicy " + pick(["peach", "bunch of grapes", "slice of melon", "pear"]) + " from the bowl. Mmm.", pose: a => pose(84, 48, false) },
  sandrake:    { name: "Sand garden",    place: "spa", fun: 8, energy: 4, xp: 1, wait: 10, length: 4,
                 say: n => n + " rakes neat wavy lines in the sand. So calm.", pose: a => pose(8 + Math.round(Math.sin(a.t * 1.5) * 10), 36, Math.cos(a.t * 1.5) < 0) },
  koifeed:     { name: "Koi pond",       place: "spa", price: 1, fun: 8, xp: 1, wait: 10, length: 3,
                 say: () => "The big orange koi swim up with their mouths open. Blub!", pose: a => pose(56, 32, false) },
  hottub:      { name: "Hot tub",        place: "spa", price: 6, clean: 15, energy: 12, fun: 4, xp: 2, wait: 10, length: 4.5, warmth: 20,
                 say: n => isNight() ? n + " sits in the hot tub and counts the stars." : n + " sits in the bubbly hot tub. Blub blub blub.", pose: a => pose(100, 30, false) },
};

const PIP_LINES = [
  "Pip: Tickets, tickets! Swap your tickets for prizes!",
  "Pip: The rubber bouncy balls are the best prize. Don't tell the robot.",
  "Pip: I counted all the tickets in the jar. 7,412. Then I sneezed and lost count.",
  "Pip: Have you tried the tube slide? I can't, I'm too small. I'd get lost in there.",
  "Pip: The big teddy at the top costs a million tickets. Nobody has ever won it.",
];

const PRIZES = ["a bouncy ball", "a paper crown", "a sticky hand", "a tiny teddy", "a pencil with a pom pom", "a glow stick"];

function tubeRide(a, k) {
  // round and round down the tube, then out at the bottom
  if (k < 0.7) {
    const s = k / 0.7;
    const turn = s * Math.PI * 5;
    pose(Math.round(104 + Math.sin(turn) * 8), Math.round(2 + s * 34), Math.cos(turn) < 0);
  } else {
    pose(Math.round(96 - (k - 0.7) / 0.3 * 20), 46, true);
  }
}

function spaSlideRide(a, k) {
  if (k < 0.15) return pose(108, 2, true);
  if (k < 0.6) {
    const s = (k - 0.15) / 0.45;
    return pose(Math.round(108 - s * 30), Math.round(2 + s * 40), true);
  }
  pose(70, 46, true);
  if (passed(a, a.length * 0.6)) for (let i = 0; i < 8; i++) bubbles.push(splash(80, 56));
}

for (const [kind, rule] of Object.entries(BIG_ACTS)) {
  const { length, say, pose: where, warmth, ...numbers } = rule;
  OUTSIDE[kind] = numbers;
  ACT_LENGTH[kind] = length;
  TOWN_POSES[kind] = where;
  SCREEN_ACTS[kind] = rule;
  if (warmth) WARMTH.outside[kind] = warmth;
}

for (const [id, s] of Object.entries(BIG_SCREENS)) {
  TOWN_SCREENS[id] = s;
  PLACES[id] = { group: s.group, name: s.name, hint: s.hint, tune: PLACES[s.group].tune, outdoor: !!s.outdoor, lights: s.lights };
  PLACE_ORDER[s.group].push(id);
  ROOMS[id] = { name: s.name, hint: s.hint };
  ROOM_START[id] = s.start;
}

for (const id of PREMIUM_BUILDINGS) {
  PLACES[id].hint += " Walk right for four more rooms!";
  ROOMS[id].hint = PLACES[id].hint;
}

function isBigRoom(id) {
  return !!BIG_SCREENS[id];
}

// ---------- drawing ----------

const NEON_PINK = "#c45a8a";
const NEON_TEAL = "#5ab0a8";
const GOLD = "#e8c860";

function arcadeWalls(ctx, t) {
  px(ctx, 0, 0, 128, 46, "#241a2e");
  for (let y = 4; y < 44; y += 8) for (let x = (y % 16 === 4 ? 2 : 6); x < 128; x += 8) px(ctx, x, y, 1, 1, "#3a2c48");
  const on = Math.floor(t * 2) % 2;
  px(ctx, 0, 4, 128, 1, on ? NEON_PINK : "#8a3a62");
  px(ctx, 0, 44, 128, 2, on ? NEON_TEAL : "#3a7a74");
  for (let y = 46; y < 72; y += 6)
    for (let x = 0; x < 128; x += 6) px(ctx, x, y, 6, 6, (x + y) % 12 === 4 ? "#2e2438" : "#3e3048");
  return on;
}

function drawArcadePrizes(ctx) {
  const t = now();
  const on = arcadeWalls(ctx, t);
  // prize shelves behind the counter
  block(ctx, 42, 6, 46, 26, "#3e2c4e", "#5a4468", "#2e2040");
  for (const sy of [14, 22]) px(ctx, 43, sy, 44, 1, OUTLINE);
  const toys = ["#c98a7e", "#6e8aa0", GOLD, "#7aa060", "#c45a8a", "#e6cfa8", "#a8443a", "#5ab0a8"];
  for (let i = 0; i < 8; i++) {
    const x = 45 + i * 5;
    px(ctx, x, 10, 4, 4, toys[i]); px(ctx, x, 9, 1, 1, toys[i]); px(ctx, x + 3, 9, 1, 1, toys[i]);
    px(ctx, x + 1, 18 + (i % 2), 3, 3, toys[(i + 3) % 8]);
    px(ctx, x, 26, 4, 5, toys[(i + 5) % 8]);
  }
  // the giant teddy nobody wins
  px(ctx, 62, 0, 10, 9, "#a87a50"); px(ctx, 61, 0, 3, 3, "#a87a50"); px(ctx, 70, 0, 3, 3, "#a87a50");
  px(ctx, 64, 3, 1, 1, OUTLINE); px(ctx, 69, 3, 1, 1, OUTLINE); px(ctx, 66, 5, 2, 1, "#6e4a2e");
  // Pip the mouse
  const blink = Math.floor(t * 0.7) % 7 === 0;
  px(ctx, 59, 20, 10, 10, "#9a8e84"); px(ctx, 57, 17, 5, 5, "#9a8e84"); px(ctx, 66, 17, 5, 5, "#9a8e84");
  px(ctx, 58, 18, 3, 3, "#c98a9a"); px(ctx, 67, 18, 3, 3, "#c98a9a");
  px(ctx, 61, 23, 2, blink ? 1 : 2, OUTLINE); px(ctx, 65, 23, 2, blink ? 1 : 2, OUTLINE);
  px(ctx, 63, 26, 2, 1, "#c98a9a");
  // the counter with a glass front full of candy
  block(ctx, 40, 30, 50, 16, "#5e4430", "#8a6a4a", "#4a3220");
  px(ctx, 43, 34, 44, 8, "rgba(140,180,190,0.35)");
  for (let i = 0; i < 10; i++) px(ctx, 45 + i * 4, 39 - (i % 2), 2, 2, toys[i % 8]);
  px(ctx, 76, 27, 8, 4, GOLD); px(ctx, 77, 28, 6, 1, "#c9a85a");
  // ticket wheel, it spins fast while you play
  const w = actNow("spinwheel");
  const turn = w ? w.t * (6 - w.t * 1.4) : t * 0.2;
  const cx = 20, cy = 20, r = 15;
  const seg = ["#a8443a", GOLD, "#6e8aa0", "#7aa060", NEON_PINK, "#e6cfa8"];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = dx * dx + dy * dy;
    if (d > r * r) continue;
    if (d > (r - 1) * (r - 1)) { px(ctx, cx + dx, cy + dy, 1, 1, OUTLINE); continue; }
    const a = (Math.atan2(dy, dx) + turn + Math.PI * 4) % (Math.PI * 2);
    px(ctx, cx + dx, cy + dy, 1, 1, seg[Math.floor(a / (Math.PI * 2) * 6)]);
  }
  px(ctx, cx - 2, cy - 2, 4, 4, OUTLINE); px(ctx, cx - 1, cy - 1, 2, 2, GOLD);
  px(ctx, cx - 1, 2, 3, 4, "#ece4d8"); px(ctx, cx, 6, 1, 1, "#ece4d8");
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    px(ctx, Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1)), 1, 1, (i + Math.floor(t * 3)) % 2 ? GOLD : "#8a6a2a");
  }
  block(ctx, 16, 36, 8, 14, "#3e3048", "#5a4468");
  block(ctx, 10, 48, 20, 4, "#3e3048", "#5a4468");
  // coin pusher
  block(ctx, 96, 8, 28, 46, NEON_TEAL, "#8ad0c8", "#3a7a74");
  px(ctx, 98, 12, 24, 4, "#1e1a24");
  for (let i = 0; i < 5; i++) px(ctx, 100 + i * 4, 13, 2, 2, (i + Math.floor(t * 4)) % 5 === 0 ? GOLD : "#4e4060");
  px(ctx, 98, 18, 24, 18, "rgba(140,180,190,0.4)");
  const push = Math.round((Math.sin(t * 1.5) + 1) * 2);
  px(ctx, 99, 22 + push, 22, 2, "#c8c0b4");
  for (let i = 0; i < 9; i++) px(ctx, 99 + (i * 5) % 21, 28 + (i % 3) * 2, 3, 1, GOLD);
  px(ctx, 98, 38, 24, 6, "#3a7a74");
  px(ctx, 108, 39, 4, 1, "#1e1a24");
  px(ctx, 98, 46, 24, 6, "#2e2438");
  const pushing = actNow("coinpush");
  if (pushing && Math.floor(pushing.t * 6) % 2) px(ctx, 104 + Math.floor(pushing.t * 3) % 10, 47, 3, 2, GOLD);
  // a blinking PRIZES light over the counter
  for (let i = 0; i < 6; i++) px(ctx, 44 + i * 8, 3, 4, 2, (i + on) % 2 ? GOLD : NEON_PINK);
}

function drawArcadePrizesFront(ctx) {}

function raceScreen(ctx, x, y, w, h, t, color) {
  px(ctx, x, y, w, h, "#2a3a30");
  px(ctx, x + Math.floor(w / 2) - 4, y, 8, h, "#4e4a48");
  for (let i = 0; i < 3; i++) px(ctx, x + Math.floor(w / 2) - 1, y + ((i * 4 + Math.floor(t * 10)) % h), 1, 2, "#ece4d8");
  px(ctx, x + Math.floor(w / 2) - 2, y + h - 3, 4, 3, color);
}

function drawArcadeRacing(ctx) {
  const t = now();
  arcadeWalls(ctx, t);
  // checkered flag banner
  for (let i = 0; i < 16; i++) px(ctx, 30 + i * 4, 6, 4, 3, i % 2 ? "#ece4d8" : "#1e1a24");
  for (let i = 0; i < 16; i++) px(ctx, 30 + i * 4, 9, 4, 3, i % 2 ? "#1e1a24" : "#ece4d8");
  // two race car cabinets
  const racing = actNow("racecar");
  for (const [x, color] of [[4, "#a8443a"], [28, "#6e8aa0"]]) {
    block(ctx, x, 14, 22, 24, "#1e1a24", "#3e3048");
    px(ctx, x + 1, 15, 20, 3, color);
    raceScreen(ctx, x + 3, 19, 16, 13, racing ? t * 2 : t * 0.6, color);
    // the car seat sticks out in front
    block(ctx, x - 1, 38, 24, 14, color, "#e6cfa8", OUTLINE);
    px(ctx, x + 6, 34, 10, 4, OUTLINE);
    px(ctx, x + 8, 33, 6, 2, "#4e4a48");
    px(ctx, x + 2, 50, 4, 4, OUTLINE); px(ctx, x + 16, 50, 4, 4, OUTLINE);
  }
  // air hockey table
  block(ctx, 56, 40, 40, 14, "#5ab0a8", "#8ad0c8", "#3a7a74");
  px(ctx, 75, 41, 1, 12, "#ece4d8");
  px(ctx, 57, 45, 2, 4, OUTLINE); px(ctx, 93, 45, 2, 4, OUTLINE);
  px(ctx, 58, 54, 3, 8, OUTLINE); px(ctx, 91, 54, 3, 8, OUTLINE);
  const h = actNow("airhockey");
  const speed = h ? 5 : 1.2;
  const puck = Math.round(60 + (Math.sin(t * speed) + 1) * 15);
  px(ctx, puck, 46 + Math.round(Math.sin(t * speed * 1.7) * 3), 3, 2, "#c0504a");
  // the robot on the other side
  px(ctx, 96, 30, 8, 8, "#8e9aa0"); px(ctx, 97, 31, 6, 1, "#c8c0b4");
  px(ctx, 97, 33, 2, 2, h && Math.floor(t * 4) % 2 ? "#c0504a" : NEON_TEAL); px(ctx, 101, 33, 2, 2, NEON_TEAL);
  px(ctx, 99, 27, 1, 3, "#8e9aa0"); px(ctx, 98, 26, 3, 1, "#c0504a");
  px(ctx, 97, 38, 6, 8, "#6e7a80");
  // skee-ball lane, going up to the holes
  block(ctx, 104, 10, 22, 22, "#3e2c4e", "#5a4468");
  for (const [hx, hy, c] of [[113, 13, GOLD], [108, 19, NEON_PINK], [118, 19, NEON_PINK], [113, 25, NEON_TEAL]]) {
    px(ctx, hx - 1, hy - 1, 5, 5, OUTLINE); px(ctx, hx, hy, 3, 3, c);
  }
  for (let y = 32; y < 58; y++) {
    const inset = Math.round((58 - y) / 6);
    px(ctx, 102 + inset, y, 24 - inset * 2, 1, y % 3 ? "#a87a50" : "#8a6a4a");
  }
  px(ctx, 102, 32, 2, 26, OUTLINE); px(ctx, 124, 32, 2, 26, OUTLINE);
  const s = actNow("skeeball");
  if (s) {
    const k = (s.t % 1.1) / 1.1;
    px(ctx, 113, Math.round(56 - k * 36), 3, 3, "#c8a878");
  }
  block(ctx, 104, 2, 22, 7, "#1e1a24", "#3e3048");
  for (let i = 0; i < 4; i++) px(ctx, 107 + i * 4, 4, 3, 3, "#c0504a");
}

function drawArcadeRacingFront(ctx) {
  const racing = actNow("racecar");
  if (racing) {
    px(ctx, pal.x + 2, 46, 18, 6, "#a8443a");
    px(ctx, pal.x + 2, 46, 18, 1, "#e6cfa8");
  }
}

function drawArcadePlay(ctx) {
  const t = now();
  arcadeWalls(ctx, t);
  // soft padded wall with stars painted on
  for (let x = 0; x < 128; x += 16) px(ctx, x, 30, 8, 14, "#3e2c4e");
  for (const [sx, sy] of [[14, 12], [40, 20], [66, 10], [84, 22]]) {
    px(ctx, sx, sy, 3, 3, GOLD); px(ctx, sx + 1, sy - 1, 1, 5, GOLD); px(ctx, sx - 1, sy + 1, 5, 1, GOLD);
  }
  // the ball pit
  block(ctx, 4, 40, 50, 26, NEON_PINK, "#e88ab0", "#8a3a62");
  const balls = ["#a8443a", GOLD, "#6e8aa0", "#7aa060", "#e6cfa8", NEON_TEAL];
  const pit = actNow("ballpit");
  for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) {
    const wob = pit && (x + y + Math.floor(pit.t * 6)) % 4 === 0 ? -1 : 0;
    px(ctx, 6 + x * 3 + (y % 2), 43 + y * 4 + wob, 3, 3, balls[(x * 7 + y * 3) % 6]);
  }
  // the trampoline
  const tr = actNow("trampoline");
  const sag = tr && Math.abs(Math.sin(tr.t * 4)) < 0.3 ? 2 : 0;
  px(ctx, 60, 50, 32, 3, OUTLINE);
  px(ctx, 62, 50 + sag, 28, 2, "#1e1a24");
  px(ctx, 60, 49, 32, 1, "#6e8aa0");
  for (const lx of [61, 76, 89]) px(ctx, lx, 52, 2, 8, OUTLINE);
  for (let i = 0; i < 8; i++) px(ctx, 61 + i * 4, 48, 2, 1, i % 2 ? NEON_TEAL : GOLD);
  // the twisty tube slide, from a platform at the top
  block(ctx, 96, 2, 30, 8, "#7aa060", "#9ac080", "#4e6a3a");
  px(ctx, 98, 10, 2, 50, OUTLINE); px(ctx, 122, 10, 2, 50, OUTLINE);
  for (let y = 10; y < 52; y++) {
    const swing = Math.round(Math.sin(y / 6) * 7);
    px(ctx, 104 + swing, y, 12, 1, (Math.floor(y / 4) % 2) ? GOLD : "#c98a3a");
  }
  px(ctx, 84, 52, 22, 6, GOLD);
  px(ctx, 84, 52, 22, 1, "#f4e2b8");
  px(ctx, 84, 58, 22, 1, OUTLINE);
}

function drawArcadePlayFront(ctx) {
  const pit = actNow("ballpit");
  if (pit) {
    // balls cover your Pal up to the ears
    const balls = ["#a8443a", GOLD, "#6e8aa0", "#7aa060", "#e6cfa8", NEON_TEAL];
    const top = pal.y + 9;
    for (let y = top; y < 64; y += 3) for (let i = 0; i < 9; i++) {
      const x = Math.round(pal.x) - 2 + i * 3 + ((y - top) / 3 % 2);
      if (x < 6 || x > 50) continue;
      px(ctx, x, y + ((i + Math.floor(pit.t * 6)) % 4 === 0 ? -1 : 0), 3, 3, balls[(i * 5 + y) % 6]);
    }
  }
  const tube = actNow("tubeslide");
  if (tube && tube.t / tube.length < 0.7) {
    // the tube covers your Pal on the inside turns
    const y = Math.round(pal.y + 10);
    px(ctx, 104 + Math.round(Math.sin(y / 6) * 7), y, 12, 6, Math.floor(y / 4) % 2 ? GOLD : "#c98a3a");
  }
}

function drawArcadeSnacks(ctx) {
  const t = now();
  const on = arcadeWalls(ctx, t);
  // menu board
  block(ctx, 76, 8, 46, 20, "#1e1a24", "#3e3048");
  const items = [NEON_PINK, NEON_TEAL, GOLD];
  for (let i = 0; i < 3; i++) {
    px(ctx, 80, 12 + i * 5, 3, 3, items[i]);
    px(ctx, 86, 13 + i * 5, 18 + (i * 7) % 10, 1, on ? "#ece4d8" : "#c8c0b4");
    px(ctx, 112, 13 + i * 5, 6, 1, GOLD);
  }
  // counter along the back
  block(ctx, 2, 36, 68, 12, "#8a3a62", NEON_PINK, "#5e2a44");
  px(ctx, 2, 44, 68, 1, OUTLINE);
  // popcorn machine
  const pop = actNow("arcpopcorn");
  block(ctx, 6, 8, 28, 28, "#a8443a", "#c0504a", "#7a2e28");
  px(ctx, 8, 12, 24, 18, "rgba(236,228,216,0.35)");
  for (let i = 0; i < 26; i++) px(ctx, 9 + (i * 7) % 22, 22 + (i % 4) * 2, 2, 2, "#f4e2b8");
  if (pop || Math.floor(t * 2) % 3 === 0) {
    for (let i = 0; i < 3; i++) px(ctx, 12 + ((i * 9 + Math.floor(t * 8)) % 18), 14 + ((i * 5 + Math.floor(t * 10)) % 8), 2, 2, "#f4e2b8");
  }
  px(ctx, 14, 4, 12, 4, "#a8443a"); px(ctx, 14, 4, 12, 1, "#c0504a");
  for (let i = 0; i < 3; i++) px(ctx, 16 + i * 4, 31, 2, 3, "#ece4d8");
  // slushie machine with two turning tanks
  block(ctx, 40, 10, 24, 26, "#c8c0b4", "#ece4d8", "#8e8478");
  for (const [x, c, d] of [[42, "#6e8aa0", "#4e6a88"], [53, "#c0504a", "#8a3a3a"]]) {
    px(ctx, x, 13, 9, 14, c);
    const k = Math.floor(t * 3) % 4;
    px(ctx, x + 1 + k * 2, 14, 1, 12, d);
    px(ctx, x, 13, 9, 1, "#ece4d8");
  }
  px(ctx, 44, 29, 3, 3, OUTLINE); px(ctx, 56, 29, 3, 3, OUTLINE);
  // stools
  for (const sx of [10, 30, 50]) {
    px(ctx, sx, 52, 10, 3, NEON_TEAL); px(ctx, sx, 52, 10, 1, "#8ad0c8");
    px(ctx, sx + 4, 55, 2, 8, OUTLINE);
  }
  // big beanbags
  for (const [bx, c, l] of [[76, "#6e8aa0", "#8eaac0"], [100, GOLD, "#f4e2b8"]]) {
    px(ctx, bx, 50, 24, 14, OUTLINE);
    px(ctx, bx + 1, 51, 22, 12, c);
    px(ctx, bx + 3, 52, 10, 2, l);
    px(ctx, bx + 2, 46, 18, 5, OUTLINE);
    px(ctx, bx + 3, 47, 16, 4, c);
  }
}

function drawArcadeSnacksFront(ctx) {
  const s = actNow("slushie");
  if (s) {
    px(ctx, pal.x + (pal.facingLeft ? -2 : 18), pal.y + 8, 4, 6, "#6e8aa0");
    px(ctx, pal.x + (pal.facingLeft ? -1 : 19), pal.y + 6, 1, 3, "#ece4d8");
  }
  const p = actNow("arcpopcorn");
  if (p) {
    px(ctx, pal.x + (pal.facingLeft ? -3 : 18), pal.y + 8, 5, 7, "#ece4d8");
    px(ctx, pal.x + (pal.facingLeft ? -2 : 19), pal.y + 8, 1, 7, "#c0504a");
    px(ctx, pal.x + (pal.facingLeft ? -3 : 18), pal.y + 6, 5, 2, "#f4e2b8");
  }
}

// ---------- the spa ----------

function spaWalls(ctx, wall, lower) {
  px(ctx, 0, 0, 128, 46, wall);
  px(ctx, 0, 30, 128, 16, lower);
  for (let x = 0; x < 128; x += 10) px(ctx, x, 30, 1, 16, "#6a7a6a");
  px(ctx, 0, 30, 128, 1, "#5e6a5e");
  px(ctx, 0, 46, 128, 26, "#8a6a4a");
  for (let y = 51; y < 72; y += 5) px(ctx, 0, y, 128, 1, "#6e5438");
}

function spaLantern(ctx, x) {
  px(ctx, x + 3, 0, 1, 4, OUTLINE);
  px(ctx, x, 4, 7, 8, "#e8b878");
  px(ctx, x + 1, 6, 5, 1, "#c9884a"); px(ctx, x + 1, 9, 5, 1, "#c9884a");
}

function water(ctx, x, y, w, h, t) {
  px(ctx, x, y, w, h, "#5a9aa0");
  px(ctx, x, y, w, 1, "#8ac0c0");
  for (let i = 0; i < w / 8; i++) px(ctx, x + ((i * 11 + Math.floor(t * 4)) % w), y + 2 + (i % 3) * 3, 3, 1, "#7ab0b4");
}

function drawSpaPool(ctx) {
  const t = now();
  spaWalls(ctx, "#8a9a8a", "#7a8a7a");
  townWindow(ctx, 20, 6, 22, 16, "sage");
  spaLantern(ctx, 52); spaLantern(ctx, 80);
  // tiles round the pool
  px(ctx, 2, 46, 94, 24, "#ece4d8");
  for (let x = 2; x < 96; x += 6) px(ctx, x, 46, 1, 24, "#c8c0b4");
  px(ctx, 2, 69, 94, 1, "#c8c0b4");
  px(ctx, 4, 50, 90, 18, OUTLINE);
  water(ctx, 5, 51, 88, 16, t);
  // the duck ring
  const f = actNow("floaty");
  const bob = Math.round(Math.sin(t * 2));
  const dx = f ? Math.round(Math.sin(f.t) * 3) : 0;
  px(ctx, 66 + dx, 56 + bob, 22, 6, "#e8c860");
  px(ctx, 70 + dx, 57 + bob, 14, 3, "#5a9aa0");
  px(ctx, 84 + dx, 50 + bob, 6, 6, "#e8c860"); px(ctx, 89 + dx, 52 + bob, 3, 2, "#c98a3a");
  px(ctx, 86 + dx, 51 + bob, 1, 1, OUTLINE);
  // the water slide, from a tall ladder on the right
  px(ctx, 120, 6, 2, 48, OUTLINE); px(ctx, 125, 6, 2, 48, OUTLINE);
  for (let y = 10; y < 54; y += 5) px(ctx, 120, y, 7, 1, "#8a6a4a");
  block(ctx, 102, 4, 24, 5, "#6e5438", "#8a6a4a");
  for (let i = 0; i < 44; i++) {
    const x = 104 - Math.round(i * 0.7);
    const y = 8 + i;
    px(ctx, x, y, 10, 2, i % 6 < 3 ? "#5ab0a8" : "#8ad0c8");
    px(ctx, x, y + 2, 10, 1, OUTLINE);
  }
  for (let i = 0; i < 6; i++) px(ctx, 76 + Math.round(Math.sin(t * 4 + i) * 2), 53 + i, 2, 1, "#c8e4e4");
  potPlant(ctx, 6, 30);
}

function drawSpaPoolFront(ctx) {
  const a = outsideAct;
  if (a && (a.kind === "warmswim" || (a.kind === "spaslide" && a.t / a.length >= 0.6))) {
    px(ctx, Math.round(pal.x) - 2, 58, 24, 9, "rgba(90,154,160,0.9)");
    px(ctx, Math.round(pal.x) - 2, 58, 24, 1, "#8ac0c0");
  }
  if (a && a.kind === "floaty") {
    px(ctx, Math.round(pal.x) - 1, pal.y + 14, 22, 5, "#e8c860");
    px(ctx, Math.round(pal.x) - 1, pal.y + 19, 22, 3, "rgba(90,154,160,0.9)");
  }
}

function drawSpaPetals(ctx) {
  const t = now();
  spaWalls(ctx, "#9a8a8a", "#8a7a7a");
  townWindow(ctx, 58, 5, 20, 14, "plum");
  spaLantern(ctx, 36); spaLantern(ctx, 86);
  // a big tub on little feet, full of rose petals
  const bath = actNow("petalbath");
  px(ctx, 6, 36, 38, 16, OUTLINE);
  px(ctx, 7, 37, 36, 14, "#ece4d8");
  px(ctx, 7, 37, 36, 1, "#f4f0ec");
  px(ctx, 8, 38, 34, 3, "#c98a9a");
  for (let i = 0; i < 10; i++) px(ctx, 9 + (i * 7) % 32, 38 + (i % 2), 2, 1, i % 3 ? "#a8443a" : "#e8b8c0");
  px(ctx, 9, 52, 3, 4, "#c9a85a"); px(ctx, 38, 52, 3, 4, "#c9a85a");
  px(ctx, 40, 28, 2, 9, "#c8c0b4"); px(ctx, 36, 28, 6, 2, "#c8c0b4");
  if (bath && Math.floor(bath.t * 3) % 2) px(ctx, 24, 36, 2, 1, "#e8b8c0");
  // the seaweed wrap table
  px(ctx, 50, 42, 40, 4, "#ece4d8");
  px(ctx, 50, 46, 40, 1, "#c8c0b4");
  px(ctx, 52, 47, 2, 8, "#6e5438"); px(ctx, 86, 47, 2, 8, "#6e5438");
  px(ctx, 54, 38, 10, 4, "#c8c0b4");
  block(ctx, 70, 36, 16, 6, "#4e6a3a", "#6e8a44", "#3e4a2a");
  // towel warmer with fluffy robes
  block(ctx, 98, 6, 24, 40, "#c9a85a", "#e8c860", "#8a6a2a");
  for (let i = 0; i < 4; i++) px(ctx, 100, 10 + i * 9, 20, 1, "#8a6a2a");
  for (const [rx, c, l] of [[101, "#ece4d8", "#f4f0ec"], [110, "#c98a9a", "#e8b8c0"]]) {
    px(ctx, rx, 11, 9, 26, OUTLINE);
    px(ctx, rx + 1, 12, 7, 24, c);
    px(ctx, rx + 1, 12, 7, 1, l);
    px(ctx, rx + 3, 12, 3, 6, l);
  }
  // candles and stones
  for (const cx of [48, 92]) {
    px(ctx, cx, 26, 3, 4, "#ece4d8");
    if (Math.floor(t * 5 + cx) % 3) px(ctx, cx + 1, 24, 1, 2, "#e8b878");
  }
  potPlant(ctx, 26, 16);
}

function drawSpaPetalsFront(ctx) {
  const bath = actNow("petalbath");
  if (bath) {
    px(ctx, 7, 46, 36, 6, "#ece4d8");
    px(ctx, 6, 46, 1, 6, OUTLINE); px(ctx, 43, 46, 1, 6, OUTLINE);
    px(ctx, 8, 44, 34, 2, "#c98a9a");
    for (let i = 0; i < 8; i++) px(ctx, 9 + (i * 9) % 32, 44 + (i % 2), 2, 1, "#a8443a");
  }
  const wrap = actNow("seaweedwrap");
  if (wrap) {
    px(ctx, pal.x + 2, pal.y + 8, 18, 10, "#4e6a3a");
    for (let i = 0; i < 3; i++) px(ctx, pal.x + 4 + i * 5, pal.y + 9, 1, 8, "#3e4a2a");
  }
  const robe = actNow("fluffyrobe");
  if (robe) {
    px(ctx, pal.x + 3, pal.y + 9, 16, 9, "#ece4d8");
    px(ctx, pal.x + 10, pal.y + 9, 2, 9, "#c8c0b4");
  }
}

function drawSpaTea(ctx) {
  const t = now();
  spaWalls(ctx, "#8a9a8a", "#7a8a7a");
  townWindow(ctx, 10, 6, 20, 14, "cream");
  spaLantern(ctx, 40); spaLantern(ctx, 112);
  // two posts with the hammock
  px(ctx, 50, 10, 3, 42, "#5e4430"); px(ctx, 94, 10, 3, 42, "#5e4430");
  px(ctx, 50, 10, 3, 1, "#8a6a4a"); px(ctx, 94, 10, 3, 1, "#8a6a4a");
  const h = actNow("hammock");
  const sway = Math.round(Math.sin(t * (h ? 1.6 : 0.8)) * (h ? 3 : 1));
  for (let x = 53; x < 94; x++) {
    const sag = Math.round(Math.sin((x - 53) / 41 * Math.PI) * 14);
    px(ctx, x + sway * (sag > 6 ? 1 : 0), 18 + sag, 1, 4, (x % 4 < 2) ? "#c98a3a" : "#e6cfa8");
  }
  // low table with a teapot and cushions round it
  px(ctx, 8, 52, 36, 3, "#6e5438"); px(ctx, 8, 52, 36, 1, "#8a6a4a");
  px(ctx, 10, 55, 3, 5, OUTLINE); px(ctx, 39, 55, 3, 5, OUTLINE);
  px(ctx, 20, 45, 10, 7, "#6e8aa0"); px(ctx, 21, 44, 8, 1, "#8eaac0");
  px(ctx, 24, 42, 2, 2, "#6e8aa0"); px(ctx, 30, 47, 3, 2, "#6e8aa0");
  px(ctx, 34, 49, 4, 3, "#ece4d8"); px(ctx, 12, 49, 4, 3, "#ece4d8");
  if (Math.floor(t * 2) % 2) px(ctx, 31, 43, 1, 2, "rgba(244,240,232,0.6)");
  for (const [cx, c] of [[4, "#c98a9a"], [44, "#7aa060"]]) {
    px(ctx, cx, 60, 12, 6, OUTLINE);
    px(ctx, cx + 1, 60, 10, 5, c);
  }
  // side counter with the fruit bowl
  block(ctx, 100, 38, 26, 12, "#6e5438", "#8a6a4a", "#4a3220");
  px(ctx, 104, 34, 18, 4, "#ece4d8"); px(ctx, 106, 38, 14, 1, "#c8c0b4");
  for (const [fx, c] of [[105, "#e8a85a"], [109, "#7aa060"], [113, "#a8443a"], [117, "#c9a85a"]]) px(ctx, fx, 31, 4, 4, c);
  px(ctx, 110, 28, 4, 3, "#6e4a8a"); px(ctx, 114, 29, 3, 2, "#6e4a8a");
  potPlant(ctx, 116, 22);
}

function drawSpaTeaFront(ctx) {
  const h = actNow("hammock");
  if (h) {
    for (let x = pal.x; x < pal.x + 22; x++) px(ctx, x, pal.y + 16, 1, 3, (x % 4 < 2) ? "#c98a3a" : "#e6cfa8");
    if (Math.random() < 0.02) pal.floaters.push({ icon: "zzz", x: pal.x + 18, y: pal.y, life: 1.5 });
  }
  const tea = actNow("spatea");
  if (tea) px(ctx, pal.x + 18, pal.y + 10, 4, 3, "#ece4d8");
}

function drawSpaGarden(ctx) {
  const t = now();
  drawSky(ctx, 0, 0, 128, 30);
  px(ctx, 0, 30, 128, 16, "#4e5a34");
  // bamboo fence
  for (let x = 0; x < 128; x += 4) {
    px(ctx, x, 18, 3, 28, "#8a9a5a");
    px(ctx, x, 18, 1, 28, "#aab87a");
    px(ctx, x, 26 + (x % 8), 3, 1, "#5e6a3a");
  }
  px(ctx, 0, 24, 128, 1, "#5e4430"); px(ctx, 0, 36, 128, 1, "#5e4430");
  // moss and stepping stones
  px(ctx, 0, 46, 128, 26, "#5e7040");
  for (let i = 0; i < 20; i++) px(ctx, (i * 29) % 128, 47 + (i * 7) % 24, 2, 1, "#6e8044");
  // the sand garden with raked lines
  px(ctx, 4, 50, 40, 16, OUTLINE);
  px(ctx, 5, 51, 38, 14, "#d8c8a0");
  const rake = actNow("sandrake");
  for (let y = 53; y < 65; y += 3) for (let x = 6; x < 42; x++) {
    if (rake && x > 6 + (rake.t / rake.length) * 36) continue;
    px(ctx, x, y + Math.round(Math.sin(x / 4)), 1, 1, "#b8a880");
  }
  px(ctx, 18, 55, 7, 5, "#8e8478"); px(ctx, 18, 55, 7, 1, "#aea498");
  px(ctx, 32, 59, 4, 3, "#8e8478");
  // stone lanterns
  for (const lx of [18, 82]) {
    px(ctx, lx, 34, 10, 2, "#8e8478");
    px(ctx, lx + 2, 36, 6, 5, "#6e6a62");
    px(ctx, lx + 3, 37, 4, 3, isNight() ? "#e8b878" : "#5a5650");
    px(ctx, lx + 1, 41, 8, 2, "#8e8478");
    px(ctx, lx + 3, 43, 4, 4, "#6e6a62");
  }
  // the koi pond
  px(ctx, 50, 52, 42, 16, "#6e6a62");
  for (let i = 0; i < 7; i++) px(ctx, 50 + i * 6, 51 + (i % 2), 6, 3, "#8e8478");
  water(ctx, 53, 55, 36, 11, t);
  const koi = actNow("koifeed");
  for (let i = 0; i < 3; i++) {
    const speed = koi ? 0 : 0.6 + i * 0.2;
    const kx = koi ? 64 + i * 5 : Math.round(56 + ((t * speed * 10 + i * 13) % 28));
    const ky = koi ? 56 : 58 + i * 2;
    px(ctx, kx, ky, 5, 2, i === 1 ? "#ece4d8" : "#e88a3a");
    px(ctx, kx + 1, ky, 2, 1, i === 1 ? "#e88a3a" : "#f4e2b8");
  }
  // the hot tub, a round wooden barrel
  px(ctx, 96, 40, 30, 18, OUTLINE);
  px(ctx, 97, 41, 28, 16, "#8a6a4a");
  for (let x = 99; x < 124; x += 4) px(ctx, x, 41, 1, 16, "#6e5438");
  px(ctx, 97, 46, 28, 1, "#4a3220"); px(ctx, 97, 53, 28, 1, "#4a3220");
  px(ctx, 98, 38, 26, 4, "#5a9aa0"); px(ctx, 98, 38, 26, 1, "#8ac0c0");
  for (let i = 0; i < 3; i++) {
    const sy = 36 - ((t * 6 + i * 4) % 10);
    px(ctx, 102 + i * 7 + Math.round(Math.sin(t + i) * 2), Math.round(sy), 2, 1, "rgba(244,240,232,0.5)");
  }
  potPlant(ctx, 2, 32);
}

function drawSpaGardenFront(ctx) {
  const tub = actNow("hottub");
  if (tub) {
    px(ctx, 97, 41, 28, 16, "#8a6a4a");
    for (let x = 99; x < 124; x += 4) px(ctx, x, 41, 1, 16, "#6e5438");
    px(ctx, 97, 46, 28, 1, "#4a3220"); px(ctx, 97, 53, 28, 1, "#4a3220");
    px(ctx, 96, 40, 1, 18, OUTLINE); px(ctx, 125, 40, 1, 18, OUTLINE);
    px(ctx, 98, 39, 26, 2, "#5a9aa0"); px(ctx, 98, 39, 26, 1, "#8ac0c0");
    if (Math.random() < 0.3) bit(100 + Math.random() * 22, 38, "#c8e4e4", 0, -8, 0.6);
  }
  const koi = actNow("koifeed");
  if (koi && Math.random() < 0.2) bit(62 + Math.random() * 16, 52, "#c9a85a", 0, 6, 0.5);
}

Object.assign(PLACE_DRAW, {
  arcade_prizes: [drawArcadePrizes, withBits(drawArcadePrizesFront)],
  arcade_racing: [drawArcadeRacing, withBits(drawArcadeRacingFront)],
  arcade_play: [drawArcadePlay, withBits(drawArcadePlayFront)],
  arcade_snacks: [drawArcadeSnacks, withBits(drawArcadeSnacksFront)],
  spa_pool: [drawSpaPool, withBits(drawSpaPoolFront)],
  spa_petals: [drawSpaPetals, withBits(drawSpaPetalsFront)],
  spa_tea: [drawSpaTea, withBits(drawSpaTeaFront)],
  spa_garden: [drawSpaGarden, withBits(drawSpaGardenFront)],
});
