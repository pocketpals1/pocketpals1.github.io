// More screens for the town places, you walk through them with the arrows like the park.
// Each screen is one entry in TOWN_SCREENS: where it goes, its picture and the things you can tap.
// The order here is the walking order, inside rooms first and outside last.
// entrance: true makes it the first screen, where you arrive from the Map.
// A thing is { box, act } for something your Pal does (numbers in SCREEN_ACTS) or { box, tap } for anything else.
// To add a screen: add an entry here, its acts below, and the acts in a new sql file (outside_things)
// The numbers in SCREEN_ACTS are in sql/021_town_screens.sql too, change both!

const TOWN_SCREENS = {
  cafe_kitchen: {
    group: "cafe", name: "Café kitchen", start: { x: 70, y: 48 },
    hint: "Bake cookies in the big oven, stir the mixing bowl or help with the dishes for a few Sparkles.",
    things: {
      oven:   { box: { x: 10, y: 12, w: 28, h: 38 }, act: "bake" },
      bowl:   { box: { x: 46, y: 28, w: 30, h: 22 }, act: "mix" },
      sink:   { box: { x: 88, y: 20, w: 30, h: 28 }, act: "dishes" },
    },
  },
  cafe_terrace: {
    group: "cafe", name: "Café terrace", outdoor: true, start: { x: 56, y: 46 },
    hint: "Sit at the sunny table, get a lemonade from the stand or feed the sparrows some crumbs.",
    things: {
      table:     { box: { x: 8,  y: 18, w: 30, h: 48 }, act: "terrace" },
      lemonade:  { box: { x: 90, y: 16, w: 30, h: 36 }, act: "lemonade" },
      sparrows:  { box: { x: 44, y: 60, w: 44, h: 12 }, act: "sparrows" },
    },
  },
  salon_spa: {
    group: "salon", name: "Paw spa", start: { x: 66, y: 48 },
    hint: "Soak your paws in the warm tub, relax with a cucumber mask or get your claws painted.",
    things: {
      soak:   { box: { x: 8,  y: 44, w: 32, h: 22 }, act: "pawsoak" },
      mask:   { box: { x: 44, y: 22, w: 40, h: 30 }, act: "facemask" },
      nails:  { box: { x: 90, y: 26, w: 30, h: 24 }, act: "nails" },
    },
  },
  salon_bows: {
    group: "salon", name: "Ribbon bar", start: { x: 40, y: 48 },
    hint: "Pick a bow from the ribbon wall, try the glitter spray or a puff of perfume.",
    things: {
      ribbons: { box: { x: 10, y: 4,  w: 40, h: 36 }, act: "bow" },
      glitter: { box: { x: 58, y: 14, w: 20, h: 32 }, act: "glitter" },
      perfume: { box: { x: 88, y: 22, w: 32, h: 26 }, act: "perfume" },
    },
  },
  library_kids: {
    group: "library", name: "Story corner", start: { x: 74, y: 48 },
    hint: "Watch a puppet show, draw with crayons or ride the old rocking horse.",
    things: {
      puppets: { box: { x: 10, y: 6,  w: 38, h: 42 }, act: "puppets" },
      crayons: { box: { x: 52, y: 34, w: 30, h: 18 }, act: "draw" },
      horse:   { box: { x: 90, y: 28, w: 30, h: 30 }, act: "rockinghorse" },
    },
  },
  library_stars: {
    group: "library", name: "Star room", start: { x: 60, y: 48 },
    hint: "Look through the telescope, spin the globe or lie on the cushions and watch the stars.",
    things: {
      telescope: { box: { x: 10, y: 8,  w: 28, h: 42 }, act: "telescope" },
      globe:     { box: { x: 48, y: 24, w: 20, h: 28 }, act: "globe" },
      cushions:  { box: { x: 80, y: 50, w: 40, h: 16 }, act: "stargaze" },
    },
  },
  pond_reeds: {
    group: "pond", name: "Reed bank", outdoor: true, start: { x: 24, y: 33 },
    hint: "Hop across the lily pads, watch the dragonflies or skip stones on the water.",
    winterHint: "The water is frozen! Hop across the icy lily pads, catch snowflakes or slide stones over the ice.",
    things: {
      dragonflies: { box: { x: 10, y: 14, w: 36, h: 24 }, act: "dragonflies" },
      skip:        { box: { x: 10, y: 56, w: 36, h: 14 }, act: "skipstone" },
      lilypads:    { box: { x: 56, y: 44, w: 64, h: 24 }, act: "lilyhop" },
    },
  },
  pond_bridge: {
    group: "pond", name: "Little bridge", outdoor: true, start: { x: 14, y: 30 },
    hint: "Race sticks under the bridge, feed the fish or swing on the rope into the water. Splash!",
    winterHint: "The stream is frozen! Slide sticks on the ice, say hi to the fish under it or swing on the rope into the snow.",
    things: {
      bridge: { box: { x: 36, y: 20, w: 56, h: 26 }, act: "stickrace" },
      fish:   { box: { x: 10, y: 54, w: 34, h: 16 }, act: "feedfish" },
      rope:   { box: { x: 98, y: 0,  w: 22, h: 56 }, act: "ropeswing" },
    },
  },
  boutique_catwalk: {
    group: "boutique", name: "Catwalk", start: { x: 14, y: 48 },
    hint: "Strut down the catwalk in your best outfit, or stand in the spotlight and strike a pose.",
    things: {
      catwalk:   { box: { x: 26, y: 40, w: 76, h: 16 }, act: "catwalk" },
      spotlight: { box: { x: 104, y: 40, w: 16, h: 28 }, act: "spotlight" },
    },
  },
  boutique_sewing: {
    group: "boutique", name: "Sewing room", start: { x: 60, y: 48 },
    hint: "Sew on the old machine, look through the fabric or dig in the button jar.",
    things: {
      machine: { box: { x: 10, y: 22, w: 32, h: 28 }, act: "sew" },
      buttons: { box: { x: 46, y: 30, w: 12, h: 16 }, act: "buttons" },
      fabric:  { box: { x: 74, y: 4,  w: 46, h: 42 }, act: "fabric" },
    },
  },
  vet_waiting: {
    group: "vet", name: "Waiting room", start: { x: 90, y: 48 }, entrance: true,
    hint: "Watch the fish tank, play with the toy box or rest on the comfy chairs. Walk right to see Dr. Bramble and the teeth and eyes room.",
    things: {
      tank:   { box: { x: 10, y: 14, w: 30, h: 28 }, act: "tankwatch" },
      toys:   { box: { x: 44, y: 46, w: 26, h: 18 }, act: "vettoys" },
      chairs: { box: { x: 78, y: 26, w: 42, h: 26 }, act: "waitchair" },
    },
  },
  vet_teeth: {
    group: "vet", name: "Teeth and eyes", start: { x: 54, y: 48 },
    hint: "Get your teeth brushed in the big chair, read the eye chart or peek at your bones in the x-ray.",
    things: {
      chair:  { box: { x: 10, y: 16, w: 36, h: 36 }, act: "teeth" },
      chart:  { box: { x: 56, y: 4,  w: 22, h: 30 }, act: "eyetest" },
      xray:   { box: { x: 88, y: 4,  w: 32, h: 46 }, act: "xray" },
    },
  },
};

