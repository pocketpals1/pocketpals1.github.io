// Premium places: big things to save up for. Five rooms join your house (walk right from the bedroom)
// and two buildings show up on the Map. Each one is bought once with lots of Sparkles and most also need
// a Pal level. The database does the buying (sql/021_premium_places.sql), same prices, levels and
// numbers there, change both!

const PREMIUM = {
  attic: {
    home: true, name: "Attic playroom", price: 1500, level: 4,
    about: "A dusty attic full of toys: a toy box, a rocking horse, a train set and a dress up trunk.",
    hint: "Tap the toy box, the rocking horse or the train set to play. The trunk opens the Wardrobe.",
  },
  greenhouse: {
    home: true, name: "Greenhouse", price: 2000, level: 6,
    about: "A glass room full of plants. Water them, pick strawberries and nap in the sun.",
    hint: "Tap the plant shelf to water the plants, the strawberry bed for a snack or the deck chair to sunbathe.",
  },
  musicroom: {
    home: true, name: "Music room", price: 2500, level: 8,
    about: "A cosy room with a piano, a drum kit and a golden harp your Pal can really play.",
    hint: "Tap the piano, the drums or the harp to make some music.",
  },
  aquarium: {
    home: true, name: "Aquarium room", price: 3500, level: 10,
    about: "A huge fish tank as big as the wall, with an octopus who loves to chat.",
    hint: "Tap the food tin to feed the fish, the bench to watch them swim or the octopus to chat. Tap the glass and see what happens.",
  },
  observatory: {
    home: true, name: "Observatory", price: 5000, level: 14,
    about: "A round dome on top of the house with a big telescope. Best at night!",
    hint: "Tap the telescope to look at the sky (try it at night), the star globe to spin it or the armchair for a rest.",
  },
  arcade: {
    home: false, name: "Pixel Paws arcade", price: 3000, level: 7, tune: "arcade",
    about: "A huge arcade on the Map with five rooms: game machines and a claw machine, a prize counter, race cars and air hockey, a ball pit and tube slide, and a snack bar.",
    hint: "Tap a game machine to play, the claw machine to grab a candy or the dance mat to dance.",
    travel: ["Walking to the arcade...", "Hearing the beeps...", "Here we are!"],
  },
  spa: {
    home: false, name: "Moonpetal spa", price: 4000, level: 12, tune: "spa",
    about: "The fanciest place in town, with five rooms: a hot spring and massages, a warm pool with a water slide, a rose petal bath, a tea lounge with a hammock and a moon garden with a hot tub.",
    hint: "Tap the hot spring, the mud bath, the massage table or the steam room door. Tap Mrs. Puddle the frog to chat.",
    travel: ["Walking to the spa...", "Smelling flowers...", "Here we are!"],
  },
};

const PREMIUM_ROOMS = Object.keys(PREMIUM).filter(id => PREMIUM[id].home);
const PREMIUM_BUILDINGS = Object.keys(PREMIUM).filter(id => !PREMIUM[id].home);

for (const [id, p] of Object.entries(PREMIUM)) {
  ITEMS[id] = { name: p.name, slot: "place", price: p.price, minLevel: p.level };
  ROOMS[id] = { name: p.name, hint: p.hint };
}

function hasPlace(id) {
  return !!state && state.items.includes(id);
}

// the house rooms, with the premium rooms you have at the end
function homeOrder() {
  return [...ROOM_ORDER, ...PREMIUM_ROOMS.filter(hasPlace)];
}

function lockedRooms() {
  return PREMIUM_ROOMS.filter(id => !hasPlace(id));
}

// ---------- the rooms in the house ----------

Object.assign(ROOM_START, {
  attic: { x: 60, y: 44 }, greenhouse: { x: 62, y: 46 }, musicroom: { x: 80, y: 44 },
  aquarium: { x: 92, y: 46 }, observatory: { x: 70, y: 46 },
  arcade: { x: 84, y: 48 }, spa: { x: 86, y: 48 },
});

Object.assign(ROOM_SPOTS, {
  attic:       [{ x: 64, y: 68 }, { x: 96, y: 50 }, { x: 34, y: 50 }],
  greenhouse:  [{ x: 64, y: 68 }, { x: 86, y: 52 }, { x: 36, y: 66 }],
  musicroom:   [{ x: 64, y: 68 }, { x: 86, y: 52 }, { x: 122, y: 55 }],
  aquarium:    [{ x: 64, y: 68 }, { x: 30, y: 55 }, { x: 116, y: 55 }],
  observatory: [{ x: 64, y: 68 }, { x: 88, y: 52 }, { x: 38, y: 52 }],
});
INDOOR.push(...PREMIUM_ROOMS);

Object.assign(CEILING_LAMPS, {
  attic:      { x: 86, y: 0, w: 8, h: 10 },
  greenhouse: { x: 60, y: 0, w: 8, h: 10 },
  musicroom:  { x: 82, y: 0, w: 8, h: 10 },
});

// like OUTSIDE in places.js. place: you need it first. home: in the house, so it's not a trip out
Object.assign(OUTSIDE, {
  toyplay:      { name: "Toy box",       fun: 12, xp: 2, wait: 10, place: "attic", home: true },
  rockinghorse: { name: "Rocking horse", fun: 15, energy: -4, xp: 3, wait: 10, place: "attic", home: true },
  trainset:     { name: "Train set",     fun: 10, xp: 2, wait: 10, place: "attic", home: true },
  waterplants:  { name: "Watering",      fun: 8, xp: 2, wait: 10, place: "greenhouse", home: true },
  berrypick:    { name: "Strawberries",  fun: 5, hunger: 15, xp: 2, wait: 10, place: "greenhouse", home: true },
  sunchair:     { name: "Sunbathing",    fun: 4, energy: 14, xp: 1, wait: 10, place: "greenhouse", home: true },
  pianoplay:    { name: "Piano",         fun: 12, xp: 3, wait: 10, place: "musicroom", home: true },
  drumkit:      { name: "Drums",         fun: 15, energy: -5, xp: 2, wait: 10, place: "musicroom", home: true },
  harpplay:     { name: "Harp",          fun: 8, energy: 6, xp: 2, wait: 10, place: "musicroom", home: true },
  fishfeed:     { name: "Fish food",     price: 1, fun: 8, xp: 1, wait: 10, place: "aquarium", home: true },
  tankwatch:    { name: "Fish watching", fun: 6, energy: 12, xp: 1, wait: 10, place: "aquarium", home: true },
  stargaze:     { name: "Telescope",     fun: 14, xp: 3, wait: 10, place: "observatory", home: true },
  starglobe:    { name: "Star globe",    fun: 6, xp: 2, wait: 10, place: "observatory", home: true },
  armchairnap:  { name: "Armchair rest", energy: 15, xp: 1, wait: 10, place: "observatory", home: true },
  claw:         { name: "Claw machine",  price: 3, fun: 8, candy: 1, xp: 1, wait: 10, place: "arcade" },
  dancemat:     { name: "Dance mat",     fun: 18, energy: -6, xp: 3, wait: 10, place: "arcade" },
  hotspring:    { name: "Hot spring",    price: 6, fun: 6, energy: 15, clean: 25, xp: 2, wait: 10, place: "spa" },
  mudbath:      { name: "Mud bath",      price: 4, fun: 14, clean: -10, xp: 2, wait: 10, place: "spa" },
  massage:      { name: "Massage",       price: 8, fun: 6, energy: 30, xp: 2, wait: 10, perDay: 3, place: "spa" },
  steam:        { name: "Steam room",    price: 3, energy: 6, clean: 15, xp: 1, wait: 10, place: "spa" },
});

// the hot spring and the steam room warm your Pal up on cold days
Object.assign(WARMTH.outside, { hotspring: 20, steam: 15, sunchair: 10 });

Object.assign(ACT_LENGTH, {
  toyplay: 3, rockinghorse: 4, trainset: 5, waterplants: 3, berrypick: 3, sunchair: 4,
  pianoplay: 3.6, drumkit: 3, harpplay: 3.4, fishfeed: 3, tankwatch: 4, stargaze: 4, starglobe: 2.6, armchairnap: 4,
  claw: 3.4, dancemat: 4, hotspring: 4, mudbath: 3.6, massage: 4, steam: 3.5,
});

// little sounds, made from notes like the music
function playNotes(notes, step = 0.12, type = "triangle", volume = 0.07) {
  if (music.muted || !music.ctx || !music.out) return;
  const t = music.ctx.currentTime;
  notes.forEach((n, i) => { if (n) music.note(n, t + i * step, step * 1.6, type, volume); });
}

// true the first frame after a.t passes the time
const passed = (a, time) => a.t >= time && a.t - (a.dt || 0) < time;

Object.assign(TOWN_POSES, {
  toyplay:      a => { pose(30, 44, true); if (passed(a, 0.4) || passed(a, 1.4)) pal.floaters.push({ icon: Math.random() < 0.5 ? "ball" : "heart", x: 18, y: 34, life: 1.2 }); },
  rockinghorse: a => { pose(42, 28 + Math.round(Math.sin(a.t * 5) * 2), Math.sin(a.t * 5) < 0); },
  trainset:     a => { pose(66 + Math.round(Math.sin(a.t * 1.2) * 4), 42, false); if (passed(a, 0.3) || passed(a, 2.5)) music.sfx("whistle"); },
  waterplants:  a => pose(32, 44, true),
  berrypick:    a => { pose(52 + Math.floor(a.t) * 4, 38, false); if (passed(a, 1) || passed(a, 2)) pal.floaters.push({ icon: "berries", x: pal.x + 14, y: pal.y + 2, life: 0.9 }); },
  sunchair:     a => { pose(98, 30, false); if (Math.random() < 0.03) pal.floaters.push({ icon: "heart", x: 112, y: 28, life: 1.2 }); },
  pianoplay:    a => {
    pose(16, 40, true);
    for (const at of [0.2, 0.9, 1.6, 2.3]) if (passed(a, at)) {
      playNotes([[72, 76, 79], [74, 77, 81], [76, 79, 84], [72, 79, 84]][Math.floor(Math.random() * 4)], 0.14);
      pal.floaters.push({ icon: "note", x: 20 + Math.random() * 10, y: 26, life: 1.2 });
    }
  },
  drumkit:      a => {
    pose(50, 32 + (Math.floor(a.t * 6) % 2), false);
    for (let i = 0; i < 12; i++) if (passed(a, 0.2 + i * 0.22)) music.sfx(i % 3 === 2 ? "click" : "knock");
  },
  harpplay:     a => {
    pose(92, 44, false);
    for (const at of [0.2, 1.6]) if (passed(a, at)) playNotes([67, 71, 74, 79, 83, 86], 0.09, "sine", 0.06);
    if (Math.random() < 0.04) pal.floaters.push({ icon: "note", x: 104 + Math.random() * 8, y: 22, life: 1.2 });
  },
  fishfeed:     a => { pose(14, 46, true); if (passed(a, 0.3)) for (let i = 0; i < 8; i++) flakes.push({ x: 16 + Math.random() * 30, y: 8, life: 2.5 }); },
  tankwatch:    a => { pose(54, 34, false); if (Math.random() < 0.02) pal.floaters.push({ icon: "heart", x: 70, y: 30, life: 1.2 }); },
  stargaze:     a => pose(42, 32, false),
  starglobe:    a => pose(26, 44, true),
  armchairnap:  a => { pose(98, 32, true); if (Math.random() < 0.03) pal.floaters.push({ icon: "zzz", x: 112, y: 30, life: 1.5 }); },
  claw:         a => pose(82, 46, false),
  dancemat:     a => {
    const beat = Math.floor(a.t * 4);
    pose(104 + (beat % 2) * 3, 44 - (beat % 2) * 3, beat % 4 < 2);
    if (passed(a, beat / 4 + 0.01)) playNotes([[72], [76], [79], [76]][beat % 4], 0.1, "square", 0.03);
  },
  hotspring:    a => { pose(18, 50, false); if (Math.random() < 0.06) steamPuffs.push({ x: 8 + Math.random() * 34, y: 52, life: 1.4 }); },
  mudbath:      a => pose(56, 48, false),
  massage:      a => { pose(84, 26, false); if (Math.random() < 0.03) pal.floaters.push({ icon: "heart", x: 96, y: 22, life: 1.2 }); },
  steam:        a => { pose(108, 30, true); if (Math.random() < 0.12) steamPuffs.push({ x: 106 + Math.random() * 20, y: 30 + Math.random() * 20, life: 1.2 }); },
});

ICONS.note = { colors: { n: "#e8c860" }, rows: [
  "..nn",
  "..n.",
  "..n.",
  "nnn.",
  "nn..",
] };

const PREMIUM_SAY = {
  toyplay: () => "Out come the toys! A ball, a teddy and a squeaky duck.",
  rockinghorse: () => "Giddy up! The old rocking horse creaks happily.",
  trainset: () => "Choo choo! The little train goes round and round.",
  waterplants: () => "Splish splash. The plants look happier already.",
  berrypick: () => "Fresh strawberries, still warm from the sun. Yum!",
  sunchair: () => state.pet.name + " stretches out on the deck chair. So warm!",
  pianoplay: () => state.pet.name + " plays a little tune. Bravo!",
  drumkit: () => "Ba dum tss! That was loud.",
  harpplay: () => "The harp sounds like a waterfall of sparkles.",
  fishfeed: () => "Fish food! Everybody swims up for dinner.",
  tankwatch: () => state.pet.name + " watches the fish swim. Very relaxing.",
  stargaze: () => isNight() ? STAR_FACTS[Math.floor(Math.random() * STAR_FACTS.length)] : DAY_SKY[Math.floor(Math.random() * DAY_SKY.length)],
  starglobe: () => "Whirr! The globe stops at " + CONSTELLATIONS[Math.floor(Math.random() * CONSTELLATIONS.length)] + ".",
  armchairnap: () => state.pet.name + " curls up in the big armchair.",
  claw: () => "The claw grabs... a candy! It's in the fridge now.",
  dancemat: () => "Left, right, jump! " + state.pet.name + " is a dancing star.",
  hotspring: () => "Aaah, the hot spring. Warm and clean!",
  mudbath: () => "Squish! A mud bath is fun, but now " + state.pet.name + " needs a wash.",
  massage: () => "Mrs. Puddle gives the best massages. " + state.pet.name + " is so relaxed.",
  steam: () => "Puff puff, the steam room makes fur soft and clean.",
};

const STAR_FACTS = [
  "A shooting star! Quick, make a wish.",
  "The moon looks like a giant cookie tonight.",
  "Look, the Big Bear! Seven stars shaped like a saucepan.",
  "That red dot is a planet, not a star. It doesn't twinkle.",
  "Some of those stars are so far away their light left before the dinosaurs.",
  "Is that a lantern up there? No, it's a star winking at you.",
];
const DAY_SKY = [
  "It's too bright for stars. A pigeon waves at you instead.",
  "Only clouds in the daytime. One looks like a teapot!",
  "The sun is too bright, come back at night for the stars.",
];
const CONSTELLATIONS = ["the Great Waffle", "the Sleepy Fox", "the Lantern", "the Little Teapot", "the Hollow Tree", "the Dancing Raccoon"];

const OCTO_LINES = [
  "Octavia: Hello! I have eight arms, so I can wave eight times. Hi hi hi hi hi hi hi hi!",
  "Octavia: The yellow fish is called Biscuit. He thinks he's a shark.",
  "Octavia: I can change colour when I'm happy. Look, I'm pink now!",
  "Octavia: Don't tap the glass too hard, the snail is napping.",
  "Octavia: My favourite food? Fish flakes. Don't tell the fish.",
];
const PUDDLE_LINES = [
  "Mrs. Puddle: Welcome to Moonpetal spa, dear. Shoes off, please. Oh, you have paws.",
  "Mrs. Puddle: The hot spring is fed by a warm stream under the Hollow Wood.",
  "Mrs. Puddle: Mud is good for the fur. Then a hot spring to wash it off!",
  "Mrs. Puddle: Relax, breathe in... and croak out. Ribbit.",
  "Mrs. Puddle: I've given massages to bears, foxes and once a very nervous hedgehog.",
];