// price below 0 means you get Sparkles. say is what pops up, pose puts your Pal in place (k is 0..1)
const SCREEN_ACTS = {
  terrace:     { name: "Terrace table",  energy: 8, fun: 4, xp: 1, wait: 10, length: 4,
                 say: n => n + " sits in the sun and watches the town go by.", pose: a => pose(30, 38, true) },
  lemonade:    { name: "Lemonade",       price: 3, hunger: 6, fun: 8, energy: 4, xp: 1, wait: 10, length: 2.6,
                 say: () => "A cold lemonade. Sour and sweet!", pose: a => pose(74, 46, false) },
  sparrows:    { name: "Sparrows",       fun: 6, xp: 1, wait: 10, length: 3.5,
                 say: () => "The sparrows hop over for crumbs. Cheep cheep!", pose: a => pose(46, 44, false) },
  bake:        { name: "Baking",         price: 3, hunger: 12, fun: 12, xp: 2, wait: 10, length: 4,
                 say: n => n + " bakes a tray of cookies with the baker. One is for you!", pose: a => pose(38, 48, true) },
  mix:         { name: "Mixing bowl",    fun: 10, energy: -2, clean: -6, xp: 1, wait: 10, length: 3,
                 say: () => "Stir, stir, stir. Flour everywhere!", pose: a => pose(52, 44, Math.floor(a.t * 3) % 2 === 0) },
  dishes:      { name: "Dishes",         price: -2, fun: 4, clean: 6, xp: 1, wait: 10, length: 3.5,
                 say: () => "All clean! The baker gives you 2 Sparkles for helping.", pose: a => pose(94, 48, false) },
  pawsoak:     { name: "Paw soak",       price: 4, clean: 12, energy: 8, xp: 1, wait: 10, length: 4,
                 say: () => "Warm bubbly water. Ahhh, so relaxing.", pose: a => pose(14, 46, false) },
  facemask:    { name: "Cucumber mask",  price: 4, energy: 12, clean: 6, fun: 4, xp: 1, wait: 10, length: 4,
                 say: n => n + " gets a cucumber mask. Very fancy.", pose: a => pose(56, 26, false) },
  nails:       { name: "Claw polish",    price: 3, fun: 10, xp: 1, wait: 10, length: 3,
                 say: () => "Shiny painted claws. Don't touch until they're dry!", pose: a => pose(84, 48, false) },
  bow:         { name: "Ribbon bow",     fun: 8, xp: 1, wait: 10, length: 3,
                 say: n => "A big bow for " + n + ". So pretty!", pose: a => pose(20, 48, false) },
  glitter:     { name: "Glitter spray",  price: 2, fun: 12, clean: -3, xp: 1, wait: 10, length: 3,
                 say: () => "Pssst! Sparkly from ears to tail.", pose: a => pose(60, 48, false) },
  perfume:     { name: "Perfume",        price: 2, fun: 6, clean: 8, xp: 1, wait: 10, length: 2.6,
                 say: () => "A puff of rose perfume. You smell lovely.", pose: a => pose(82, 48, false) },
  puppets:     { name: "Puppet show",    fun: 12, xp: 2, wait: 10, length: 5,
                 say: () => "The fox puppet chases the hen puppet. Everyone laughs!", pose: a => pose(48, 48, true) },
  draw:        { name: "Crayons",        fun: 8, clean: -4, xp: 1, wait: 10, length: 3.5,
                 say: n => n + " draws a picture of home. It goes on the wall!", pose: a => pose(60, 48, false) },
  rockinghorse:{ name: "Rocking horse",  fun: 12, energy: -3, xp: 2, wait: 10, length: 4,
                 say: () => "Giddy up! The old horse creaks happily.", pose: a => pose(98, 26 + Math.round(Math.sin(a.t * 5) * 2), false) },
  telescope:   { name: "Telescope",      fun: 10, xp: 2, wait: 10, length: 3.5,
                 say: () => "You spot " + pick(STAR_PICTURES) + " in the sky!", pose: a => pose(36, 48, true) },
  globe:       { name: "Globe",          fun: 6, xp: 1, wait: 10, length: 2.4,
                 say: () => "Spin! It stops on " + pick(GLOBE_SPOTS) + ".", pose: a => pose(64, 48, true) },
  stargaze:    { name: "Stargazing",     energy: 12, fun: 4, xp: 1, wait: 10, length: 4,
                 say: n => n + " lies on the cushions and counts the stars. 1, 2, 3... zzz", pose: a => pose(90, 42, false) },
  dragonflies: { name: "Dragonflies",    fun: 8, xp: 1, wait: 10, length: 3.5,
                 say: () => "Blue dragonflies zip around your Pal.", winter: n => n + " catches snowflakes on the tongue. Cold!", pose: a => pose(20, 34, false) },
  skipstone:   { name: "Skipping stones", fun: 10, energy: -2, xp: 2, wait: 10, length: 3,
                 say: () => "Skip, skip, skip... " + (2 + Math.floor(Math.random() * 5)) + " skips!", winter: () => "Whoosh! The stone slides all the way across the ice.", pose: a => pose(26, 33, false) },
  lilyhop:     { name: "Lily pad hop",   fun: 14, energy: -4, clean: -4, xp: 2, wait: 10, length: 4,
                 say: () => "Boing, boing! Don't fall in!", winter: () => "Boing, boing! The frozen lily pads are a bit slippy.", pose: lilyHop },
  stickrace:   { name: "Stick race",     fun: 12, xp: 2, wait: 10, length: 4,
                 say: () => Math.random() < 0.6 ? "Your stick comes out first. You win!" : "The leaf wins this time. Again?",
                 winter: () => Math.random() < 0.6 ? "Your stick slides furthest on the ice. You win!" : "The leaf slides further this time. Again?", pose: a => pose(56, 12, false) },
  feedfish:    { name: "Feed the fish",  price: 1, fun: 8, xp: 1, wait: 10, length: 3,
                 say: () => "Blub blub! The fish love the flakes.", winter: () => "The fish swim up under the ice to say hi. Blub!", pose: a => pose(22, 30, true) },
  ropeswing:   { name: "Rope swing",     fun: 18, energy: -6, clean: -10, xp: 3, wait: 10, length: 3.5,
                 say: () => "Wheee... SPLASH!", winter: () => "Wheee... FLUMP! Right into a pile of snow.", pose: ropeSwing },
  catwalk:     { name: "Catwalk",        fun: 14, energy: -3, xp: 3, wait: 10, length: 5,
                 say: n => n + " struts the catwalk. The crowd goes wild!", pose: catwalkWalk },
  spotlight:   { name: "Spotlight",      fun: 8, xp: 1, wait: 10, length: 2.6,
                 say: () => "Strike a pose! Flash, flash!", pose: a => pose(100, 44, Math.floor(a.t * 2) % 2 === 0) },
  sew:         { name: "Sewing",         fun: 10, energy: -2, xp: 2, wait: 10, length: 3.5,
                 say: n => n + " sews a tiny pillow. Madame Moth would be proud.", pose: a => pose(42, 48, true) },
  buttons:     { name: "Button jar",     price: -1, fun: 4, xp: 1, wait: 10, length: 2.4,
                 say: () => "You find a lost gold button. That's 1 Sparkle!", pose: a => pose(42, 48, false) },
  fabric:      { name: "Fabric",         fun: 6, xp: 1, wait: 10, length: 2.4,
                 say: () => "So soft! This one is " + pick(FABRICS) + ".", pose: a => pose(76, 48, false) },
  tankwatch:   { name: "Fish tank",      fun: 6, energy: 4, xp: 1, wait: 10, length: 3.5,
                 say: () => "The goldfish swims over to say hi.", pose: a => pose(14, 46, false) },
  vettoys:     { name: "Toy box",        fun: 10, energy: -2, xp: 1, wait: 10, length: 3,
                 say: () => "A squeaky toy! Squeak squeak.", pose: a => pose(48, 36, false) },
  waitchair:   { name: "Comfy chair",    energy: 10, fun: 2, xp: 1, wait: 10, length: 4,
                 say: n => n + " curls up on a comfy chair and flips through a magazine.", pose: a => pose(84, 30, false) },
  teeth:       { name: "Tooth brushing", price: 3, clean: 14, fun: 2, xp: 2, wait: 10, length: 3.5,
                 say: () => "Brush, brush. Sparkly clean teeth!", pose: a => pose(18, 26, false) },
  eyetest:     { name: "Eye chart",      fun: 6, xp: 1, wait: 10, length: 2.6,
                 say: n => n + " reads the chart: " + pick(["P A W S", "N O M N O M", "B O O P"]) + ". Perfect eyes!", pose: a => pose(60, 48, false) },
  xray:        { name: "X-ray",          price: 2, fun: 10, xp: 1, wait: 10, length: 3,
                 say: () => "Beep! Look at all those little bones.", pose: a => pose(94, 30, false) },
};

const STAR_PICTURES = ["the Sleepy Bear", "the Teacup", "the Little Lantern", "the Long Tail", "a shooting star", "the Acorn", "the Two Fish"];
const GLOBE_SPOTS = ["a snowy mountain", "a tiny island", "a big desert", "a jungle full of monkeys", "the middle of the ocean", "a cold place full of penguins"];
const FABRICS = ["plum velvet", "soft wool", "spotty cotton", "shiny silk", "checked flannel", "gold lace"];
const pick = list => list[Math.floor(Math.random() * list.length)];