// after the thing is paid for and started, from outsideWork in game.js
function premiumDone(kind) {
  if (PREMIUM_SAY[kind]) toast(PREMIUM_SAY[kind]());
}

function premiumAct(kind) {
  if (outsideBusy() || busy || pal.anim) return;
  outsideWork(kind);
}

let flakes = [];
let steamPuffs = [];
let fishScare = 0;
let globeSpin = 0;

function updatePremium(dt) {
  if (outsideAct) outsideAct.dt = dt;
  flakes = flakes.filter(f => (f.life -= dt) > 0);
  for (const f of flakes) f.y = Math.min(40, f.y + 10 * dt);
  steamPuffs = steamPuffs.filter(s => (s.life -= dt) > 0);
  for (const s of steamPuffs) s.y -= 10 * dt;
  fishScare = Math.max(0, fishScare - dt);
  globeSpin = Math.max(0, globeSpin - dt);
  if (room === "aquarium") updateFish(dt);
}

// the things you can tap in each premium room are props, like the curtains and the clock
Object.assign(PROPS, {
  attic: [
    { id: "toybox", box: { x: 6, y: 36, w: 24, h: 16 }, draw() {}, tap: () => premiumAct("toyplay") },
    { id: "horse", box: { x: 40, y: 28, w: 24, h: 24 }, draw() {}, tap: () => premiumAct("rockinghorse") },
    { id: "train", box: { x: 86, y: 52, w: 38, h: 16 }, draw() {}, tap: () => premiumAct("trainset") },
    { id: "trunk", box: { x: 104, y: 34, w: 22, h: 18 }, draw() {}, tap: () => { openBox("wardrobe-box"); fillWardrobe(); } },
  ],
  greenhouse: [
    { id: "shelf", box: { x: 2, y: 18, w: 28, h: 34 }, draw() {}, tap: () => premiumAct("waterplants") },
    { id: "berries", box: { x: 40, y: 40, w: 40, h: 14 }, draw() {}, tap: () => premiumAct("berrypick") },
    { id: "chair", box: { x: 92, y: 34, w: 32, h: 20 }, draw() {}, tap: () => premiumAct("sunchair") },
  ],
  musicroom: [
    { id: "piano", box: { x: 2, y: 20, w: 34, h: 32 }, draw() {}, tap: () => premiumAct("pianoplay") },
    { id: "drums", box: { x: 44, y: 30, w: 34, h: 22 }, draw() {}, tap: () => premiumAct("drumkit") },
    { id: "harp", box: { x: 106, y: 12, w: 18, h: 40 }, draw() {}, tap: () => premiumAct("harpplay") },
  ],
  aquarium: [
    { id: "tin", box: { x: 2, y: 36, w: 14, h: 16 }, draw() {}, tap: () => premiumAct("fishfeed") },
    { id: "octopus", box: { x: 98, y: 28, w: 18, h: 16 }, draw() {},
      tap: () => { toast(OCTO_LINES[Math.floor(Math.random() * OCTO_LINES.length)]); music.sfx("pop"); } },
    { id: "bench", box: { x: 44, y: 46, w: 40, h: 10 }, draw() {}, tap: () => premiumAct("tankwatch") },
    { id: "glass", box: { x: 18, y: 4, w: 102, h: 38 }, draw() {}, tap: () => { fishScare = 1.2; music.sfx("tick"); } },
    { light: () => ({ x: 64, y: 22, r: 70 }), box: { x: 0, y: 0, w: 0, h: 0 }, draw() {}, tap() {} },
  ],
  observatory: [
    { id: "telescope", box: { x: 40, y: 10, w: 34, h: 42 }, draw() {}, tap: () => premiumAct("stargaze") },
    { id: "globe", box: { x: 10, y: 28, w: 18, h: 24 }, draw() {}, tap: () => { globeSpin = 2.6; premiumAct("starglobe"); } },
    { id: "armchair", box: { x: 94, y: 30, w: 30, h: 22 }, draw() {}, tap: () => premiumAct("armchairnap") },
    { light: () => ({ x: 88, y: 26, r: 34 }), box: { x: 0, y: 0, w: 0, h: 0 }, draw() {}, tap() {} },
  ],
});

// the sky through a window, with the weather
function drawSky(ctx, x, y, w, h) {
  const night = isNight();
  paintSky(ctx, x, y, w, h, weatherNow() === "sunny" ? "#8ab0c0" : "#8e9aa0");
  if (night) {
    for (let i = 0; i < w * h / 40; i++) px(ctx, x + (i * 37 + 5) % w, y + (i * 23 + 3) % h, 1, 1, "#d8d0a8");
  } else if (sunGlow().power === 0) {
    px(ctx, x + w / 4, y + h / 3, 8, 2, "#d8dcd8");
    px(ctx, x + w / 4 + 2, y + h / 3 - 1, 4, 1, "#d8dcd8");
  }
  // the glass wall of the greenhouse is as big as the garden, so it gets the garden's weather.
  // smaller windows get the same slow flakes as the windows in the rest of the house
  if (w * h >= 2000) return drawWeather(ctx, { x, y, w, h });
  const weather = weatherNow();
  if (weather !== "rain" && weather !== "snow") return;
  const rain = weather === "rain";
  const t = performance.now() / 1000;
  for (let i = 0; i < Math.max(7, Math.round(w * h / 40)); i++) {
    const fx = Math.abs(i * 7 + (rain ? 0 : Math.round(Math.sin(t + i)))) % w;
    const fy = Math.floor((i * 5 + t * (rain ? 18 : 5)) % (h - 1));
    px(ctx, x + fx, y + fy, 1, rain ? 2 : 1, rain ? "#a8bccc" : "#f4f0ec");
  }
}

function drawPremiumRoom(ctx, id, decor) {
  ({ attic: drawAttic, greenhouse: drawGreenhouse, musicroom: drawMusicRoom, aquarium: drawAquarium, observatory: drawObservatory })[id](ctx, decor);
}

function drawAttic(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, FLOOR_Y, "#6e5038");
    for (let x = 0; x < 128; x += 9) px(ctx, x, 0, 1, FLOOR_Y, "#5a3e2a");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, FLOOR_Y, 128, 22, "#5a3e28");
    for (let y = FLOOR_Y + 5; y < 72; y += 5) px(ctx, 0, y, 128, 1, "#4a3020");
  }
  // the roof slopes down on both sides
  for (let i = 0; i < 30; i++) {
    px(ctx, 0, i, 30 - i, 1, "#3e2a1a");
    px(ctx, 98 + i, i, 30 - i, 1, "#3e2a1a");
  }
  px(ctx, 0, 30, 2, 20, "#3e2a1a");
  px(ctx, 126, 30, 2, 20, "#3e2a1a");
  px(ctx, 30, 0, 68, 3, "#4a3220");
  // the round window
  drawWindowSky(ctx, 58, 6, 14, 14);
  px(ctx, 56, 4, 18, 2, "#3e2a1a"); px(ctx, 56, 20, 18, 2, "#3e2a1a");
  px(ctx, 56, 4, 2, 18, "#3e2a1a"); px(ctx, 72, 4, 2, 18, "#3e2a1a");
  px(ctx, 64, 6, 1, 14, "#3e2a1a"); px(ctx, 58, 13, 14, 1, "#3e2a1a");
  // bunting
  for (let i = 0; i < 8; i++) px(ctx, 32 + i * 8, 6 + (i % 2), 4, 3, ["#a8443a", "#c9a85a", "#6e8aa0", "#7a8a5e"][i % 4]);
  // toy box with toys peeking out
  px(ctx, 8, 40, 22, 12, "#8a5a3a");
  px(ctx, 8, 40, 22, 2, "#a0704a");
  px(ctx, 8, 46, 22, 1, "#6e4428");
  px(ctx, 17, 44, 4, 3, "#c9a85a");
  px(ctx, 11, 36, 5, 4, "#a8443a");
  px(ctx, 20, 35, 6, 5, "#a8703a");
  px(ctx, 20, 34, 2, 2, "#a8703a"); px(ctx, 24, 34, 2, 2, "#a8703a");
  px(ctx, 22, 37, 1, 1, "#1e1a18"); px(ctx, 24, 37, 1, 1, "#1e1a18");
  // the dress up trunk
  px(ctx, 106, 38, 20, 14, "#5e3a4e");
  px(ctx, 106, 36, 20, 3, "#7a4e64");
  px(ctx, 106, 43, 20, 1, "#c9a85a");
  px(ctx, 114, 42, 4, 4, "#c9a85a");
  px(ctx, 110, 35, 6, 2, "#ece4d8");
  // train track on the floor
  px(ctx, 90, 56, 32, 1, "#2e2018"); px(ctx, 90, 65, 32, 1, "#2e2018");
  px(ctx, 88, 57, 1, 8, "#2e2018"); px(ctx, 123, 57, 1, 8, "#2e2018");
  for (let x = 92; x < 122; x += 4) { px(ctx, x, 55, 1, 3, "#6e5438"); px(ctx, x, 64, 1, 3, "#6e5438"); }
}