function lilyHop(a, k) {
  const pads = [{ x: 62, y: 60 }, { x: 80, y: 54 }, { x: 98, y: 60 }, { x: 112, y: 52 }];
  const path = [...pads, ...pads.slice(0, 3).reverse()];
  const f = k * path.length;
  const i = Math.min(path.length - 1, Math.floor(f));
  const from = i === 0 ? { x: 48, y: 54 } : path[i - 1];
  const to = path[i];
  const step = f - i;
  pose(Math.round(from.x + (to.x - from.x) * step) - 10, Math.round(from.y + (to.y - from.y) * step - Math.sin(step * Math.PI) * 8) - 14, to.x < from.x);
}

function ropeSwing(a, k) {
  if (k < 0.6) {
    const angle = -Math.abs(Math.sin(k / 0.6 * Math.PI * 1.5)) * 0.9;
    pose(Math.round(109 + Math.sin(angle) * 34) - 10, Math.round(8 + Math.cos(angle) * 34) - 10, true);
  } else {
    pose(80, 46, false);
    if (Math.random() >= 0.4) return;
    if (frozenHere()) bit(pal.x + 4 + Math.random() * 12, pal.y + 14, "#f4f0ec", (Math.random() - 0.5) * 30, -25, 0.6, 60);
    else bubbles.push(splash(pal.x + 10, 58));
  }
}

function catwalkWalk(a, k) {
  const there = k < 0.5;
  const s = there ? k / 0.5 : (1 - k) / 0.5;
  pose(Math.round(26 + s * 62), 34 + (Math.floor(a.t * 6) % 2), !there);
}

for (const [kind, rule] of Object.entries(SCREEN_ACTS)) {
  const { length, say, pose: where, ...numbers } = rule;
  OUTSIDE[kind] = numbers;
  ACT_LENGTH[kind] = length;
  TOWN_POSES[kind] = where;
}

for (const [id, screen] of Object.entries(TOWN_SCREENS)) {
  PLACES[id] = { group: screen.group, name: screen.name, hint: screen.hint, tune: PLACES[screen.group].tune, outdoor: !!screen.outdoor };
  if (screen.entrance) PLACE_ORDER[screen.group].unshift(id);
  else PLACE_ORDER[screen.group].push(id);
  ROOMS[id] = { name: screen.name, hint: screen.hint };
  ROOM_START[id] = screen.start;
}

// the first screen of each place now says there's more
for (const id of TOWN_IDS) {
  const more = PLACE_ORDER[id].slice(1).map(next => PLACES[next].name.toLowerCase());
  if (more.length && PLACE_ORDER[id][0] === id) {
    PLACES[id].hint += " Walk right for the " + more.join(" and the ") + ".";
    ROOMS[id].hint = PLACES[id].hint;
  }
}

// every screen in town, the first ones and the new ones
function isTownRoom(id) {
  return !!(PLACES[id] && TOWN_IDS.includes(PLACES[id].group));
}

// true when a thing on one of these screens was tapped
function screenPointerDown(x, y) {
  const screen = TOWN_SCREENS[room];
  if (!screen) return false;
  for (const thing of Object.values(screen.things)) {
    if (!inBox(x, y, thing.box)) continue;
    if (thing.tap) thing.tap();
    else outsideWork(thing.act);
    return true;
  }
  return false;
}

// the pond screens freeze in winter like the pond itself (js/ice.js)
function frozenHere() {
  return !!(TOWN_SCREENS[room] && TOWN_SCREENS[room].group === "pond" && typeof pondFrozen === "function" && pondFrozen());
}

function screenSay(kind) {
  const act = SCREEN_ACTS[kind];
  if (!act) return null;
  return (frozenHere() && act.winter ? act.winter : act.say)(state.pet.name);
}

// called when the hints are set for today
function screenHints() {
  for (const [id, screen] of Object.entries(TOWN_SCREENS)) {
    if (!screen.winterHint) continue;
    PLACES[id].hint = ROOMS[id].hint = pondFrozen() ? screen.winterHint : screen.hint;
  }
}

function screenSpots() {
  const screen = TOWN_SCREENS[room];
  return screen ? Object.values(screen.things).map(t => t.box) : [];
}

// little bits flying around: flour, glitter, sparkles, fish flakes
let screenBits = [];
let fishies = [{ x: 14, y: 62, vx: 6, jump: 0 }, { x: 30, y: 66, vx: -5, jump: 0 }];

function bit(x, y, color, vx, vy, life, fall = 0) {
  screenBits.push({ x, y, color, vx, vy, life, fall });
}

function updateScreens(dt) {
  screenBits = screenBits.filter(b => (b.life -= dt) > 0);
  for (const b of screenBits) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += b.fall * dt;
  }
  if (room === "pond_bridge") {
    for (const f of fishies) {
      f.x += f.vx * dt;
      if (f.x < 12 || f.x > 40) f.vx *= -1;
      f.jump = Math.max(0, f.jump - dt);
    }
  }
  const a = outsideAct;
  if (!a || !SCREEN_ACTS[a.kind]) return;
  const r = Math.random();
  if (a.kind === "mix" && r < dt * 12) bit(56 + Math.random() * 14, 34, "#ece4d8", (Math.random() - 0.5) * 20, -18, 0.7, 40);
  if (a.kind === "glitter" && r < dt * 20) bit(pal.x + Math.random() * 20, pal.y - 4 + Math.random() * 18, pick(["#e8c860", "#c98a7e", "#ece4d8"]), 0, 6, 0.8);
  if (a.kind === "perfume" && r < dt * 10) bit(96, 34, "rgba(201,138,126,0.7)", -16 - Math.random() * 10, (Math.random() - 0.5) * 8, 0.9);
  if (a.kind === "dragonflies" && r < dt * 2) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  if (a.kind === "feedfish" && r < dt * 8) {
    bit(16 + Math.random() * 10, 44, "#c8904a", (Math.random() - 0.5) * 10, 10, 0.8, 20);
    const f = pick(fishies);
    if (f.jump === 0 && Math.random() < 0.2) f.jump = 0.6;
  }
  if (a.kind === "pawsoak" && r < dt * 6) bubbles.push(bubble(14 + Math.random() * 20, 56));
  if (a.kind === "teeth" && r < dt * 8) bubbles.push(bubble(pal.x + 12, pal.y + 8));
  if (["stargaze", "waitchair"].includes(a.kind) && r < dt * 0.8) pal.floaters.push({ icon: "zzz", x: pal.x + 16, y: pal.y - 4, life: 1.5 });
  if (["bake", "puppets", "catwalk", "vettoys", "sew"].includes(a.kind) && r < dt * 1.2) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  if (a.kind === "skipstone") {
    const at = [0.6, 1, 1.35, 1.65, 1.9];
    if (!frozenHere()) for (const t of at) if (a.t > t && a.t - dt <= t) for (let i = 0; i < 4; i++) bubbles.push(splash(44 + (t - 0.6) * 60, 50));
  }
  if (a.kind === "spotlight" || a.kind === "catwalk") {
    for (const t of [0.8, 1.6, 2.4, 3.6]) if (a.t > t && a.t - dt <= t) flash = 0.2;
  }
}

// ---------- drawing ----------

const now = () => performance.now() / 1000;

function cobbles(ctx, top, a, b) {
  px(ctx, 0, top, 128, 72 - top, a);
  for (let y = top + 2; y < 72; y += 5)
    for (let x = (y % 10 === 0 ? 0 : 4); x < 128; x += 8) px(ctx, x, y, 5, 3, b);
}