// the parts of the attic that move: the rocking horse and the train
function drawAtticFront(ctx) {
  const a = outsideAct;
  const rock = a && a.kind === "rockinghorse" ? Math.sin(a.t * 5) : 0;
  const lift = Math.round(rock * 2);
  // the horse is drawn in front so your Pal sits on it
  const hx = 42;
  const hy = 38 + lift;
  px(ctx, hx + 2, hy + 12, 20, 2, "#6e4428");
  px(ctx, hx, hy + 13 - Math.round(rock * 2), 3, 2, "#6e4428");
  px(ctx, hx + 21, hy + 13 + Math.round(rock * 2), 3, 2, "#6e4428");
  px(ctx, hx + 5, hy + 8, 2, 5, "#d8cfc4"); px(ctx, hx + 17, hy + 8, 2, 5, "#d8cfc4");
  px(ctx, hx + 4, hy + 2, 16, 7, "#d8cfc4");
  px(ctx, hx + 7, hy + 2, 8, 2, "#a8443a");
  px(ctx, hx + 18, hy - 6, 6, 9, "#d8cfc4");
  px(ctx, hx + 22, hy - 3, 4, 4, "#d8cfc4");
  px(ctx, hx + 17, hy - 6, 2, 8, "#8a5a3a");
  px(ctx, hx + 21, hy - 4, 1, 1, "#1e1a18");
  px(ctx, hx + 2, hy + 3, 2, 4, "#8a5a3a");
  // the train goes round the track while you play with it
  const t = a && a.kind === "trainset" ? a.t * 18 : 0;
  const lap = 2 * 32 + 2 * 9;
  const along = (pos) => {
    const d = ((pos % lap) + lap) % lap;
    if (d < 32) return [88 + d, 54];
    if (d < 41) return [120, 54 + (d - 32)];
    if (d < 73) return [120 - (d - 41), 63];
    return [86, 63 - (d - 73)];
  };
  ["#a8443a", "#6e8aa0", "#c9a85a"].forEach((color, i) => {
    const [x, y] = along(t - i * 6);
    px(ctx, x, y - 1, 5, 4, color);
    px(ctx, x, y + 3, 1, 1, "#1e1a18"); px(ctx, x + 4, y + 3, 1, 1, "#1e1a18");
    if (i === 0) px(ctx, x + 1, y - 3, 2, 2, "#2e2a28");
  });
  if (a && a.kind === "trainset" && Math.floor(a.t * 4) % 2) {
    const [x, y] = along(t);
    px(ctx, x + 1, y - 6, 3, 2, "rgba(236,228,216,0.7)");
  }
}

function drawGreenhouse(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    drawSky(ctx, 0, 0, 128, 40);
    px(ctx, 0, 0, 128, 40, "rgba(120,160,130,0.25)");
    for (let x = 0; x < 128; x += 16) px(ctx, x, 0, 2, 40, "#4a3a28");
    for (let y = 0; y < 40; y += 13) px(ctx, 0, y, 128, 2, "#4a3a28");
    px(ctx, 0, 38, 128, 12, "#7a4a34");
    for (let y = 40; y < 50; y += 4)
      for (let x = (y % 8 === 0 ? 0 : 4); x < 128; x += 8) px(ctx, x, y, 1, 3, "#5e3424");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, FLOOR_Y, 128, 22, "#9a5a3e");
    for (let y = FLOOR_Y; y < 72; y += 6)
      for (let x = ((y - FLOOR_Y) / 6) % 2 ? 0 : 6; x < 128; x += 12) px(ctx, x, y, 6, 6, "#8a4e34");
  }
  // hanging plants
  for (const hx of [24, 104]) {
    px(ctx, hx + 2, 0, 1, 8, "#2e1e14");
    px(ctx, hx - 1, 8, 7, 4, "#8a4a30");
    px(ctx, hx - 3, 10, 2, 6, "#5e7040"); px(ctx, hx + 6, 10, 2, 8, "#5e7040"); px(ctx, hx + 1, 12, 2, 5, "#6e8044");
  }
  // shelf of pots
  px(ctx, 2, 18, 28, 34, "#5e4430");
  for (const sy of [28, 40, 50]) px(ctx, 2, sy, 28, 2, "#7a5a3a");
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 9;
      const y = 22 + row * 12 - (row === 2 ? 2 : 0);
      px(ctx, x + 1, y + 2, 6, 4, "#a8603e");
      px(ctx, x, y - 2, 8, 4, ["#5e7040", "#7a8a4e", "#6e5a8a"][(row + i) % 3]);
      if ((row + i) % 3 === 2) px(ctx, x + 3, y - 3, 2, 2, "#c9a85a");
    }
  }
  // strawberry bed
  px(ctx, 40, 44, 40, 10, "#6e4a30");
  px(ctx, 40, 44, 40, 2, "#8a6040");
  px(ctx, 42, 42, 36, 3, "#4a3020");
  for (let i = 0; i < 7; i++) {
    px(ctx, 43 + i * 5, 38, 4, 4, "#5e7040");
    if (i % 2 === 0) px(ctx, 44 + i * 5, 41, 2, 2, "#c0504a");
  }
  // deck chair
  px(ctx, 94, 44, 28, 3, "#a8443a");
  px(ctx, 94, 45, 28, 1, "#ece4d8");
  px(ctx, 116, 34, 4, 11, "#a8443a");
  px(ctx, 117, 36, 2, 1, "#ece4d8"); px(ctx, 117, 40, 2, 1, "#ece4d8");
  px(ctx, 96, 47, 2, 5, "#6e4428"); px(ctx, 118, 47, 2, 5, "#6e4428");
  // a watering can
  px(ctx, 32, 46, 6, 5, "#6e8a8a");
  px(ctx, 38, 46, 3, 1, "#6e8a8a");
}

function drawGreenhouseFront(ctx) {
  const a = outsideAct;
  const t = performance.now() / 1000;
  // a butterfly flies around
  const bx = Math.round(64 + Math.sin(t * 0.7) * 40);
  const by = Math.round(26 + Math.sin(t * 1.9) * 8);
  const flap = Math.floor(t * 8) % 2;
  px(ctx, bx, by, 1, 2, "#2e1e14");
  px(ctx, bx - 2, by - flap, 2, 2, "#c98a3a"); px(ctx, bx + 1, by - flap, 2, 2, "#c98a3a");
  if (a && a.kind === "waterplants") {
    px(ctx, pal.x - 4, pal.y + 8, 6, 5, "#6e8a8a");
    px(ctx, pal.x - 7, pal.y + 7, 3, 1, "#6e8a8a");
    for (let i = 0; i < 3; i++) px(ctx, pal.x - 8 - i, pal.y + 9 + ((Math.floor(a.t * 10) + i * 3) % 8), 1, 2, "#8aa8b8");
  }
}

function drawMusicRoom(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, FLOOR_Y, "#4e3448");
    for (let y = 6; y < 40; y += 12)
      for (let x = (y % 24 === 6 ? 6 : 14); x < 128; x += 16) {
        px(ctx, x + 1, y, 1, 4, "#634560");
        px(ctx, x - 1, y + 3, 2, 2, "#634560");
      }
    px(ctx, 0, 40, 128, 10, "#3e2838");
    px(ctx, 0, 40, 128, 1, "#c9a85a");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, FLOOR_Y, 128, 22, "#5a3a24");
    for (let y = FLOOR_Y + 6; y < 72; y += 6) px(ctx, 0, y, 128, 1, "#4a2e1c");
  }
  // framed sheet music
  px(ctx, 50, 8, 20, 14, "#c9a85a");
  px(ctx, 51, 9, 18, 12, "#ece4d8");
  for (let i = 0; i < 4; i++) px(ctx, 52, 11 + i * 3, 16, 1, "#8e8478");
  px(ctx, 55, 12, 2, 2, "#1e1a18"); px(ctx, 61, 14, 2, 2, "#1e1a18"); px(ctx, 65, 11, 2, 2, "#1e1a18");
  // upright piano
  px(ctx, 2, 22, 32, 30, "#2e1e18");
  px(ctx, 3, 23, 30, 2, "#4a3226");
  px(ctx, 2, 36, 32, 4, "#3e2a20");
  px(ctx, 3, 35, 30, 2, "#ece4d8");
  for (let x = 4; x < 33; x += 3) px(ctx, x, 35, 1, 1, "#1e1a18");
  px(ctx, 8, 27, 20, 6, "#4a3226");
  px(ctx, 12, 18, 3, 4, "#e8c860"); px(ctx, 13, 16, 1, 2, "#ece4d8");
  // drum kit
  px(ctx, 46, 40, 14, 12, "#a8443a");
  px(ctx, 46, 40, 14, 2, "#ece4d8");
  px(ctx, 52, 44, 3, 3, "#c9a85a");
  px(ctx, 62, 36, 10, 5, "#a8443a"); px(ctx, 62, 36, 10, 1, "#ece4d8");
  px(ctx, 66, 41, 1, 11, "#8e8478");
  px(ctx, 72, 30, 8, 1, "#c9a85a"); px(ctx, 75, 31, 1, 21, "#8e8478");
  // golden harp
  px(ctx, 108, 50, 14, 3, "#8a6a2a");
  px(ctx, 108, 14, 3, 37, "#c9a85a");
  for (let i = 0; i < 12; i++) px(ctx, 110 + i, 14 + i, 2, 1, "#c9a85a");
  px(ctx, 120, 25, 3, 26, "#c9a85a");
  for (let x = 111; x < 120; x += 2) px(ctx, x, 17 + (x - 111), 1, 33 - (x - 111), "#ece4d8");
}

function drawMusicFront(ctx) {
  const a = outsideAct;
  if (a && a.kind === "drumkit") {
    const hit = Math.floor(a.t * 6) % 2;
    px(ctx, pal.x + 14, pal.y + 6 + hit * 3, 6, 1, "#c8a878");
    px(ctx, 62, 36 + hit, 10, 1, "#ffffff");
  }
}

let fishSchool = [
  { x: 30, y: 14, v: 9, c: "#e8c860" }, { x: 70, y: 24, v: -7, c: "#c98a3a" }, { x: 96, y: 12, v: 6, c: "#6e8aa0" },
  { x: 50, y: 32, v: -10, c: "#c0504a" }, { x: 84, y: 30, v: 8, c: "#e8c860" }, { x: 40, y: 22, v: 5, c: "#a8a0c8" },
];

function drawAquarium(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, FLOOR_Y, "#3a3e46");
    for (let y = 0; y < FLOOR_Y; y += 8)
      for (let x = (y % 16 ? 0 : 6); x < 128; x += 12) px(ctx, x, y, 1, 8, "#30343c");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, FLOOR_Y, 128, 22, "#4a4e56");
    for (let y = FLOOR_Y + 7; y < 72; y += 7) px(ctx, 0, y, 128, 1, "#3e424a");
  }
  // the big tank
  px(ctx, 16, 2, 106, 42, "#2a2018");
  px(ctx, 18, 4, 102, 38, "#2e5a6a");
  px(ctx, 18, 4, 102, 3, "#3e6e7e");
  px(ctx, 18, 36, 102, 6, "#c8b080");
  for (let x = 20; x < 118; x += 7) px(ctx, x, 36, 3, 1, "#d8c090");
  // seaweed and a little castle
  const t = performance.now() / 1000;
  for (const sx of [26, 34, 88, 112]) {
    for (let i = 0; i < 12; i++) px(ctx, sx + Math.round(Math.sin(t * 1.5 + i * 0.5 + sx) * 1.2), 36 - i * 2, 2, 2, "#4e7a3a");
  }
  px(ctx, 60, 26, 14, 10, "#8e8478");
  px(ctx, 60, 24, 3, 2, "#8e8478"); px(ctx, 66, 24, 3, 2, "#8e8478"); px(ctx, 71, 24, 3, 2, "#8e8478");
  px(ctx, 65, 30, 4, 6, "#2a3a44");
  // fish
  const scared = fishScare > 0;
  for (const f of fishSchool) {
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    px(ctx, x, y, 6, 3, f.c);
    const tail = f.v > 0 ? x - 2 : x + 6;
    px(ctx, tail, y - 1 + (Math.floor(t * 6) % 2), 2, 4, f.c);
    px(ctx, f.v > 0 ? x + 4 : x + 1, y, 1, 1, "#1e1a18");
  }
  // food flakes
  for (const f of flakes) px(ctx, Math.round(f.x), Math.round(f.y), 1, 1, "#e8c890");
  // bubbles go up
  for (let i = 0; i < 6; i++) {
    const by = 34 - ((t * (8 + i) + i * 9) % 28);
    px(ctx, 30 + i * 15 + Math.round(Math.sin(t * 3 + i)), Math.round(by), 1, 1, scared ? "#ffffff" : "#8ab8c8");
  }
  // the octopus in the corner
  const bob = Math.round(Math.sin(t * 2));
  const octo = scared ? "#c45a6a" : "#a8608a";
  px(ctx, 100, 28 + bob, 12, 8, octo);
  px(ctx, 102, 26 + bob, 8, 2, octo);
  for (let i = 0; i < 4; i++) px(ctx, 100 + i * 3, 36 + bob, 2, 4 - (i % 2), octo);
  px(ctx, 103, 30 + bob, 2, 2, "#ece4d8"); px(ctx, 108, 30 + bob, 2, 2, "#ece4d8");
  px(ctx, 104, 31 + bob, 1, 1, "#1e1a18"); px(ctx, 109, 31 + bob, 1, 1, "#1e1a18");
  // glass shine
  px(ctx, 22, 8, 1, 10, "rgba(236,228,216,0.35)");
  px(ctx, 24, 8, 1, 5, "rgba(236,228,216,0.35)");
  // fish food tin on a stand
  px(ctx, 4, 44, 10, 8, "#5e4430");
  px(ctx, 5, 38, 8, 6, "#c98a3a");
  px(ctx, 5, 38, 8, 1, "#e8c860");
  px(ctx, 7, 40, 4, 2, "#ece4d8");
  // the bench
  px(ctx, 44, 48, 40, 3, "#6e4a30");
  px(ctx, 44, 48, 40, 1, "#8a6040");
  px(ctx, 46, 51, 2, 5, "#4a3020"); px(ctx, 80, 51, 2, 5, "#4a3020");
}

function updateFish(dt) {
  for (const f of fishSchool) {
    let speed = f.v * (fishScare > 0 ? 3 : 1);
    if (flakes.length) {
      const target = flakes[0];
      f.y += Math.sign(target.y - f.y) * 6 * dt;
      if (Math.sign(target.x - f.x) !== Math.sign(f.v)) f.v = -f.v;
      speed = f.v * 1.5;
    } else {
      f.y += Math.sin(performance.now() / 1000 + f.x) * 2 * dt;
    }
    f.x += speed * dt;
    if (f.x < 22 || f.x > 112) {
      f.v = -f.v;
      f.x = clamp(f.x, 22, 112);
    }
    f.y = clamp(f.y, 9, 33);
  }
}