function drawCafeTerrace(ctx) {
  px(ctx, 0, 0, 128, 30, "#7e8a8e");
  px(ctx, 0, 0, 128, 8, "#6e7a80");
  px(ctx, 20, 6, 18, 3, "#a8aea8");
  // the café wall with a big window and the striped awning
  px(ctx, 40, 4, 46, 38, "#d8cfc4");
  px(ctx, 46, 16, 34, 20, "#5e4430");
  px(ctx, 48, 18, 30, 16, "#c98a3a");
  px(ctx, 48, 18, 30, 2, "#e8c860");
  for (let i = 0; i < 4; i++) px(ctx, 52 + i * 7, 26, 4, 3, "#8a5a3a");
  for (let x = 40; x < 86; x += 6) {
    px(ctx, x, 8, 3, 6, "#a8443a");
    px(ctx, x + 3, 8, 3, 6, "#ece4d8");
  }
  // trees on the sides
  for (const tx of [2, 104]) {
    px(ctx, tx + 8, 14, 4, 24, "#4a3220");
    px(ctx, tx, 4, 20, 14, "#4e5a30");
    px(ctx, tx + 4, 2, 12, 4, "#56603f");
  }
  cobbles(ctx, 40, "#8a7a64", "#7a6a54");
  // sunshade table
  px(ctx, 22, 12, 2, 40, "#5e4430");
  for (let i = 0; i < 6; i++) px(ctx, 10 + i, 18 - i, 28 - i * 2, 1, i % 2 ? "#7aa060" : "#ece4d8");
  // the lemonade stand
  px(ctx, 92, 26, 28, 4, "#e8c860");
  for (let x = 92; x < 120; x += 6) px(ctx, x, 22, 3, 4, "#e8c860");
  px(ctx, 94, 30, 2, 22, "#8a6e4e");
  px(ctx, 116, 30, 2, 22, "#8a6e4e");
  px(ctx, 92, 40, 28, 12, "#a8703a");
  px(ctx, 92, 40, 28, 2, "#c8904a");
  px(ctx, 100, 32, 8, 8, "rgba(236,228,160,0.8)");
  px(ctx, 101, 33, 6, 2, "#e8c860");
  px(ctx, 110, 36, 4, 4, "#e8c860");
}

function drawCafeTerraceFront(ctx) {
  // the little round table and a stool
  px(ctx, 12, 48, 22, 3, "#5e4430");
  px(ctx, 12, 48, 22, 1, "#8a6e4e");
  px(ctx, 22, 51, 2, 13, "#3e2a1a");
  px(ctx, 18, 63, 10, 2, "#3e2a1a");
  px(ctx, 14, 45, 4, 3, "#ece4d8");
  const a = actNow("lemonade");
  if (a && a.t > 0.6) {
    px(ctx, pal.x + 16, pal.y + 7, 4, 6, "rgba(236,228,160,0.9)");
    px(ctx, pal.x + 18, pal.y + 4, 1, 4, "#c0504a");
  }
  // sparrows hopping around the crumbs
  const s = actNow("sparrows");
  const t = now();
  for (let i = 0; i < 3; i++) {
    const hop = Math.abs(Math.sin(t * 4 + i * 2)) * 2;
    const x = s ? 62 + i * 8 - Math.min(10, s.t * 6) : 70 + i * 12;
    const y = 64 - Math.round(hop);
    px(ctx, x, y, 5, 3, "#8a5a3a");
    px(ctx, x + 4, y - 1, 2, 2, "#6e4a30");
    px(ctx, x + 6, y, 1, 1, "#e8c860");
    px(ctx, x, y + 1, 4, 1, "#c8a878");
    if (s) px(ctx, x + 7, y + 2, 1, 1, "#e8d8b0");
  }
}

function tiledWall(ctx, wall, line, floorA, floorB) {
  wallAndFloor(ctx, wall, line, floorA, floorB, true);
  for (let y = 4; y < 44; y += 6) px(ctx, 0, y, 128, 1, line);
  for (let y = 4; y < 44; y += 12)
    for (let x = 0; x < 128; x += 8) px(ctx, x + (y % 24 === 4 ? 0 : 4), y, 1, 6, line);
}

function drawCafeKitchen(ctx) {
  tiledWall(ctx, "#c8c0b4", "#b8ae9e", "#6b4a30", "#573a24");
  // the big brick oven
  const o = TOWN_SCREENS.cafe_kitchen.things.oven.box;
  px(ctx, o.x, o.y, o.w, o.h, "#8a4a3a");
  for (let y = o.y + 3; y < o.y + o.h; y += 4)
    for (let x = o.x + (y % 8 === 3 ? 0 : 3); x < o.x + o.w - 2; x += 6) px(ctx, x, y, 1, 1, "#6e3a30");
  px(ctx, o.x + 5, o.y + 14, o.w - 10, 14, "#2e2420");
  px(ctx, o.x + 7, o.y + 12, o.w - 14, 2, "#2e2420");
  const baking = actNow("bake");
  const glow = baking ? 0.6 + Math.sin(now() * 8) * 0.2 : 0.3;
  px(ctx, o.x + 7, o.y + 22, o.w - 14, 5, "rgba(232,140,60," + glow + ")");
  if (baking && baking.t > 2.5) for (let i = 0; i < 3; i++) px(ctx, o.x + 9 + i * 4, o.y + 20, 3, 2, "#c8904a");
  // shelf with jars
  px(ctx, 44, 10, 36, 2, "#8a6e4e");
  for (let i = 0; i < 5; i++) {
    px(ctx, 46 + i * 7, 4, 5, 6, ["#e8d8b0", "#c98a7e", "#a8703a", "#ece4d8", "#7aa060"][i]);
    px(ctx, 46 + i * 7, 3, 5, 1, "#5e4430");
  }
  // the table with the mixing bowl
  const b = TOWN_SCREENS.cafe_kitchen.things.bowl.box;
  px(ctx, b.x, b.y + 12, b.w, 4, "#a8703a");
  px(ctx, b.x + 2, b.y + 16, 3, 14, "#6e4a30");
  px(ctx, b.x + b.w - 5, b.y + 16, 3, 14, "#6e4a30");
  px(ctx, b.x + 8, b.y + 5, 14, 7, "#a8b0b8");
  px(ctx, b.x + 9, b.y + 5, 12, 2, "#e8d8b0");
  const stir = actNow("mix");
  const sx = stir ? Math.round(Math.sin(stir.t * 8) * 3) : 0;
  px(ctx, b.x + 14 + sx, b.y - 2, 2, 8, "#8a6e4e");
  px(ctx, b.x + 24, b.y + 8, 4, 4, "#ece4d8");
  // the sink with a stack of plates
  const s = TOWN_SCREENS.cafe_kitchen.things.sink.box;
  px(ctx, s.x, s.y + 12, s.w, 16, "#8e8478");
  px(ctx, s.x + 3, s.y + 12, s.w - 6, 4, "#5a6a70");
  px(ctx, s.x + 18, s.y + 2, 2, 10, "#a8b0b8");
  px(ctx, s.x + 14, s.y + 2, 5, 2, "#a8b0b8");
  const plates = actNow("dishes") ? Math.max(0, 4 - Math.floor(actNow("dishes").t)) : 4;
  for (let i = 0; i < plates; i++) px(ctx, s.x + 2, s.y + 10 - i * 2, 10, 1, i % 2 ? "#ece4d8" : "#d8cfc4");
}

function drawCafeKitchenFront(ctx) {
  const d = actNow("dishes");
  if (d && Math.random() < 0.3) bubbles.push(bubble(96 + Math.random() * 16, 34));
}

function drawSalonSpa(ctx) {
  wallAndFloor(ctx, "#7e8a80", "#5e6a60", "#6a6458", "#5a5448", true);
  // plants and a little window
  px(ctx, 8, 6, 20, 16, "#5e4430");
  px(ctx, 10, 8, 16, 12, "#a8c0c0");
  px(ctx, 17, 8, 1, 12, "#5e4430");
  for (const x of [34, 122]) {
    px(ctx, x, 36, 6, 8, "#8a4a3a");
    px(ctx, x - 2, 26, 10, 10, "#4e6a3a");
    px(ctx, x, 22, 6, 4, "#6e8a44");
  }
  // shelf of towels
  px(ctx, 92, 8, 30, 2, "#8a6e4e");
  for (let i = 0; i < 4; i++) px(ctx, 94 + i * 7, 2, 6, 6, ["#ece4d8", "#c98a7e", "#a8c0c0", "#ece4d8"][i]);
  // lounge chair for the mask
  const m = TOWN_SCREENS.salon_spa.things.mask.box;
  px(ctx, m.x + 4, m.y + 18, 32, 6, "#c98a7e");
  px(ctx, m.x + 2, m.y + 10, 8, 12, "#c98a7e");
  px(ctx, m.x + 4, m.y + 24, 2, 6, "#5e4430");
  px(ctx, m.x + 32, m.y + 24, 2, 6, "#5e4430");
  px(ctx, m.x + 26, m.y + 26, 8, 2, "#7aa060");
  // nail table with polish bottles
  const n = TOWN_SCREENS.salon_spa.things.nails.box;
  px(ctx, n.x, n.y + 10, n.w, 3, "#8a6e4e");
  px(ctx, n.x + 3, n.y + 13, 2, 11, "#5e4430");
  px(ctx, n.x + n.w - 5, n.y + 13, 2, 11, "#5e4430");
  for (let i = 0; i < 4; i++) {
    px(ctx, n.x + 4 + i * 6, n.y + 5, 3, 5, ["#a8443a", "#c98a7e", "#5a3a52", "#e8c860"][i]);
    px(ctx, n.x + 5 + i * 6, n.y + 3, 1, 2, "#3e3a36");
  }
}