function drawObservatory(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, FLOOR_Y, "#2e2838");
    for (const rx of [12, 34, 94, 116]) px(ctx, rx, 0, 2, FLOOR_Y, "#3e3648");
    px(ctx, 0, 44, 128, 6, "#3a2a20");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, FLOOR_Y, 128, 22, "#4a3426");
    for (let y = FLOOR_Y + 6; y < 72; y += 6) px(ctx, 0, y, 128, 1, "#3e2a1e");
    // a compass star on the floor
    px(ctx, 58, 60, 12, 1, "#c9a85a"); px(ctx, 63, 55, 2, 12, "#c9a85a");
    px(ctx, 61, 58, 6, 5, "#8a6a2a");
  }
  // the opening in the dome
  drawSky(ctx, 48, 0, 32, 26);
  px(ctx, 46, 0, 2, 28, "#c9a85a"); px(ctx, 80, 0, 2, 28, "#c9a85a");
  px(ctx, 46, 26, 36, 2, "#c9a85a");
  if (isNight()) {
    px(ctx, 70, 4, 5, 5, "#e8dca8");
    px(ctx, 69, 5, 1, 3, "#e8dca8");
  }
  // star map on the wall
  px(ctx, 92, 6, 26, 18, "#1e2236");
  px(ctx, 91, 5, 28, 1, "#c9a85a"); px(ctx, 91, 24, 28, 1, "#c9a85a");
  for (const [sx, sy] of [[96, 10], [101, 14], [106, 11], [111, 17], [114, 9], [99, 20]]) px(ctx, sx, sy, 1, 1, "#e8dca8");
  for (let i = 0; i < 5; i++) px(ctx, 96 + i * 2, 10 + i, 1, 1, "#6e6a8a");
  // the telescope
  px(ctx, 54, 44, 10, 3, "#5e4430");
  px(ctx, 56, 34, 2, 10, "#8a6a2a"); px(ctx, 60, 34, 2, 10, "#8a6a2a");
  for (let i = 0; i < 16; i++) px(ctx, 50 + i, 30 - i, 6, 4, i < 2 ? "#8a6a2a" : "#c9a85a");
  px(ctx, 64, 13, 8, 5, "#8a6a2a");
  // the armchair
  px(ctx, 96, 36, 26, 16, "#6e3a3a");
  px(ctx, 98, 30, 22, 8, "#7e4a4a");
  px(ctx, 96, 40, 4, 10, "#5a2e2e"); px(ctx, 118, 40, 4, 10, "#5a2e2e");
  px(ctx, 100, 42, 18, 3, "#8a5656");
  // reading lamp
  px(ctx, 86, 30, 1, 22, "#2e1e14");
  px(ctx, 83, 26, 7, 4, "#c9a85a");
  px(ctx, 84, 51, 5, 1, "#2e1e14");
}

function drawObservatoryFront(ctx) {
  // the star globe spins when you tap it
  const turn = globeSpin > 0 ? Math.floor(performance.now() / 80) : Math.floor(performance.now() / 1500);
  px(ctx, 18, 44, 2, 8, "#5e4430");
  px(ctx, 14, 51, 10, 2, "#5e4430");
  px(ctx, 12, 30, 14, 14, "#1e2236");
  px(ctx, 13, 29, 12, 1, "#1e2236"); px(ctx, 13, 44, 12, 1, "#1e2236");
  px(ctx, 11, 31, 1, 12, "#8a6a2a"); px(ctx, 26, 31, 1, 12, "#8a6a2a");
  for (let i = 0; i < 6; i++) {
    const sx = 13 + ((i * 5 + turn) % 12);
    px(ctx, sx, 32 + i * 2, 1, 1, "#e8dca8");
  }
  const a = outsideAct;
  if (a && a.kind === "stargaze" && Math.random() < 0.05) pal.floaters.push({ icon: "heart", x: 70, y: 12, life: 1 });
}

function drawPremiumFront(ctx) {
  if (room === "attic") drawAtticFront(ctx);
  if (room === "greenhouse") drawGreenhouseFront(ctx);
  if (room === "musicroom") drawMusicFront(ctx);
  if (room === "observatory") drawObservatoryFront(ctx);
  if (room === "arcade") drawArcadeFront(ctx);
  if (room === "spa") drawSpaFront(ctx);
}

// ---------- the buildings on the Map ----------

for (const id of PREMIUM_BUILDINGS) {
  const p = PREMIUM[id];
  PLACES[id] = { name: p.name, hint: p.hint, tune: p.tune, travel: p.travel, group: id };
  PLACE_ORDER[id] = [id];
}

const ARCADE = {
  snack:  { x: 4,  y: 12, w: 16, h: 38 },
  bubble: { x: 22, y: 12, w: 16, h: 38 },
  pairs:  { x: 40, y: 12, w: 16, h: 38 },
  dash:   { x: 58, y: 12, w: 16, h: 38 },
  claw:   { x: 80, y: 8,  w: 22, h: 44 },
  mat:    { x: 102, y: 52, w: 24, h: 16 },
};

const SPA = {
  spring:  { x: 2,  y: 50, w: 44, h: 18 },
  mud:     { x: 48, y: 52, w: 26, h: 14 },
  table:   { x: 78, y: 34, w: 30, h: 16 },
  steam:   { x: 110, y: 10, w: 18, h: 42 },
  lily:    { x: 56, y: 20, w: 14, h: 16 },
};

function premiumBoxes(id) {
  return { arcade: ARCADE, spa: SPA }[id] || null;
}

function premiumPointerDown(x, y) {
  const doIt = kind => (premiumAct(kind), true);
  if (room === "arcade") {
    for (const game of ["snack", "bubble", "pairs", "dash"]) {
      if (inBox(x, y, ARCADE[game])) {
        askToPlay(game);
        return true;
      }
    }
    if (inBox(x, y, ARCADE.claw)) return doIt("claw");
    if (inBox(x, y, ARCADE.mat)) return doIt("dancemat");
  } else if (room === "spa") {
    if (inBox(x, y, SPA.lily)) {
      toast(PUDDLE_LINES[Math.floor(Math.random() * PUDDLE_LINES.length)]);
      music.sfx("pop");
      return true;
    }
    if (inBox(x, y, SPA.spring)) return doIt("hotspring");
    if (inBox(x, y, SPA.mud)) return doIt("mudbath");
    if (inBox(x, y, SPA.table)) return doIt("massage");
    if (inBox(x, y, SPA.steam)) return doIt("steam");
  }
  return false;
}

const CABINET_COLORS = { snack: "#a8443a", bubble: "#6e8aa0", pairs: "#c9a85a", dash: "#7a8a5e" };

function drawArcade(ctx) {
  const t = performance.now() / 1000;
  px(ctx, 0, 0, 128, 46, "#241a2e");
  for (let y = 4; y < 44; y += 8) for (let x = (y % 16 === 4 ? 2 : 6); x < 128; x += 8) px(ctx, x, y, 1, 1, "#3a2c48");
  // neon strips that blink
  const on = Math.floor(t * 2) % 2;
  px(ctx, 0, 4, 128, 1, on ? "#c45a8a" : "#8a3a62");
  px(ctx, 0, 44, 128, 2, on ? "#5ab0a8" : "#3a7a74");
  // floor
  for (let y = 46; y < 72; y += 6)
    for (let x = 0; x < 128; x += 6) px(ctx, x, y, 6, 6, (x + y) % 12 === 4 ? "#2e2438" : "#3e3048");
  // the sign
  px(ctx, 84, 0, 40, 6, "#2e1e3a");
  for (let i = 0; i < 9; i++) px(ctx, 87 + i * 4, 2, 2, 2, i % 2 === on ? "#e8c860" : "#c45a8a");
  // game machines, one for each game
  for (const game of ["snack", "bubble", "pairs", "dash"]) {
    const b = ARCADE[game];
    px(ctx, b.x, b.y, b.w, b.h, "#1e1a24");
    px(ctx, b.x + 1, b.y + 1, b.w - 2, 4, CABINET_COLORS[game]);
    px(ctx, b.x + 2, b.y + 8, b.w - 4, 12, "#0e1418");
    // a tiny game on each screen
    const k = Math.floor(t * 3 + b.x);
    px(ctx, b.x + 3 + (k % 9), b.y + 10 + (k % 4), 2, 2, CABINET_COLORS[game]);
    px(ctx, b.x + 5, b.y + 17, 4, 2, "#e6cfa8");
    px(ctx, b.x + 2, b.y + 22, b.w - 4, 6, "#3e3048");
    px(ctx, b.x + 4, b.y + 23, 2, 3, "#2e2a28"); px(ctx, b.x + 4, b.y + 22, 2, 1, "#c0504a");
    px(ctx, b.x + 9, b.y + 24, 2, 2, "#e8c860"); px(ctx, b.x + 12, b.y + 24, 2, 2, "#5ab0a8");
    px(ctx, b.x + 2, b.y + 30, b.w - 4, 8, CABINET_COLORS[game]);
  }
  // the claw machine
  const c = ARCADE.claw;
  px(ctx, c.x, c.y, c.w, c.h, "#c45a8a");
  px(ctx, c.x + 2, c.y + 4, c.w - 4, 24, "rgba(140,180,190,0.45)");
  px(ctx, c.x + 2, c.y + 22, c.w - 4, 6, "#e8c860");
  for (let i = 0; i < 5; i++) px(ctx, c.x + 3 + i * 3, c.y + 20 + (i % 2), 3, 3, ["#a8443a", "#6e8aa0", "#e8c860", "#7a8a5e", "#c98a3a"][i]);
  px(ctx, c.x + 2, c.y + 30, c.w - 4, 8, "#8a3a62");
  px(ctx, c.x + 15, c.y + 32, 3, 3, "#e8c860");
}

function drawArcadeFront(ctx) {
  const a = outsideAct;
  const c = ARCADE.claw;
  // the claw goes down and comes back up with a candy
  let drop = 0;
  if (a && a.kind === "claw") {
    const k = a.t / a.length;
    drop = Math.round((k < 0.5 ? k * 2 : (1 - k) * 2) * 13);
  }
  px(ctx, c.x + 10, c.y + 4, 1, 3 + drop, "#c8c0b4");
  px(ctx, c.x + 8, c.y + 7 + drop, 5, 1, "#c8c0b4");
  px(ctx, c.x + 8, c.y + 8 + drop, 1, 2, "#c8c0b4"); px(ctx, c.x + 12, c.y + 8 + drop, 1, 2, "#c8c0b4");
  if (a && a.kind === "claw" && a.t > a.length / 2) px(ctx, c.x + 9, c.y + 9 + drop, 3, 3, "#e8c860");
  // the dance mat lights up in time
  const m = ARCADE.mat;
  const beat = a && a.kind === "dancemat" ? Math.floor(a.t * 4) % 4 : -1;
  px(ctx, m.x, m.y + 8, m.w, 6, "#2e2438");
  for (let i = 0; i < 4; i++) {
    const lit = i === beat || (beat < 0 && Math.floor(performance.now() / 700) % 4 === i);
    px(ctx, m.x + 1 + i * 6, m.y + 9, 5, 4, lit ? ["#c45a8a", "#5ab0a8", "#e8c860", "#7aa060"][i] : "#4e4060");
  }
}

function drawSpa(ctx) {
  const t = performance.now() / 1000;
  px(ctx, 0, 0, 128, 46, "#8a9a8a");
  px(ctx, 0, 30, 128, 16, "#7a8a7a");
  for (let x = 0; x < 128; x += 10) px(ctx, x, 30, 1, 16, "#6a7a6a");
  // round window with the weather
  drawWindowSky(ctx, 22, 6, 16, 16);
  px(ctx, 20, 4, 20, 2, "#5e4430"); px(ctx, 20, 22, 20, 2, "#5e4430");
  px(ctx, 20, 4, 2, 20, "#5e4430"); px(ctx, 38, 4, 2, 20, "#5e4430");
  px(ctx, 29, 6, 2, 16, "#5e4430");
  // paper lanterns
  for (const lx of [8, 48, 92]) {
    px(ctx, lx + 3, 0, 1, 4, "#2e1e14");
    px(ctx, lx, 4, 7, 8, "#e8b878");
    px(ctx, lx + 1, 6, 5, 1, "#c9884a"); px(ctx, lx + 1, 9, 5, 1, "#c9884a");
  }
  // wooden deck
  px(ctx, 0, 46, 128, 26, "#8a6a4a");
  for (let y = 51; y < 72; y += 5) px(ctx, 0, y, 128, 1, "#6e5438");
  // the hot spring, with stones round it
  const s = SPA.spring;
  px(ctx, s.x, s.y + 2, s.w, s.h - 2, "#6e6a62");
  px(ctx, s.x + 3, s.y + 4, s.w - 6, s.h - 7, "#5a9aa0");
  px(ctx, s.x + 3, s.y + 4, s.w - 6, 1, "#8ac0c0");
  for (let i = 0; i < 6; i++) px(ctx, s.x + 2 + i * 7, s.y + 1 + (i % 2), 6, 3, "#8e8478");
  // mud bath tub
  const m = SPA.mud;
  px(ctx, m.x, m.y + 2, m.w, m.h - 2, "#5e4430");
  px(ctx, m.x + 2, m.y + 4, m.w - 4, 5, "#6e4a2e");
  for (let i = 0; i < 3; i++) if (Math.floor(t * 2 + i) % 3 === 0) px(ctx, m.x + 5 + i * 7, m.y + 4, 2, 1, "#8a6444");
  // the massage table with a flower
  const tb = SPA.table;
  px(ctx, tb.x, tb.y + 8, tb.w, 4, "#ece4d8");
  px(ctx, tb.x, tb.y + 11, tb.w, 1, "#c8c0b4");
  px(ctx, tb.x + 2, tb.y + 12, 2, 6, "#6e5438"); px(ctx, tb.x + tb.w - 4, tb.y + 12, 2, 6, "#6e5438");
  px(ctx, tb.x + 24, tb.y + 6, 4, 2, "#c98a9a");
  // steam room door
  const d = SPA.steam;
  px(ctx, d.x, d.y, d.w, d.h, "#6e5438");
  px(ctx, d.x + 2, d.y + 2, d.w - 2, d.h - 2, "#8a6a4a");
  px(ctx, d.x + 5, d.y + 6, 10, 8, "rgba(236,228,216,0.6)");
  px(ctx, d.x + 4, d.y + 24, 2, 3, "#c9a85a");
  // a counter with Mrs. Puddle the frog
  px(ctx, 50, 34, 26, 12, "#6e5438");
  px(ctx, 50, 34, 26, 2, "#8a6a4a");
  const l = SPA.lily;
  const blink = Math.floor(t * 0.5) % 6 === 0;
  px(ctx, l.x + 1, l.y + 6, 12, 8, "#6e8a44");
  px(ctx, l.x + 2, l.y + 3, 4, 4, "#6e8a44"); px(ctx, l.x + 8, l.y + 3, 4, 4, "#6e8a44");
  px(ctx, l.x + 3, l.y + 4, 2, blink ? 1 : 2, "#1e1a18"); px(ctx, l.x + 9, l.y + 4, 2, blink ? 1 : 2, "#1e1a18");
  px(ctx, l.x + 4, l.y + 10, 6, 1, "#3e4a2a");
  px(ctx, l.x + 1, l.y + 2, 4, 2, "#ece4d8");
  px(ctx, 72, 30, 3, 4, "#c98a9a");
  // plants
  for (const px0 of [100, 2]) {
    px(ctx, px0 + 2, 38, 6, 8, "#8a4a30");
    px(ctx, px0, 30, 10, 8, "#5e7040");
    px(ctx, px0 + 3, 26, 4, 4, "#6e8044");
  }
}