function drawSalonSpaFront(ctx) {
  const s = TOWN_SCREENS.salon_spa.things.soak.box;
  px(ctx, s.x + 2, s.y + 14, 28, 8, "#a8b0b8");
  px(ctx, s.x + 2, s.y + 14, 28, 2, "#c8d0d0");
  px(ctx, s.x + 4, s.y + 16, 24, 2, "#8aa8b8");
  const m = actNow("facemask");
  if (m) {
    px(ctx, pal.x + 3, pal.y + 3, 14, 7, "#a8c890");
    px(ctx, pal.x + 5, pal.y + 4, 4, 4, "#7aa060");
    px(ctx, pal.x + 11, pal.y + 4, 4, 4, "#7aa060");
    px(ctx, pal.x + 6, pal.y + 5, 2, 2, "#c8e0b0");
    px(ctx, pal.x + 12, pal.y + 5, 2, 2, "#c8e0b0");
  }
  const n = actNow("nails");
  if (n) {
    const colors = ["#a8443a", "#c98a7e", "#5a3a52", "#e8c860"];
    const done = Math.min(4, Math.floor(n.t / n.length * 5));
    for (let i = 0; i < done; i++) px(ctx, pal.x + 5 + (i % 2) * 9, pal.y + 15, 1, 1, colors[i]);
    px(ctx, pal.x + 20, pal.y + 10 + Math.round(Math.sin(n.t * 10)), 2, 4, "#a8443a");
  }
}

function drawSalonBows(ctx) {
  wallAndFloor(ctx, "#8a6070", "#6e4858", "#6a5a50", "#5a4a40");
  for (let x = 0; x < 128; x += 12) px(ctx, x, 0, 6, 44, "#946a7a");
  // the ribbon wall: rolls of ribbon on pegs
  const r = TOWN_SCREENS.salon_bows.things.ribbons.box;
  px(ctx, r.x, r.y, r.w, r.h, "#5e4430");
  px(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, "#d8cfc4");
  const ribbons = ["#a8443a", "#c98a7e", "#6e8aa0", "#e8c860", "#7aa060", "#5a3a52"];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 6; i++) {
      const c = ribbons[(i + row * 2) % 6];
      const x = r.x + 4 + i * 6;
      const y = r.y + 4 + row * 11;
      px(ctx, x, y, 5, 5, c);
      px(ctx, x + 2, y + 2, 1, 1, "#5e4430");
      px(ctx, x + 1, y + 5, 2, 4 + (i % 2) * 2, c);
    }
  }
  // the glitter spray on a stand
  const g = TOWN_SCREENS.salon_bows.things.glitter.box;
  px(ctx, g.x + 8, g.y + 16, 4, 16, "#8e8478");
  px(ctx, g.x + 4, g.y + 30, 12, 2, "#6e6458");
  px(ctx, g.x + 6, g.y + 4, 8, 12, "#c9a85a");
  px(ctx, g.x + 8, g.y, 4, 4, "#ece4d8");
  if (Math.floor(now() * 3) % 3 === 0) px(ctx, g.x + 3, g.y + 6, 1, 1, "#fff4c8");
  // the perfume counter
  const p = TOWN_SCREENS.salon_bows.things.perfume.box;
  px(ctx, p.x, p.y + 12, p.w, 14, "#6e4a30");
  px(ctx, p.x, p.y + 12, p.w, 2, "#c9a85a");
  for (let i = 0; i < 4; i++) {
    const x = p.x + 3 + i * 7;
    px(ctx, x, p.y + 4, 5, 8, ["rgba(201,138,126,0.8)", "rgba(138,160,168,0.8)", "rgba(232,200,96,0.8)", "rgba(122,160,96,0.8)"][i]);
    px(ctx, x + 1, p.y + 2, 3, 2, "#c9a85a");
  }
}

function drawSalonBowsFront(ctx) {
  const b = actNow("bow");
  if (b && b.t > 0.6) {
    const x = pal.x + (pal.facingLeft ? 4 : 10);
    px(ctx, x, pal.y - 2, 3, 4, "#c0504a");
    px(ctx, x + 4, pal.y - 2, 3, 4, "#c0504a");
    px(ctx, x + 3, pal.y - 1, 1, 2, "#a8443a");
  }
}

function drawLibraryKids(ctx) {
  wallAndFloor(ctx, "#6e5a3e", "#4a3a2e", "#5a3a24", "#4a2e1c");
  // a colourful rug and paintings on the wall
  px(ctx, 30, 58, 70, 10, "#4a6070");
  for (let x = 32; x < 98; x += 8) px(ctx, x, 60, 4, 6, "#c98a3a");
  for (const [x, c] of [[54, "#7aa060"], [70, "#c98a7e"], [86, "#e8c860"]]) {
    px(ctx, x, 6, 12, 10, "#ece4d8");
    px(ctx, x + 2, 9, 4, 4, c);
    px(ctx, x + 6, 11, 4, 3, "#6e8aa0");
  }
  // the puppet theatre
  const p = TOWN_SCREENS.library_kids.things.puppets.box;
  px(ctx, p.x, p.y, p.w, p.h, "#a8443a");
  px(ctx, p.x, p.y, p.w, 4, "#c9a85a");
  px(ctx, p.x + 6, p.y + 8, p.w - 12, 16, "#2e2420");
  px(ctx, p.x + 4, p.y + 6, 4, 20, "#7a3622");
  px(ctx, p.x + p.w - 8, p.y + 6, 4, 20, "#7a3622");
  px(ctx, p.x + 2, p.y + 26, p.w - 4, 3, "#c9a85a");
  const show = actNow("puppets");
  const t = now();
  const fx = show ? p.x + 10 + Math.round((Math.sin(show.t * 2) + 1) * 8) : p.x + 10;
  const bob = Math.round(Math.sin(t * 5) * 1);
  // fox puppet
  px(ctx, fx, p.y + 16 + bob, 7, 6, "#c8703a");
  px(ctx, fx, p.y + 14 + bob, 2, 2, "#c8703a");
  px(ctx, fx + 5, p.y + 14 + bob, 2, 2, "#c8703a");
  px(ctx, fx + 2, p.y + 19 + bob, 3, 2, "#ece4d8");
  // hen puppet
  if (show) {
    const hx = fx + 12;
    px(ctx, hx, p.y + 15 - bob, 6, 7, "#ece4d8");
    px(ctx, hx + 2, p.y + 13 - bob, 2, 2, "#c0504a");
    px(ctx, hx + 6, p.y + 17 - bob, 2, 1, "#e8c860");
  }
  // the crayon table
  const c = TOWN_SCREENS.library_kids.things.crayons.box;
  px(ctx, c.x, c.y + 10, c.w, 3, "#c98a3a");
  px(ctx, c.x + 2, c.y + 13, 2, 12, "#8a5a3a");
  px(ctx, c.x + c.w - 4, c.y + 13, 2, 12, "#8a5a3a");
  px(ctx, c.x + 4, c.y + 6, 12, 4, "#ece4d8");
  const drawing = actNow("draw");
  if (drawing) for (let i = 0; i < Math.floor(drawing.t * 3); i++) px(ctx, c.x + 5 + i, c.y + 7 + (i % 2), 1, 1, ["#a8443a", "#6e8aa0", "#7aa060"][i % 3]);
  for (let i = 0; i < 4; i++) px(ctx, c.x + 20 + i * 2, c.y + 7, 1, 3, ["#a8443a", "#6e8aa0", "#e8c860", "#7aa060"][i]);
}

function drawLibraryKidsFront(ctx) {
  // the rocking horse, in front so your Pal sits on it
  const h = TOWN_SCREENS.library_kids.things.horse.box;
  const ride = actNow("rockinghorse");
  const rock = ride ? Math.round(Math.sin(ride.t * 5) * 2) : 0;
  px(ctx, h.x + 2, h.y + 26, 26, 2, "#6e4a30");
  px(ctx, h.x + 4, h.y + 24 + rock, 2, 3, "#6e4a30");
  px(ctx, h.x + 22, h.y + 24 - rock, 2, 3, "#6e4a30");
  px(ctx, h.x + 6, h.y + 14 + rock, 18, 9, "#c8b890");
  px(ctx, h.x + 22, h.y + 6 + rock, 6, 10, "#c8b890");
  px(ctx, h.x + 25, h.y + 8 + rock, 1, 1, "#1e1a18");
  px(ctx, h.x + 20, h.y + 6 + rock, 2, 10, "#8a5a3a");
  px(ctx, h.x + 2, h.y + 14 + rock, 4, 6, "#8a5a3a");
  px(ctx, h.x + 10, h.y + 14 + rock, 8, 2, "#a8443a");
}

function drawLibraryStars(ctx) {
  // a round dark room with a painted night sky
  px(ctx, 0, 0, 128, 46, "#1e2232");
  px(ctx, 0, 44, 128, 2, "#3e2a1a");
  px(ctx, 0, 46, 128, 26, "#3e3040");
  for (let y = 51; y < 72; y += 5) px(ctx, 0, y, 128, 1, "#342838");
  const t = now();
  for (let i = 0; i < 26; i++) {
    const x = (i * 47) % 124 + 2;
    const y = (i * 29) % 40 + 2;
    const on = (Math.floor(t * 2) + i) % 5 !== 0;
    px(ctx, x, y, 1, 1, on ? "#e8e0c8" : "#6e6a7a");
  }
  // the moon
  px(ctx, 105, 5, 4, 1, "#e8e0c8");
  px(ctx, 104, 6, 3, 1, "#e8e0c8");
  px(ctx, 103, 7, 3, 4, "#e8e0c8");
  px(ctx, 104, 11, 3, 1, "#e8e0c8");
  px(ctx, 105, 12, 4, 1, "#e8e0c8");
  if (actNow("stargaze") || actNow("telescope")) {
    const s = (t * 40) % 160;
    px(ctx, 140 - s, 4 + s / 6, 3, 1, "#fff4c8");
  }
  // the telescope on three legs
  const sc = TOWN_SCREENS.library_stars.things.telescope.box;
  px(ctx, sc.x + 12, sc.y + 22, 2, 18, "#8a6e4e");
  px(ctx, sc.x + 6, sc.y + 30, 2, 10, "#8a6e4e");
  px(ctx, sc.x + 18, sc.y + 30, 2, 10, "#8a6e4e");
  for (let i = 0; i < 14; i++) px(ctx, sc.x + 4 + i, sc.y + 22 - i, 4, 3, "#c9a85a");
  px(ctx, sc.x + 18, sc.y + 6, 5, 4, "#8a6e4e");
  // the globe
  const g = TOWN_SCREENS.library_stars.things.globe.box;
  const spin = actNow("globe") ? Math.floor(t * 12) : Math.floor(t);
  px(ctx, g.x + 9, g.y + 16, 2, 10, "#8a6e4e");
  px(ctx, g.x + 4, g.y + 26, 12, 2, "#5e4430");
  px(ctx, g.x + 3, g.y + 2, 14, 14, "#4a6070");
  for (let i = 0; i < 3; i++) px(ctx, g.x + 4 + ((spin + i * 5) % 12), g.y + 4 + i * 4, 4, 3, "#6e8a44");
  px(ctx, g.x + 2, g.y + 1, 1, 16, "#c9a85a");
  // floor cushions
  const c = TOWN_SCREENS.library_stars.things.cushions.box;
  px(ctx, c.x + 2, c.y + 6, 36, 8, "#5a3a52");
  px(ctx, c.x + 2, c.y + 6, 36, 2, "#7a5a72");
  px(ctx, c.x, c.y + 2, 10, 6, "#c9a85a");
}

function drawLibraryStarsFront(ctx) {}

function drawPondReeds(ctx) {
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 10, "#6e7a80");
  px(ctx, 80, 6, 14, 3, "#a8aea8");
  for (let x = 0; x < 128; x += 16) px(ctx, x, 22 + (x % 6), 14, 16, "#4e5a30");
  px(ctx, 0, 36, 128, 36, "#5a6a38");
  // the water takes most of the screen
  px(ctx, 46, 44, 82, 28, "#4e6a7a");
  px(ctx, 50, 41, 78, 4, "#4e6a7a");
  px(ctx, 0, 52, 52, 20, "#4e6a7a");
  px(ctx, 0, 49, 44, 4, "#a8987a");
  const t = now();
  for (let i = 0; i < 6; i++) px(ctx, 50 + ((i * 19 + Math.floor(t * 3)) % 74), 46 + (i * 7) % 22, 4, 1, "#6e8a9a");
  // lily pads to hop on
  for (const [x, y] of [[62, 60], [80, 54], [98, 60], [112, 52]]) {
    px(ctx, x - 6, y, 12, 4, "#4e6a3a");
    px(ctx, x - 4, y - 1, 8, 1, "#5e7a44");
    px(ctx, x + 2, y, 1, 2, "#4e6a7a");
  }
  px(ctx, 96, 58, 3, 2, "#ece4d8");
  // reeds and cattails
  for (let x = 36; x < 56; x += 3) {
    px(ctx, x, 28 + (x % 5), 1, 18, "#6e7e44");
    if (x % 2) px(ctx, x - 1, 26 + (x % 5), 3, 5, "#6e4a30");
  }
  // dragonflies
  const d = actNow("dragonflies");
  for (let i = 0; i < 3; i++) {
    const r = d ? 12 : 6;
    const x = Math.round((d ? pal.x + 10 : 26) + Math.cos(t * (2 + i) + i * 2) * r);
    const y = Math.round((d ? pal.y + 2 : 22) + Math.sin(t * (3 + i) + i) * r / 2);
    if (frozenHere()) {
      if (d) px(ctx, x + 2, y, 1, 1, "#f4f0ec");
      continue;
    }
    px(ctx, x, y, 5, 1, "#4a8aa0");
    if (Math.floor(t * 20 + i) % 2) px(ctx, x + 1, y - 1, 3, 1, "rgba(236,228,216,0.7)");
  }
}

function drawPondReedsFront(ctx) {
  const s = actNow("skipstone");
  if (s && s.t > 0.4 && s.t < 2) {
    const k = (s.t - 0.4) / 1.6;
    const hop = frozenHere() ? 0 : Math.abs(Math.sin(k * Math.PI * 4)) * 6;
    px(ctx, Math.round(36 + k * 90), Math.round(52 - hop), 2, 1, "#8e8478");
  }
  // two frogs sit on the far lily pads, unless your Pal is hopping there
  if (!actNow("lilyhop") && !frozenHere()) {
    drawFrog(ctx, { x: 78, y: 51, hop: frogs[0].hop });
    drawFrog(ctx, { x: 110, y: 49, hop: frogs[1].hop });
  }
}

function drawPondBridge(ctx) {
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 10, "#6e7a80");
  px(ctx, 30, 8, 18, 3, "#a8aea8");
  for (let x = 0; x < 128; x += 14) px(ctx, x, 20 + (x % 4), 12, 18, "#4e5a30");
  px(ctx, 0, 36, 128, 36, "#5a6a38");
  // the stream runs under the bridge
  px(ctx, 0, 48, 128, 24, "#4e6a7a");
  px(ctx, 0, 46, 128, 2, "#a8987a");
  const t = now();
  for (let i = 0; i < 7; i++) px(ctx, (i * 23 + Math.floor(t * 8)) % 128, 52 + (i * 5) % 16, 5, 1, "#6e8a9a");
  // sticks racing down the stream
  const r = actNow("stickrace");
  if (r) {
    const x = Math.round(r.t * 30);
    px(ctx, x, 60, 6, 1, "#6e4a30");
    px(ctx, Math.round(r.t * 27), 64, 4, 2, "#c98a3a");
  }
  // the wooden bridge, an arch
  const b = TOWN_SCREENS.pond_bridge.things.bridge.box;
  for (let i = 0; i < b.w; i++) {
    const y = b.y + 8 + Math.round(Math.pow((i - b.w / 2) / (b.w / 2), 2) * 10);
    px(ctx, b.x + i, y, 1, 4, "#8a6e4e");
    if (i % 6 === 0) px(ctx, b.x + i, y - 8, 1, 8, "#6e5438");
  }
  for (let i = 0; i < b.w; i++) px(ctx, b.x + i, b.y + Math.round(Math.pow((i - b.w / 2) / (b.w / 2), 2) * 10), 1, 1, "#a8845a");
  px(ctx, b.x + 4, b.y + 22, 3, 26, "#5e4430");
  px(ctx, b.x + b.w - 7, b.y + 22, 3, 26, "#5e4430");
  // the big tree with the rope swing
  px(ctx, 122, 0, 6, 50, "#4a3220");
  px(ctx, 90, 0, 38, 8, "#4e5a30");
  px(ctx, 96, 6, 26, 4, "#56603f");
  const sw = actNow("ropeswing");
  if (!sw || sw.t / sw.length >= 0.6) {
    px(ctx, 109, 8, 1, 34, "#c8b890");
    px(ctx, 105, 42, 9, 2, "#8a6e4e");
  }
  // fish
  for (const f of fishies) {
    const y = f.y - (frozenHere() ? 0 : Math.round(Math.sin((f.jump / 0.6) * Math.PI) * 10));
    px(ctx, Math.round(f.x), y, 5, 2, "#c8703a");
    px(ctx, Math.round(f.x) + (f.vx > 0 ? -2 : 5), y, 2, 2, "#c8703a");
  }
}