function drawSpaFront(ctx) {
  const a = outsideAct;
  const s = SPA.spring;
  // the water and the mud cover your Pal's legs
  if (a && a.kind === "hotspring") {
    px(ctx, Math.round(pal.x) - 2, s.y + 6, 24, 9, "rgba(90,154,160,0.9)");
    px(ctx, Math.round(pal.x) - 2, s.y + 6, 24, 1, "#8ac0c0");
  }
  if (a && a.kind === "mudbath") {
    const m = SPA.mud;
    px(ctx, m.x + 1, m.y + 4, m.w - 2, 10, "#6e4a2e");
    px(ctx, m.x, m.y + 8, m.w, 6, "#5e4430");
    if (Math.floor(a.t * 3) % 2) px(ctx, m.x + 10, m.y + 3, 3, 2, "#8a6444");
  }
  if (a && a.kind === "massage") {
    const k = Math.floor(a.t * 4) % 2;
    px(ctx, pal.x + 6 + k * 4, pal.y + 2, 4, 3, "#6e8a44");
  }
  for (const p of steamPuffs) {
    px(ctx, Math.round(p.x), Math.round(p.y), 2, 1, "rgba(244,240,232," + Math.min(0.5, p.life / 3) + ")");
  }
  if (Math.random() < 0.04) steamPuffs.push({ x: s.x + 6 + Math.random() * (s.w - 12), y: s.y + 4, life: 1.6 });
}

Object.assign(PLACE_DRAW, {
  arcade: [drawArcade, drawPremiumFront],
  spa: [drawSpa, drawPremiumFront],
});

TUNES.arcade = {
  beat: 0.18, lead: "square", volume: 0.03, bass: [45, 45, 41, 43],
  notes: [
    [69, 1], [72, 1], [76, 1], [72, 1], [81, 2], [79, 2],
    [76, 1], [77, 1], [76, 1], [74, 1], [72, 2], [0, 2],
    [69, 1], [72, 1], [76, 1], [79, 1], [81, 1], [84, 1], [81, 2],
    [79, 1], [76, 1], [74, 1], [76, 1], [69, 3], [0, 1],
  ],
};

TUNES.spa = {
  beat: 0.55, lead: "sine", volume: 0.06, bass: [41, 48, 45, 43],
  notes: [
    [65, 2], [69, 2], [72, 3], [0, 1], [74, 2], [72, 2], [69, 4],
    [67, 2], [70, 2], [74, 3], [0, 1], [72, 2], [69, 2], [65, 4],
  ],
};

// ---------- on the Map, below the town ----------

Object.assign(MAP_SPOTS, {
  spa:    { x: 12, y: 76, w: 32, h: 20 },
  arcade: { x: 84, y: 76, w: 32, h: 20 },
});

function drawPremiumMap(ctx) {
  // the grass and the lower street are drawn with the rest of the map in js/places.js
  for (const id of PREMIUM_BUILDINGS) {
    const s = MAP_SPOTS[id];
    const open = hasPlace(id);
    if (id === "spa") {
      px(ctx, s.x + 3, s.y + 6, 26, 11, open ? "#8a9a8a" : "#6a6a62");
      for (let i = 0; i < 5; i++) px(ctx, s.x + 1 + i, s.y + 5 - i, 30 - i * 2, 1, open ? "#5e4430" : "#4a4440");
      px(ctx, s.x + 13, s.y + 10, 6, 7, "#4a3220");
      px(ctx, s.x + 6, s.y + 9, 4, 4, open ? "#e8b878" : "#5a5650");
      px(ctx, s.x + 22, s.y + 9, 4, 4, open ? "#e8b878" : "#5a5650");
    } else {
      px(ctx, s.x + 3, s.y + 5, 26, 12, open ? "#3e2c4e" : "#5a565e");
      px(ctx, s.x + 3, s.y + 3, 26, 3, open ? (Math.floor(performance.now() / 500) % 2 ? "#c45a8a" : "#5ab0a8") : "#4a4650");
      px(ctx, s.x + 13, s.y + 10, 6, 7, "#1e1a24");
      px(ctx, s.x + 6, s.y + 8, 5, 4, open ? "#e8c860" : "#6a666e");
      px(ctx, s.x + 21, s.y + 8, 5, 4, open ? "#5ab0a8" : "#6a666e");
    }
    if (!open) drawPadlock(ctx, s.x + 26, s.y + 1);
  }
}

function drawPadlock(ctx, x, y) {
  px(ctx, x + 1, y, 4, 1, "#c8c0b4");
  px(ctx, x, y + 1, 1, 3, "#c8c0b4"); px(ctx, x + 5, y + 1, 1, 3, "#c8c0b4");
  px(ctx, x - 1, y + 3, 8, 6, "#c9a85a");
  px(ctx, x + 2, y + 5, 2, 2, "#4a3220");
}

// the house's last room gets a locked arrow while there are rooms left to unlock
function drawLockedRoomArrow(ctx) {
  if (PLACES[room] || !lockedRooms().length) return;
  const order = homeOrder();
  if (order.indexOf(room) !== order.length - 1) return;
  drawPadlock(ctx, 119, 31);
}

// ---------- the window to see and unlock them ----------

let premiumConfirm = null;

function fillPremium() {
  const box = $("premium-list");
  box.innerHTML = "";
  const level = levelFromXp(state.pet.xp);
  for (const id of shopOrder(Object.keys(PREMIUM), id => PREMIUM[id].price, id => level < PREMIUM[id].level)) {
    const p = PREMIUM[id];
    const owned = hasPlace(id);
    const card = document.createElement("div");
    card.className = "skin-card premium-card treasure" + (owned ? " picked" : "");
    const small = document.createElement("canvas");
    small.width = 128;
    small.height = 72;
    const c = small.getContext("2d");
    if (p.home) drawPremiumRoom(c, id, decorFor(state.pet, id));
    else PLACE_DRAW[id][0](c);
    if (!owned) {
      c.fillStyle = "rgba(30, 18, 10, 0.45)";
      c.fillRect(0, 0, 128, 72);
      drawPadlock(c, 60, 28);
    }
    const title = document.createElement("div");
    title.className = "premium-name";
    title.textContent = p.name;
    const where = document.createElement("div");
    where.className = "treasure-tag";
    where.textContent = p.home ? "Room for your house" : "Building on the Map";
    const about = document.createElement("p");
    about.className = "small";
    about.textContent = p.about;
    const button = document.createElement("button");
    const locked = level < p.level;
    if (owned) {
      button.textContent = p.home ? "Go there" : "Walk there";
      button.onclick = () => goToPremium(id);
    } else if (locked) {
      button.textContent = "Unlocks at level " + p.level + " (" + p.price + " Sparkles)";
      button.disabled = true;
    } else {
      button.textContent = premiumConfirm === id ? "Sure? Tap again to pay " + p.price : "Unlock for " + p.price + " Sparkles";
      button.disabled = state.pet.sparkles < p.price;
      if (button.disabled) button.textContent = "Save up " + p.price + " Sparkles";
      button.onclick = () => unlockPremium(id);
    }
    card.append(small, title, where, about, button);
    box.append(card);
  }
}

async function unlockPremium(id) {
  // a big price, so the first tap only asks
  if (premiumConfirm !== id) {
    premiumConfirm = id;
    fillPremium();
    setTimeout(() => {
      if (premiumConfirm === id) {
        premiumConfirm = null;
        if (!$("premium-box").classList.contains("hidden")) fillPremium();
      }
    }, 4000);
    return;
  }
  premiumConfirm = null;
  const result = await act(() => backend.buyItem(id));
  if (!result) return fillPremium();
  state = result;
  refreshPanel();
  music.sfx("chime");
  const p = PREMIUM[id];
  filmThenPopup("unlock", { id }, p.name + " unlocked!", p.home
    ? "It's yours! Walk right from the bedroom to get there, it has its own wallpaper, floor and furniture spots in the Shop."
    : "It's yours! Find it on the Map, at the bottom.", state.pet.skin, "heart");
  goToPremium(id, true);
}

function goToPremium(id, keepPopup = false) {
  if (!keepPopup) closeBoxes();
  else $("premium-box").classList.add("hidden");
  if (PREMIUM[id].home) {
    if (PLACES[room]) travel("garden");
    else goToRoom(id);
  } else {
    travel(id);
  }
}