function drawPondBridgeFront(ctx) {
  const sw = actNow("ropeswing");
  if (sw && sw.t / sw.length < 0.6) {
    const hx = pal.x + 10;
    const hy = pal.y + 6;
    const steps = 20;
    for (let i = 0; i <= steps; i++) px(ctx, Math.round(109 + (hx - 109) * i / steps), Math.round(8 + (hy - 8) * i / steps), 1, 1, "#c8b890");
  }
}

function drawBoutiqueCatwalk(ctx) {
  wallAndFloor(ctx, "#4a3442", "#c9a85a", "#3e2a32", "#33222a");
  // big curtains on the sides and lights across the top
  for (const x of [0, 112]) {
    for (let i = 0; i < 16; i += 4) {
      px(ctx, x + i, 0, 4, 44, "#7a3622");
      px(ctx, x + i, 0, 1, 44, "#9a4a30");
    }
  }
  const t = now();
  for (let x = 20; x < 110; x += 8) px(ctx, x, 3, 2, 2, (Math.floor(t * 3) + x / 8) % 2 ? "#e8c860" : "#8a7a3a");
  // the runway with gold edges
  const c = TOWN_SCREENS.boutique_catwalk.things.catwalk.box;
  px(ctx, c.x, c.y + 4, c.w, 12, "#ece4d8");
  px(ctx, c.x, c.y + 4, c.w, 1, "#c9a85a");
  px(ctx, c.x, c.y + 15, c.w, 1, "#c9a85a");
  for (let x = c.x + 4; x < c.x + c.w; x += 10) px(ctx, x, c.y + 9, 4, 1, "#d8cfc4");
  // the spotlight lamp
  const s = TOWN_SCREENS.boutique_catwalk.things.spotlight.box;
  px(ctx, s.x + 6, s.y + 12, 2, 16, "#3e3a36");
  px(ctx, s.x + 2, s.y + 26, 10, 2, "#3e3a36");
  px(ctx, s.x + 2, s.y + 6, 10, 7, "#3e3a36");
  px(ctx, s.x + 1, s.y + 8, 2, 3, "#e8c860");
  // audience of little shadowy heads
  for (let x = 4; x < 128; x += 9) {
    const bob = actNow("catwalk") || actNow("spotlight") ? Math.round(Math.abs(Math.sin(t * 6 + x))) : 0;
    px(ctx, x, 64 - bob, 7, 8, "#241a20");
    px(ctx, x + 1, 62 - bob, 2, 2, "#241a20");
    px(ctx, x + 4, 62 - bob, 2, 2, "#241a20");
  }
}

function drawBoutiqueCatwalkFront(ctx) {
  if (actNow("spotlight")) {
    ctx.fillStyle = "rgba(255,244,200,0.18)";
    ctx.beginPath();
    ctx.moveTo(105, 49);
    ctx.lineTo(96, 64);
    ctx.lineTo(124, 64);
    ctx.fill();
  }
  for (let x = 4; x < 128; x += 9) {
    px(ctx, x, 66, 7, 6, "#241a20");
    px(ctx, x + 2, 64, 3, 2, "#241a20");
  }
  if (flash > 0) {
    ctx.fillStyle = "rgba(255, 250, 235, " + Math.min(0.25, flash * 1.5) + ")";
    ctx.fillRect(0, 0, 128, 72);
  }
}

function drawBoutiqueSewing(ctx) {
  wallAndFloor(ctx, "#5e4652", "#3e2a32", "#4a3220", "#3e2a1a");
  // pin cushion board and a tape measure on the wall
  px(ctx, 46, 6, 20, 14, "#8a6e4e");
  for (let i = 0; i < 6; i++) px(ctx, 48 + i * 3, 9 + (i % 2) * 5, 1, 1, ["#a8443a", "#e8c860", "#6e8aa0"][i % 3]);
  for (let i = 0; i < 18; i++) px(ctx, 46 + i, 22 + Math.round(Math.sin(i / 3) * 2), 1, 1, "#e8c860");
  // the old sewing machine on a table
  const m = TOWN_SCREENS.boutique_sewing.things.machine.box;
  px(ctx, m.x, m.y + 14, m.w, 3, "#6e4a30");
  px(ctx, m.x + 2, m.y + 17, 3, 11, "#3e2a1a");
  px(ctx, m.x + m.w - 5, m.y + 17, 3, 11, "#3e2a1a");
  px(ctx, m.x + 6, m.y + 2, 20, 4, "#2e2420");
  px(ctx, m.x + 22, m.y + 2, 4, 12, "#2e2420");
  px(ctx, m.x + 6, m.y + 6, 3, 4, "#2e2420");
  px(ctx, m.x + 6, m.y + 3, 14, 1, "#c9a85a");
  const sewing = actNow("sew");
  px(ctx, m.x + 7, m.y + 10 + (sewing ? Math.floor(now() * 20) % 2 : 0), 1, 3, "#c8c0b4");
  px(ctx, m.x + 4, m.y + 12, 14, 2, "#c98a7e");
  // the button jar
  const b = TOWN_SCREENS.boutique_sewing.things.buttons.box;
  px(ctx, b.x + 1, b.y + 4, 10, 10, "rgba(200,208,208,0.6)");
  px(ctx, b.x + 2, b.y + 2, 8, 2, "#8a6e4e");
  for (const [x, y, c] of [[3, 7, "#a8443a"], [6, 9, "#e8c860"], [3, 11, "#6e8aa0"], [7, 12, "#ece4d8"], [5, 6, "#7aa060"]]) px(ctx, b.x + x, b.y + y, 2, 2, c);
  // shelves of fabric rolls
  const f = TOWN_SCREENS.boutique_sewing.things.fabric.box;
  px(ctx, f.x, f.y, f.w, f.h, "#3e2a1a");
  const rolls = ["#7a3622", "#c98a7e", "#4e5a40", "#5a3a52", "#c9a85a", "#6e8aa0", "#ece4d8", "#a8443a"];
  for (let row = 0; row < 3; row++) {
    px(ctx, f.x, f.y + 13 + row * 14, f.w, 1, "#6e4a30");
    for (let i = 0; i < 5; i++) {
      const c = rolls[(i * 3 + row) % rolls.length];
      px(ctx, f.x + 2 + i * 9, f.y + 3 + row * 14, 8, 10, c);
      px(ctx, f.x + 2 + i * 9, f.y + 3 + row * 14, 8, 1, "rgba(255,255,255,0.2)");
    }
  }
}

function drawBoutiqueSewingFront(ctx) {}

function drawVetWaiting(ctx) {
  wallAndFloor(ctx, "#a8a094", "#7a8a8a", "#7e8a8a", "#6e7a7a", true);
  px(ctx, 0, 30, 128, 14, "#8e9a9a");
  // a clock and a poster
  px(ctx, 52, 4, 10, 10, "#ece4d8");
  px(ctx, 56, 6, 1, 4, "#3e3a36");
  px(ctx, 56, 9, 3, 1, "#3e3a36");
  px(ctx, 66, 6, 14, 18, "#ece4d8");
  px(ctx, 68, 8, 10, 6, "#7aa060");
  px(ctx, 68, 16, 10, 1, "#8e8478");
  px(ctx, 68, 19, 7, 1, "#8e8478");
  // the fish tank
  const k = TOWN_SCREENS.vet_waiting.things.tank.box;
  px(ctx, k.x, k.y + 20, k.w, 8, "#6e5438");
  px(ctx, k.x + 1, k.y, k.w - 2, 20, "#4e6a7a");
  px(ctx, k.x + 1, k.y, k.w - 2, 2, "#8aa8b8");
  px(ctx, k.x + 1, k.y + 17, k.w - 2, 3, "#a8987a");
  px(ctx, k.x + 6, k.y + 8, 1, 9, "#6e8a44");
  px(ctx, k.x + 22, k.y + 10, 1, 7, "#6e8a44");
  const watching = actNow("tankwatch");
  const t = now();
  const fx = watching ? k.x + k.w - 10 : k.x + 8 + Math.round((Math.sin(t * 0.8) + 1) * 8);
  px(ctx, fx, k.y + 8 + Math.round(Math.sin(t * 2)), 5, 3, "#e8a040");
  px(ctx, fx + 5, k.y + 8 + Math.round(Math.sin(t * 2)), 2, 3, "#e8a040");
  if (Math.floor(t * 2) % 3 === 0) px(ctx, k.x + 18, k.y + 4 + (Math.floor(t * 6) % 6), 1, 1, "#c8d0d0");
  // comfy chairs with magazines
  const c = TOWN_SCREENS.vet_waiting.things.chairs.box;
  for (let i = 0; i < 2; i++) {
    const x = c.x + i * 21;
    px(ctx, x, c.y + 4, 20, 10, "#7aa060");
    px(ctx, x, c.y + 14, 20, 6, "#6e8a50");
    px(ctx, x + 2, c.y + 20, 2, 6, "#5e4430");
    px(ctx, x + 16, c.y + 20, 2, 6, "#5e4430");
  }
  px(ctx, c.x + 28, c.y + 12, 8, 2, "#c98a7e");
}

function drawVetWaitingFront(ctx) {
  const b = TOWN_SCREENS.vet_waiting.things.toys.box;
  const playing = actNow("vettoys");
  px(ctx, b.x + 2, b.y + 8, 22, 10, "#c98a3a");
  px(ctx, b.x + 2, b.y + 8, 22, 2, "#e8c860");
  px(ctx, b.x + 6, b.y + 5, 5, 4, "#c0504a");
  px(ctx, b.x + 14, b.y + 4, 6, 5, "#6e8aa0");
  if (playing) {
    const up = Math.abs(Math.sin(playing.t * 5)) * 10;
    px(ctx, b.x + 10, Math.round(b.y - up), 5, 5, "#e8c860");
  }
}

function drawVetTeeth(ctx) {
  wallAndFloor(ctx, "#a8b0a8", "#7a8a8a", "#7e8a8a", "#6e7a7a", true);
  // the big dentist chair with a lamp
  const c = TOWN_SCREENS.vet_teeth.things.chair.box;
  px(ctx, c.x + 4, c.y + 24, 28, 6, "#6e8aa0");
  px(ctx, c.x + 2, c.y + 8, 8, 20, "#6e8aa0");
  px(ctx, c.x + 14, c.y + 30, 6, 6, "#8e8478");
  px(ctx, c.x + 30, c.y, 2, 12, "#8e8478");
  px(ctx, c.x + 26, c.y - 2, 10, 4, "#c8c0b4");
  px(ctx, c.x + 28, c.y + 2, 6, 1, "#fff4c8");
  // a poster of a big smiling tooth
  px(ctx, 48, 6, 10, 14, "#ece4d8");
  px(ctx, 50, 8, 6, 6, "#ffffff");
  px(ctx, 50, 14, 2, 3, "#ffffff");
  px(ctx, 54, 14, 2, 3, "#ffffff");
  px(ctx, 51, 10, 1, 1, "#3e3a36");
  px(ctx, 54, 10, 1, 1, "#3e3a36");
  px(ctx, 52, 12, 2, 1, "#c0504a");
  // the eye chart
  const e = TOWN_SCREENS.vet_teeth.things.chart.box;
  px(ctx, e.x, e.y, e.w, e.h, "#ece4d8");
  const rows = [[8, 5], [6, 4], [4, 3], [3, 2], [2, 1]];
  let y = e.y + 3;
  for (const [n, size] of rows) {
    for (let i = 0; i < Math.floor(18 / (size + 1)); i++) px(ctx, e.x + 2 + i * (size + 1), y, size, size, "#3e3a36");
    y += size + 2;
  }
  // the x-ray screen
  const x = TOWN_SCREENS.vet_teeth.things.xray.box;
  px(ctx, x.x, x.y, x.w, x.h, "#8e8478");
  px(ctx, x.x + 3, x.y + 3, x.w - 6, x.h - 10, "#1e2a2e");
  px(ctx, x.x + 2, x.y + x.h - 6, 4, 6, "#6e6458");
  px(ctx, x.x + x.w - 6, x.y + x.h - 6, 4, 6, "#6e6458");
}

function drawVetTeethFront(ctx) {
  const t = actNow("teeth");
  if (t) {
    const bx = pal.x + 14 + Math.round(Math.sin(t.t * 12) * 2);
    px(ctx, bx, pal.y + 9, 8, 1, "#6e8aa0");
    px(ctx, bx, pal.y + 8, 3, 1, "#ece4d8");
  }
  const x = actNow("xray");
  if (x) {
    // your Pal's bones glow through the screen
    const g = "#a8e0e8";
    const sx = pal.x + 3;
    const sy = pal.y + 1;
    px(ctx, sx, sy, 14, 15, "rgba(30,42,46,0.85)");
    px(ctx, sx + 4, sy + 1, 6, 5, g);
    px(ctx, sx + 5, sy + 2, 1, 1, "#1e2a2e");
    px(ctx, sx + 8, sy + 2, 1, 1, "#1e2a2e");
    px(ctx, sx + 6, sy + 6, 2, 6, g);
    for (let i = 0; i < 3; i++) px(ctx, sx + 3, sy + 7 + i * 2, 8, 1, g);
    px(ctx, sx + 3, sy + 13, 2, 2, g);
    px(ctx, sx + 9, sy + 13, 2, 2, g);
  }
  const e = actNow("eyetest");
  if (e) {
    px(ctx, pal.x + 3, pal.y + 4, 14, 1, "#3e3a36");
    px(ctx, pal.x + 4, pal.y + 3, 5, 3, "rgba(200,208,208,0.6)");
    px(ctx, pal.x + 11, pal.y + 3, 5, 3, "rgba(200,208,208,0.6)");
  }
}

// bits and bubbles in front of everything, on every new screen
function drawScreenBits(ctx) {
  for (const b of screenBits) px(ctx, Math.round(b.x), Math.round(b.y), 1, 1, b.color);
  for (const b of bubbles) {
    if (b.kind === "bubble") {
      px(ctx, Math.round(b.x), Math.round(b.y), 3, 3, "rgba(236,228,216,0.6)");
      px(ctx, Math.round(b.x), Math.round(b.y), 1, 1, "#ffffff");
    } else {
      px(ctx, Math.round(b.x), Math.round(b.y), 1, 1, "#8aa8b8");
    }
  }
}

const withBits = front => ctx => {
  front(ctx);
  drawScreenBits(ctx);
};

Object.assign(PLACE_DRAW, {
  cafe_terrace: [drawCafeTerrace, withBits(drawCafeTerraceFront)],
  cafe_kitchen: [drawCafeKitchen, withBits(drawCafeKitchenFront)],
  salon_spa: [drawSalonSpa, withBits(drawSalonSpaFront)],
  salon_bows: [drawSalonBows, withBits(drawSalonBowsFront)],
  library_kids: [drawLibraryKids, withBits(drawLibraryKidsFront)],
  library_stars: [drawLibraryStars, withBits(drawLibraryStarsFront)],
  pond_reeds: [drawPondReeds, withBits(drawPondReedsFront)],
  pond_bridge: [drawPondBridge, withBits(drawPondBridgeFront)],
  boutique_catwalk: [drawBoutiqueCatwalk, withBits(drawBoutiqueCatwalkFront)],
  boutique_sewing: [drawBoutiqueSewing, withBits(drawBoutiqueSewingFront)],
  vet_waiting: [drawVetWaiting, withBits(drawVetWaitingFront)],
  vet_teeth: [drawVetTeeth, withBits(drawVetTeethFront)],
});
