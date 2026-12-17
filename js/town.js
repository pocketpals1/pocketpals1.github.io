// More places in town you reach with the Map: a café, a pet salon, a library,
// a pond, a clothes boutique and a vet clinic. Each has its own music and things to do.
// The numbers in OUTSIDE below are in sql/020_town.sql too, change both!

Object.assign(PLACES, {
  cafe:     { name: "Crumb Café", tune: "cafe",
              hint: "Tap the cake cabinet, the cocoa machine or the cookie jar for a treat. Tap a table to sit down or Barley the baker to chat. The menu board starts Café Rush, help serve the guests!",
              travel: ["Walking to the café...", "Smelling fresh bread...", "Here we are!"] },
  salon:    { name: "Fluff & Puff salon", tune: "salon",
              hint: "Tap the tub for a wash, the dryer for a fluff up, the brushes for a brush. The colour cabinet has fur dye that lasts a day. The mirror lets you change your look. Tap the scissors sign to play Fluff & Puff.",
              travel: ["Walking to the salon...", "Hearing the hair dryers...", "Here we are!"] },
  library:  { name: "Library", tune: "library",
              hint: "Tap the shelves to read a story, the beanbag for a quiet rest or Mrs. Inkwing the owl to chat. The book cart starts Quiet Shelves. Shh!",
              travel: ["Walking to the library...", "Tiptoeing in...", "Here we are!"] },
  pond:     { name: "Willow pond", tune: "pond", outdoor: true,
              hint: "Tap the dock to go fishing, the water to paddle, the blanket for a picnic or the pebbles to look for treasure.",
              travel: ["Walking to the pond...", "Hearing the frogs...", "Here we are!"] },
  boutique: { name: "Moth & Velvet boutique", tune: "boutique",
              hint: "Tap the rack for clothes you can only get here. The fitting room opens your Wardrobe. Tap the mirror spot to twirl. Dress the mannequin to play Outfit Match.",
              travel: ["Walking to the boutique...", "Window shopping...", "Here we are!"] },
  vet:      { name: "Paw & Claw clinic", tune: "vet",
              hint: "Tap the table for a checkup, the cabinet for a tonic when your Pal feels poorly, the scale, or the lollipop jar. The stethoscope on the wall starts Gentle Checkup.",
              travel: ["Walking to the vet...", "Being brave...", "Here we are!"] },
});

const TOWN_IDS = ["cafe", "salon", "library", "pond", "boutique", "vet"];

// each of these is one screen, so no walking left and right
for (const id of TOWN_IDS) {
  PLACES[id].group = id;
  PLACE_ORDER[id] = [id];
  ROOMS[id] = { name: PLACES[id].name, hint: PLACES[id].hint };
}
Object.assign(ROOM_START, {
  cafe: { x: 62, y: 48 }, salon: { x: 70, y: 48 }, library: { x: 52, y: 48 },
  pond: { x: 30, y: 42 }, boutique: { x: 66, y: 48 }, vet: { x: 20, y: 48 },
});

// price below 0 means you get Sparkles
Object.assign(OUTSIDE, {
  cake:      { name: "Cake",         price: 8, hunger: 25, fun: 10, xp: 2, wait: 10 },
  cocoa:     { name: "Cocoa",        price: 4, hunger: 8, fun: 8, energy: 6, xp: 2, wait: 10 },
  biscuit:   { name: "Cookie jar",   price: 2, hunger: 10, fun: 4, xp: 1, wait: 10 },
  cafetable: { name: "Café table",   energy: 8, fun: 3, xp: 1, wait: 10 },
  wash:      { name: "Salon wash",   price: 5, clean: 40, xp: 2, wait: 10 },
  dryer:     { name: "Fluff dryer",  price: 3, fun: 8, clean: 8, xp: 1, wait: 10 },
  brush:     { name: "Brushing",     price: 2, fun: 6, clean: 12, xp: 1, wait: 10 },
  read:      { name: "Story time",   fun: 8, energy: 4, xp: 2, wait: 10 },
  nook:      { name: "Beanbag rest", energy: 15, xp: 1, wait: 10 },
  paddle:    { name: "Paddling",     fun: 14, energy: -4, clean: -8, xp: 2, wait: 10 },
  pebbles:   { name: "Pebble hunt",  price: -2, fun: 4, xp: 1, wait: 10 },
  pondpicnic:    { name: "Picnic",       price: 4, hunger: 15, energy: 6, fun: 6, xp: 2, wait: 10 },
  twirl:     { name: "Twirl",        fun: 8, xp: 1, wait: 10 },
  checkup:   { name: "Checkup",      price: 6, hunger: 8, energy: 8, fun: 8, clean: 8, xp: 2, wait: 10, perDay: 3 },
  tonic:     { name: "Tonic",        price: 12, hunger: 20, energy: 20, fun: 10, clean: 10, xp: 2, wait: 10, perDay: 2 },
  vetscale:     { name: "Scale",        fun: 4, xp: 1, wait: 10 },
  lollipop:  { name: "Lollipop",     fun: 3, candy: 1, wait: 10, perDay: 3 },
});

Object.assign(ACT_LENGTH, {
  cake: 2.6, cocoa: 2.6, biscuit: 2, cafetable: 4, wash: 4, dryer: 3.5, brush: 3, read: 3, nook: 4,
  paddle: 3.5, pebbles: 2.4, pondpicnic: 3.5, twirl: 2, checkup: 3.5, tonic: 2.5, vetscale: 2.5, lollipop: 1.8,
});

// where your Pal stands for each thing. k goes from 0 to 1, t is seconds
const TOWN_POSES = {
  cake:      a => pose(64, 48, true),
  cocoa:     a => pose(90, 48, false),
  biscuit:   a => pose(84, 48, false),
  cafetable: a => pose(12, 33, false),
  wash:      a => { pose(6, 30, false); if (every(a, 0.12)) bubbles.push(bubble(10 + Math.random() * 18, 40)); },
  dryer:     a => { pose(45, 30, false); if (every(a, 0.7)) pal.floaters.push({ icon: "heart", x: 54 + Math.random() * 8, y: 24, life: 0.8 }); },
  brush:     a => { pose(74, 48, Math.floor(a.t * 4) % 2 === 0); },
  read:      a => pose(44, 48, false),
  nook:      a => { pose(98, 41, true); if (every(a, 1.2)) pal.floaters.push({ icon: "zzz", x: 112, y: 38, life: 1.5 }); },
  paddle:    a => { pose(78 + Math.sin(a.t * 2) * 10, 44, Math.cos(a.t * 2) < 0); if (every(a, 0.1)) bubbles.push(splash(pal.x + 10, 60)); },
  pebbles:   (a, k) => pose(8 + k * 6, 48, false),
  pondpicnic:    a => pose(22, 38, false),
  twirl:     a => pose(54, 48, Math.floor(a.t * 6) % 2 === 0),
  checkup:   a => { pose(46, 20, false); if (every(a, 0.9)) pal.floaters.push({ icon: "heart", x: 56 + Math.random() * 8, y: 18, life: 1 }); },
  tonic:     a => pose(80, 48, false),
  vetscale:     a => pose(6, 41, false),
  lollipop:  a => pose(94, 48, false),
};

// true once every `seconds` of the activity, the same on any screen speed
function every(a, seconds) {
  if (a.t < (a.next || 0)) return false;
  a.next = a.t + seconds;
  return true;
}

function pose(x, y, left) {
  pal.x = x;
  pal.y = y;
  pal.facingLeft = left;
}

let bubbles = [];
const bubble = (x, y) => ({ x, y, vx: (Math.random() - 0.5) * 6, vy: -8 - Math.random() * 8, life: 1.2, kind: "bubble" });
const splash = (x, y) => ({ x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 15, life: 0.6, kind: "splash" });

let frogs = [{ x: 96, y: 54, hop: 0 }, { x: 116, y: 64, hop: 0 }];

function updateTown(dt) {
  bubbles = bubbles.filter(b => (b.life -= dt) > 0);
  for (const b of bubbles) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.kind === "splash") b.vy += 80 * dt;
  }
  updateScreens(dt);
  if (room === "pond" || room === "pond_reeds") {
    for (const f of frogs) {
      f.hop = Math.max(0, f.hop - dt);
      if (f.hop === 0 && Math.random() < dt * 0.15) f.hop = 0.5;
    }
  }
}

// ---------- what you can tap in each place ----------

const CAFE = {
  cake:   { x: 38, y: 18, w: 24, h: 30 },
  baker:  { x: 84, y: 10, w: 18, h: 20 },
  jar:    { x: 104, y: 20, w: 10, h: 12 },
  cocoa:  { x: 114, y: 14, w: 14, h: 18 },
  table:  { x: 2,  y: 40, w: 32, h: 26 },
  board:  { x: 6,  y: 6,  w: 26, h: 16 },
};

const SALON = {
  tub:    { x: 2,  y: 30, w: 32, h: 22 },
  dryer:  { x: 40, y: 12, w: 28, h: 40 },
  brush:  { x: 72, y: 34, w: 16, h: 18 },
  mirror: { x: 94, y: 4,  w: 32, h: 40 },
  dye:    { x: 70, y: 6,  w: 22, h: 24 },
  sign:   { x: 6,  y: 4,  w: 24, h: 10 },
};

const LIBRARY = {
  shelves: { x: 0,  y: 2,  w: 78, h: 44 },
  owl:     { x: 80, y: 18, w: 14, h: 28 },
  nook:    { x: 94, y: 44, w: 32, h: 22 },
  cart:    { x: 4,  y: 50, w: 20, h: 16 },
};

const POND = {
  dock:    { x: 56, y: 38, w: 30, h: 10 },
  water:   { x: 48, y: 48, w: 80, h: 24 },
  blanket: { x: 14, y: 50, w: 32, h: 12 },
  pebbles: { x: 0,  y: 62, w: 40, h: 10 },
};

const BOUTIQUE = {
  rack:     { x: 2,  y: 10, w: 40, h: 38 },
  mannequin:{ x: 46, y: 12, w: 16, h: 34 },
  keeper:   { x: 70, y: 14, w: 20, h: 22 },
  fitting:  { x: 96, y: 4,  w: 30, h: 48 },
  spot:     { x: 48, y: 52, w: 30, h: 14 },
};

const VET = {
  table:    { x: 36, y: 30, w: 34, h: 20 },
  scale:    { x: 2,  y: 54, w: 26, h: 12 },
  cabinet:  { x: 74, y: 4,  w: 22, h: 28 },
  doctor:   { x: 98, y: 14, w: 16, h: 22 },
  jar:      { x: 114, y: 22, w: 12, h: 12 },
  stetho:   { x: 30, y: 6,  w: 10, h: 16 },
};

// short stories from the library shelves
const LIBRARY_BOOKS = [
  { title: "The Lantern Keeper", text: "Deep in the Hollow Wood an old badger lit one lantern every night, so nobody would lose their way. One night a small fox asked why. \"Because someone lit one for me once,\" said the badger, and handed the fox a match." },
  { title: "Soup for Seven", text: "Seven mice shared one pot. Each brought one thing: a pea, a bean, a carrot, a crumb, a leaf, a salt grain and a song. The song made it the best soup of them all." },
  { title: "The Shy Cloud", text: "There was a cloud too shy to rain. It hid behind hills and tucked itself under the moon. One dry summer the flowers called its name, so it cried happy tears all over the meadow." },
  { title: "Moss and the Moon", text: "A little hedgehog tried to bring the moon home in a bucket of water. Every night it was there, and every morning it was gone. \"It's visiting,\" said Grandma, \"just like you do.\"" },
  { title: "The Map With No Edges", text: "A raccoon drew a map of everywhere. Every time she reached the edge of the paper she glued on more. In the end the map was so big it became a blanket, and she slept under the whole world." },
  { title: "Why Foxes Have Warm Tails", text: "Long ago foxes had cold tails. One winter a fox wrapped hers around a freezing sparrow. The sparrow thanked her with a spark from the sun, and fox tails have stayed warm ever since." },
  { title: "The Quiet Shop", text: "In a town nobody remembers was a shop that sold only silence. People came in after loud days and bought a jar. The shopkeeper never got rich, but everybody slept very well." },
];

// tap in a town place, true when something happened
function townPointerDown(x, y) {
  const doIt = kind => (outsideWork(kind), true);
  const play = game => (startGame(game, unlockedLevel(game, state.bestScores[game] || 0)), true);
  if (room === "cafe") {
    if (inBox(x, y, CAFE.cake)) return doIt("cake");
    if (inBox(x, y, CAFE.cocoa)) return doIt("cocoa");
    if (inBox(x, y, CAFE.jar)) return doIt("biscuit");
    if (inBox(x, y, CAFE.board)) return play("cafe");
    if (inBox(x, y, CAFE.table)) return doIt("cafetable");
  } else if (room === "salon") {
    if (inBox(x, y, SALON.mirror)) {
      openBox("wardrobe-box");
      fillWardrobe();
      return true;
    }
    if (inBox(x, y, SALON.dye)) {
      openBox("dye-box");
      return true;
    }
    if (inBox(x, y, SALON.sign)) return play("salon");
    if (inBox(x, y, SALON.tub)) return doIt("wash");
    if (inBox(x, y, SALON.dryer)) return doIt("dryer");
    if (inBox(x, y, SALON.brush)) return doIt("brush");
  } else if (room === "library") {
    if (inBox(x, y, LIBRARY.cart)) return play("library");
    if (inBox(x, y, LIBRARY.shelves)) return doIt("read");
    if (inBox(x, y, LIBRARY.nook)) return doIt("nook");
  } else if (room === "pond") {
    if (inBox(x, y, POND.dock)) {
      return play("fish");
    }
    if (inBox(x, y, POND.blanket)) return doIt("pondpicnic");
    if (inBox(x, y, POND.pebbles)) return doIt("pebbles");
    if (inBox(x, y, POND.water)) return doIt(iceTap("paddle"));
  } else if (room === "boutique") {
    if (inBox(x, y, BOUTIQUE.rack)) {
      openBox("boutique-box");
      return true;
    }
    if (inBox(x, y, BOUTIQUE.fitting)) {
      openBox("wardrobe-box");
      fillWardrobe();
      return true;
    }
    if (inBox(x, y, BOUTIQUE.mannequin)) return play("boutique");
    if (inBox(x, y, BOUTIQUE.spot)) return doIt("twirl");
  } else if (room === "vet") {
    if (inBox(x, y, VET.stetho)) return play("vet");
    if (inBox(x, y, VET.table)) return doIt("checkup");
    if (inBox(x, y, VET.cabinet)) return doIt("tonic");
    if (inBox(x, y, VET.scale)) return doIt("vetscale");
    if (inBox(x, y, VET.jar)) return doIt("lollipop");
  }
  return false;
}

// after the thing is paid for and started
function townDone(kind) {
  const name = state.pet.name;
  const say = {
    cake: "A slice of honey cake. Crumbs everywhere!",
    cocoa: "Warm cocoa with a marshmallow on top.",
    biscuit: "A cookie from the jar. Crunch!",
    cafetable: name + " sits down and watches the town go by.",
    wash: "Bubbles! " + name + " gets a proper salon wash.",
    dryer: "Whoosh! " + name + " is fluffy as a cloud.",
    brush: "Brush, brush, brush. So shiny!",
    read: name + " picks a book from the shelf...",
    nook: name + " sinks into the beanbag. So cosy.",
    paddle: "Splash! The water is cold but fun.",
    pondpicnic: "A picnic by the water. Sandwiches and berries!",
    twirl: name + " does a twirl. Madame Moth claps.",
    checkup: "Dr. Bramble listens to " + name + "'s heart. All good!",
    tonic: "A spoon of berry tonic. " + name + " feels much better.",
    lollipop: "A lollipop for being brave! It's a candy for the fridge.",
  }[kind] || screenSay(kind);
  if (say) toast(say);
  if (kind === "pebbles") toast("Found a shiny pebble! You get " + -OUTSIDE.pebbles.price + " Sparkles.");
  if (kind === "vetscale") toast(name + " weighs " + (3 + Math.floor(Math.random() * 40) / 10) + " pocket units. Perfect!");
  if (kind === "read") {
    const book = LIBRARY_BOOKS[Math.floor(Math.random() * LIBRARY_BOOKS.length)];
    setTimeout(() => showPopup(book.title, book.text, state.pet.skin, "heart"), 900);
  }
  if (kind === "wash") for (let i = 0; i < 10; i++) bubbles.push(bubble(8 + Math.random() * 22, 42));
}

// ---------- drawing ----------

// the same front picture for all of them, it checks the room
function drawTownFront(ctx) {
  const a = outsideAct;
  const eating = a && a.t > 0.5;
  if (room === "cafe") {
    // the table is in front so your Pal sits behind it
    const t = CAFE.table;
    px(ctx, t.x, t.y + 6, 32, 3, "#8a5a3a");
    px(ctx, t.x, t.y + 6, 32, 1, "#a0704a");
    px(ctx, t.x + 14, t.y + 9, 4, 14, "#5a3a24");
    px(ctx, t.x + 8, t.y + 22, 16, 2, "#5a3a24");
    px(ctx, t.x + 4, t.y + 3, 4, 3, "#d8cfc4");
    px(ctx, t.x + 24, t.y + 4, 3, 2, "#c98a7e");
    if (eating && a.kind === "cake") {
      px(ctx, pal.x - 2, pal.y + 10, 6, 4, "#e8d8b0");
      px(ctx, pal.x - 2, pal.y + 9, 6, 1, "#c98a7e");
    }
    if (eating && (a.kind === "cocoa")) {
      px(ctx, pal.x + 15, pal.y + 8, 5, 5, "#a8443a");
      px(ctx, pal.x + 16, pal.y + 8, 3, 1, "#ece4d8");
      if (Math.floor(a.t * 3) % 2) px(ctx, pal.x + 17, pal.y + 4, 1, 3, "rgba(236,228,216,0.6)");
    }
    if (eating && a.kind === "biscuit") px(ctx, pal.x + 15, pal.y + 9, 4, 4, "#c8904a");
  }
  if (room === "salon") {
    const t = SALON.tub;
    px(ctx, t.x + 2, t.y + 10, 28, 10, "#d8cfc4");
    px(ctx, t.x + 2, t.y + 10, 28, 2, "#ece4d8");
    px(ctx, t.x + 4, t.y + 20, 3, 2, "#8a7a64");
    px(ctx, t.x + 25, t.y + 20, 3, 2, "#8a7a64");
    // the dryer hood comes down over your Pal
    const d = SALON.dryer;
    const down = a && a.kind === "dryer";
    const hy = down ? d.y + 12 : d.y + 4;
    px(ctx, d.x + 4, hy, 22, 10, "#a8a094");
    px(ctx, d.x + 6, hy + 8, 18, 3, "#8e8478");
    px(ctx, d.x + 6, hy + 2, 6, 2, "#c8c0b4");
    if (a && a.kind === "brush") {
      const bx = pal.x + 12 + Math.round(Math.sin(a.t * 10) * 3);
      px(ctx, bx, pal.y + 6, 6, 2, "#8a5a3a");
      px(ctx, bx, pal.y + 8, 6, 1, "#ece4d8");
    }
  }
  if (room === "library" && a && a.kind === "read") {
    px(ctx, pal.x + 3, pal.y + 9, 14, 7, "#ece4d8");
    px(ctx, pal.x + 3, pal.y + 9, 14, 1, "#8a4a3a");
    px(ctx, pal.x + 10, pal.y + 9, 1, 7, "#b8ae9e");
    for (let i = 0; i < 3; i++) {
      px(ctx, pal.x + 4, pal.y + 11 + i * 2, 5, 1, "#8e8478");
      px(ctx, pal.x + 12, pal.y + 11 + i * 2, 4, 1, "#8e8478");
    }
  }
  if (room === "pond") {
    if (a && a.kind === "paddle") {
      px(ctx, Math.round(pal.x) - 1, pal.y + 11, 22, 8, "rgba(78,106,122,0.85)");
      px(ctx, Math.round(pal.x) + 1, pal.y + 11, 18, 1, "#8aa8b8");
    }
    if (a && a.kind === "pondpicnic" && a.t > 0.5) {
      px(ctx, pal.x + 14, pal.y + 9, 6, 3, "#e8d8b0");
      px(ctx, pal.x + 14, pal.y + 10, 6, 1, "#7aa060");
    }
    if (a && a.kind === "pebbles" && a.t > 1) {
      px(ctx, pal.x + 15, pal.y + 8, 3, 3, "#c8d0d0");
      px(ctx, pal.x + 16, pal.y + 8, 1, 1, "#ffffff");
    }
    // frogs sleep through the winter when the pond is frozen
    if (!pondFrozen()) for (const f of frogs) drawFrog(ctx, f);
  }
  if (room === "vet") {
    if (a && a.kind === "vetscale") {
      const n = Math.floor(a.t * 8) % 10;
      px(ctx, VET.scale.x + 9, VET.scale.y + 4, 8, 4, "#2e3a2e");
      px(ctx, VET.scale.x + 10 + (n % 6), VET.scale.y + 5, 1, 2, "#8ae890");
    }
    if (a && a.kind === "tonic") {
      px(ctx, pal.x + 14, pal.y + 8, 6, 1, "#c8d0d0");
      px(ctx, pal.x + 13, pal.y + 7, 2, 2, "#a8443a");
    }
    if (a && a.kind === "lollipop") {
      px(ctx, pal.x + 16, pal.y + 4, 1, 8, "#ece4d8");
      px(ctx, pal.x + 14, pal.y + 1, 5, 4, "#c0504a");
      px(ctx, pal.x + 15, pal.y + 2, 2, 1, "#e8c860");
    }
  }
  for (const b of bubbles) {
    if (b.kind === "bubble") {
      px(ctx, Math.round(b.x), Math.round(b.y), 3, 3, "rgba(236,228,216,0.6)");
      px(ctx, Math.round(b.x), Math.round(b.y), 1, 1, "#ffffff");
    } else {
      px(ctx, Math.round(b.x), Math.round(b.y), 1, 1, "#8aa8b8");
    }
  }
}

function drawFrog(ctx, f) {
  const y = Math.round(f.y - Math.sin((f.hop / 0.5) * Math.PI) * 4);
  px(ctx, f.x - 3, f.y + 2, 10, 2, "#4e6a3a");
  px(ctx, f.x, y, 5, 3, "#6e8a44");
  px(ctx, f.x, y - 1, 1, 1, "#e8e0c8");
  px(ctx, f.x + 4, y - 1, 1, 1, "#e8e0c8");
}

function wallAndFloor(ctx, wall, trim, floorA, floorB, tiles) {
  px(ctx, 0, 0, 128, 46, wall);
  px(ctx, 0, 44, 128, 2, trim);
  if (tiles) {
    for (let y = 46; y < 72; y += 6)
      for (let x = 0; x < 128; x += 6) px(ctx, x, y, 6, 6, (x + y) % 12 === 4 ? floorA : floorB);
  } else {
    px(ctx, 0, 46, 128, 26, floorA);
    for (let y = 51; y < 72; y += 5) px(ctx, 0, y, 128, 1, floorB);
  }
}

function drawCafe(ctx) {
  wallAndFloor(ctx, "#7a5c48", "#5a3a24", "#6b4a30", "#573a24");
  for (let x = 0; x < 128; x += 8) px(ctx, x, 26, 4, 18, "#6c4f3e");
  px(ctx, 0, 26, 128, 1, "#5a3a24");
  // chalkboard menu
  px(ctx, 6, 6, 26, 16, "#5e4430");
  px(ctx, 7, 7, 24, 14, "#2e3430");
  for (let i = 0; i < 4; i++) px(ctx, 10, 9 + i * 3, 10 + (i * 5) % 9, 1, "#c8c0b4");
  px(ctx, 25, 9, 3, 3, "#c98a7e");
  // hanging lamps
  for (const lx of [20, 70]) {
    px(ctx, lx, 0, 1, 6, "#3e2a1a");
    px(ctx, lx - 3, 6, 7, 3, "#c98a3a");
    px(ctx, lx - 1, 9, 3, 1, "#f4e8a0");
  }
  // the cake cabinet
  const c = CAFE.cake;
  px(ctx, c.x, c.y, c.w, c.h, "#5e4430");
  px(ctx, c.x + 2, c.y + 2, c.w - 4, c.h - 6, "#8ab0b8");
  px(ctx, c.x + 2, c.y + 2, 3, c.h - 6, "#a8c8d0");
  for (let row = 0; row < 3; row++) {
    px(ctx, c.x + 2, c.y + 10 + row * 7, c.w - 4, 1, "#5e4430");
    const cakes = [["#e8d8b0", "#c98a7e"], ["#8a5a3a", "#e8c860"], ["#ece4d8", "#a8443a"]];
    for (let i = 0; i < 3; i++) {
      const [body, top] = cakes[(row + i) % 3];
      px(ctx, c.x + 4 + i * 6, c.y + 6 + row * 7, 5, 4, body);
      px(ctx, c.x + 4 + i * 6, c.y + 6 + row * 7, 5, 1, top);
    }
  }
  // counter, baker, cookie jar, cocoa machine
  px(ctx, 80, 30, 48, 18, "#6e5438");
  px(ctx, 80, 30, 48, 2, "#8a6e4e");
  for (let x = 84; x < 128; x += 10) px(ctx, x, 34, 6, 10, "#5e4430");
  drawBaker(ctx, CAFE.baker);
  const j = CAFE.jar;
  px(ctx, j.x + 1, j.y + 2, 8, 9, "rgba(200,208,208,0.7)");
  px(ctx, j.x + 2, j.y, 6, 2, "#a8443a");
  px(ctx, j.x + 2, j.y + 5, 3, 3, "#c8904a");
  px(ctx, j.x + 5, j.y + 7, 3, 3, "#a8703a");
  const m = CAFE.cocoa;
  px(ctx, m.x + 1, m.y, 12, 16, "#8e8478");
  px(ctx, m.x + 3, m.y + 2, 8, 4, "#3e3a36");
  px(ctx, m.x + 5, m.y + 3, 2, 2, "#e8c860");
  px(ctx, m.x + 5, m.y + 8, 4, 2, "#3e2a1a");
  px(ctx, m.x + 5, m.y + 12, 4, 4, "#ece4d8");
}

function drawBaker(ctx, b) {
  // a round bear baker with a tall white hat
  const bob = Math.floor(performance.now() / 800) % 2;
  const y = b.y + bob;
  px(ctx, b.x + 4, y, 10, 5, "#ece4d8");
  px(ctx, b.x + 3, y + 4, 12, 2, "#d8cfc4");
  px(ctx, b.x + 3, y + 6, 12, 10, "#8a5a3a");
  px(ctx, b.x + 2, y + 6, 2, 3, "#8a5a3a");
  px(ctx, b.x + 14, y + 6, 2, 3, "#8a5a3a");
  px(ctx, b.x + 6, y + 10, 6, 4, "#c8a070");
  px(ctx, b.x + 5, y + 9, 2, 2, "#1e1a18");
  px(ctx, b.x + 11, y + 9, 2, 2, "#1e1a18");
  px(ctx, b.x + 8, y + 11, 2, 1, "#1e1a18");
  px(ctx, b.x + 2, y + 16, 14, 4, "#ece4d8");
}

function drawSalon(ctx) {
  wallAndFloor(ctx, "#8a7068", "#6e5450", "#6a6458", "#5a5448", true);
  for (let y = 4; y < 40; y += 10)
    for (let x = (y % 20 === 4 ? 4 : 9); x < 128; x += 10) px(ctx, x, y, 2, 2, "#9a807a");
  // sign with scissors
  px(ctx, 6, 4, 24, 10, "#5e4430");
  px(ctx, 7, 5, 22, 8, "#d8cfc4");
  for (const ry of [6, 10]) {
    px(ctx, 10, ry, 3, 3, "#a8443a");
    px(ctx, 11, ry + 1, 1, 1, "#d8cfc4");
  }
  for (let i = 0; i < 12; i++) {
    px(ctx, 13 + i, 7 + Math.round(i / 3), 1, 1, "#3e3a36");
    px(ctx, 13 + i, 11 - Math.round(i / 3), 1, 1, "#3e3a36");
  }
  // the tub on legs
  const t = SALON.tub;
  px(ctx, t.x + 2, t.y + 8, 28, 4, "#b8ae9e");
  px(ctx, t.x + 24, t.y - 4, 2, 12, "#a8b0b8");
  px(ctx, t.x + 20, t.y - 4, 5, 2, "#a8b0b8");
  // chair with the dryer
  const d = SALON.dryer;
  // the dryer stand next to the chair
  px(ctx, d.x + 27, d.y + 6, 2, 38, "#8e8478");
  px(ctx, d.x + 24, d.y + 43, 8, 2, "#6e6458");
  px(ctx, d.x + 22, d.y + 8, 6, 2, "#8e8478");
  px(ctx, d.x + 2, d.y + 34, 26, 4, "#a8443a");
  px(ctx, d.x + 2, d.y + 24, 4, 14, "#a8443a");
  px(ctx, d.x + 24, d.y + 24, 4, 14, "#a8443a");
  px(ctx, d.x + 13, d.y + 38, 4, 6, "#5a5448");
  px(ctx, d.x + 8, d.y + 43, 14, 2, "#5a5448");
  // the brush trolley
  const b = SALON.brush;
  px(ctx, b.x, b.y + 4, 16, 2, "#8a6e4e");
  px(ctx, b.x + 1, b.y + 6, 1, 10, "#5e4430");
  px(ctx, b.x + 14, b.y + 6, 1, 10, "#5e4430");
  px(ctx, b.x, b.y + 12, 16, 2, "#8a6e4e");
  px(ctx, b.x + 2, b.y + 1, 5, 3, "#8a5a3a");
  px(ctx, b.x + 2, b.y + 1, 5, 1, "#ece4d8");
  px(ctx, b.x + 9, b.y, 2, 4, "#7aa0a8");
  px(ctx, b.x + 12, b.y + 1, 2, 3, "#c98a7e");
  px(ctx, b.x + 4, b.y + 9, 8, 3, "#c98a7e");
  // the colour cabinet with bottles of fur dye
  const k = SALON.dye;
  px(ctx, k.x, k.y, 22, 24, "#5e4430");
  px(ctx, k.x + 1, k.y + 1, 20, 22, "#3e2a1a");
  for (const sy of [10, 21]) px(ctx, k.x + 1, k.y + sy, 20, 2, "#8a6e4e");
  const ids = Object.keys(DYE_COLORS);
  ids.forEach((id, i) => {
    const bx = k.x + 2 + (i % 4) * 5;
    const by = k.y + (i < 4 ? 3 : 14);
    px(ctx, bx + 1, by, 2, 1, "#d8cfc4");
    px(ctx, bx, by + 1, 4, 6, DYE_COLORS[id].hex);
    px(ctx, bx, by + 1, 1, 2, "#f4ead8");
  });
  px(ctx, k.x + 4, k.y - 4, 14, 4, "#d8cfc4");
  for (let i = 0; i < 4; i++) px(ctx, k.x + 5 + i * 3, k.y - 3, 2, 2, DYE_COLORS[ids[i * 2]].hex);
  // the big mirror
  const m = SALON.mirror;
  px(ctx, m.x + 2, m.y, 28, 40, "#c98a3a");
  px(ctx, m.x + 4, m.y + 2, 24, 36, "#8aa0a8");
  px(ctx, m.x + 6, m.y + 4, 2, 10, "#b8ccd0");
  px(ctx, m.x + 9, m.y + 4, 1, 6, "#b8ccd0");
  drawPal(ctx, state.pet.skin, m.x + 6, m.y + 18, "happy", true, state.pet.outfit, activeDye());
  px(ctx, m.x + 4, m.y + 36, 24, 2, "#8aa0a8");
}

function drawLibrary(ctx) {
  wallAndFloor(ctx, "#4a3a2e", "#3e2a1a", "#5a3a24", "#4a2e1c");
  // rug
  px(ctx, 24, 58, 60, 10, "#6e3a30");
  px(ctx, 26, 60, 56, 6, "#8a4a3a");
  // shelves full of books
  const s = LIBRARY.shelves;
  px(ctx, s.x + 2, s.y, s.w - 2, s.h, "#3e2a1a");
  const spines = ["#8a4a3a", "#4e5a40", "#5a4a6e", "#c98a3a", "#6e5438", "#4a6070", "#a8443a", "#7a8a5e"];
  for (let row = 0; row < 4; row++) {
    const y = s.y + 2 + row * 11;
    px(ctx, s.x + 2, y + 9, s.w - 2, 2, "#5e4430");
    let x = s.x + 4;
    let i = row * 3;
    while (x < s.x + s.w - 4) {
      const w = 2 + (i * 7) % 3;
      const h = 6 + (i * 5) % 3;
      if ((i * 11) % 13 !== 0) px(ctx, x, y + 9 - h, w, h, spines[i % spines.length]);
      x += w + 1;
      i++;
    }
  }
  // the window shows the real sky: day or night and today's weather
  px(ctx, 98, 6, 22, 22, "#5e4430");
  drawWindowSky(ctx, 100, 8, 18, 18);
  px(ctx, 109, 8, 1, 18, "#5e4430");
  px(ctx, 100, 17, 18, 1, "#5e4430");
  // reading lamp
  px(ctx, 92, 20, 1, 12, "#3e2a1a");
  px(ctx, 89, 18, 7, 3, "#4e5a40");
  // the owl librarian on a stack of books
  const o = LIBRARY.owl;
  px(ctx, o.x, o.y + 18, 14, 4, "#8a4a3a");
  px(ctx, o.x + 1, o.y + 22, 12, 3, "#4a6070");
  px(ctx, o.x + 2, o.y + 25, 10, 3, "#c98a3a");
  const blink = Math.floor(performance.now() / 300) % 14 === 0;
  px(ctx, o.x + 2, o.y + 4, 10, 14, "#8a6e4e");
  px(ctx, o.x + 2, o.y + 2, 2, 2, "#8a6e4e");
  px(ctx, o.x + 10, o.y + 2, 2, 2, "#8a6e4e");
  px(ctx, o.x + 4, o.y + 10, 6, 7, "#c8a878");
  px(ctx, o.x + 3, o.y + 5, 3, 3, blink ? "#8a6e4e" : "#e8c860");
  px(ctx, o.x + 8, o.y + 5, 3, 3, blink ? "#8a6e4e" : "#e8c860");
  if (!blink) {
    px(ctx, o.x + 4, o.y + 6, 1, 1, "#1e1a18");
    px(ctx, o.x + 9, o.y + 6, 1, 1, "#1e1a18");
  }
  px(ctx, o.x + 6, o.y + 8, 2, 2, "#c98a3a");
  px(ctx, o.x + 3, o.y + 4, 8, 1, "#3e3a36");
  // the cart of books to put back, starts Quiet Shelves
  const k = LIBRARY.cart;
  px(ctx, k.x, k.y + 6, 20, 3, "#8a6e4e");
  px(ctx, k.x + 2, k.y + 9, 2, 5, "#5e4430");
  px(ctx, k.x + 16, k.y + 9, 2, 5, "#5e4430");
  px(ctx, k.x + 1, k.y + 14, 4, 2, "#3e2a1a");
  px(ctx, k.x + 15, k.y + 14, 4, 2, "#3e2a1a");
  for (const [bx, col] of [[3, "#a8443a"], [7, "#6e8a4a"], [11, "#4a6070"], [15, "#e8c860"]]) px(ctx, k.x + bx, k.y, 3, 6, col);
  // the beanbag
  const n = LIBRARY.nook;
  px(ctx, n.x + 2, n.y + 8, 28, 12, "#7a8a5e");
  px(ctx, n.x + 6, n.y + 4, 20, 6, "#7a8a5e");
  px(ctx, n.x + 4, n.y + 8, 24, 2, "#8a9a72");
  px(ctx, n.x + 10, n.y + 12, 12, 1, "#5e6e46");
}

function drawPond(ctx) {
  // sky and far trees
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 10, "#6e7a80");
  px(ctx, 60, 8, 16, 3, "#a8aea8");
  for (let x = 0; x < 128; x += 14) {
    px(ctx, x, 24 + (x % 4), 12, 14, "#4e5a30");
    px(ctx, x + 3, 20 + (x % 4), 6, 4, "#56603f");
  }
  // grass, sand, water
  px(ctx, 0, 36, 128, 36, "#5a6a38");
  px(ctx, 0, 60, 48, 12, "#a8987a");
  px(ctx, 40, 50, 20, 22, "#a8987a");
  const w = POND.water;
  px(ctx, w.x + 8, w.y - 2, w.w - 8, w.h + 2, "#4e6a7a");
  px(ctx, w.x + 4, w.y + 2, w.w, w.h - 2, "#4e6a7a");
  const t = performance.now() / 1000;
  for (let i = 0; i < 6; i++) {
    const rx = w.x + 14 + ((i * 23 + Math.floor(t * 4)) % (w.w - 20));
    px(ctx, rx, w.y + 4 + (i * 5) % 18, 5, 1, "#6e8a9a");
  }
  // lily pads
  for (const [lx, ly] of [[94, 56], [114, 66], [104, 52]]) {
    px(ctx, lx - 2, ly + 2, 8, 3, "#4e6a3a");
    px(ctx, lx + 3, ly + 2, 1, 2, "#4e6a7a");
  }
  px(ctx, 104, 51, 3, 2, "#c98a7e");
  // the dock
  const d = POND.dock;
  px(ctx, d.x, d.y + 6, d.w, 4, "#8a6e4e");
  for (let x = d.x; x < d.x + d.w; x += 5) px(ctx, x, d.y + 6, 1, 4, "#6e5438");
  px(ctx, d.x + 4, d.y + 10, 2, 8, "#5e4430");
  px(ctx, d.x + 24, d.y + 10, 2, 8, "#5e4430");
  // a fishing rod leaning on a post
  px(ctx, d.x + d.w - 4, d.y - 2, 2, 8, "#5e4430");
  for (let i = 0; i < 10; i++) px(ctx, d.x + d.w - 6 + i, d.y - 2 - i, 1, 1, "#8a6e4e");
  // the willow tree
  px(ctx, 2, 6, 4, 34, "#4a3220");
  px(ctx, 0, 0, 34, 12, "#56603f");
  for (let x = 0; x < 34; x += 3) px(ctx, x, 10, 2, 14 + (x * 7) % 12, "#6e7e44");
  // picnic blanket with a basket
  const b = POND.blanket;
  px(ctx, b.x, b.y + 4, b.w, 8, "#a8443a");
  for (let x = b.x; x < b.x + b.w; x += 4) px(ctx, x, b.y + 4, 2, 8, "#d8cfc4");
  px(ctx, b.x + 24, b.y, 8, 6, "#a8703a");
  px(ctx, b.x + 25, b.y - 2, 6, 1, "#8a5a3a");
  // pebbles to look through
  for (const [sx, sy, col] of [[6, 66, "#8e8478"], [14, 68, "#a8a094"], [22, 65, "#c8c0b4"], [30, 68, "#8e8478"], [10, 63, "#c8d0d0"]]) {
    px(ctx, sx, sy, 3, 2, col);
  }
}

function drawBoutique(ctx) {
  wallAndFloor(ctx, "#5e4652", "#c9a85a", "#4a3220", "#3e2a1a");
  for (let x = 6; x < 128; x += 16) px(ctx, x, 0, 1, 44, "#6e5462");
  // the clothes rack
  const r = BOUTIQUE.rack;
  px(ctx, r.x + 2, r.y, 36, 2, "#c9a85a");
  px(ctx, r.x + 2, r.y, 2, 38, "#c9a85a");
  px(ctx, r.x + 36, r.y, 2, 38, "#c9a85a");
  const colors = ["#a8443a", "#6e8aa0", "#c98a7e", "#7aa060", "#e8c860", "#5a3a52"];
  for (let i = 0; i < 6; i++) {
    const x = r.x + 6 + i * 5;
    px(ctx, x + 1, r.y + 2, 1, 2, "#8e8478");
    px(ctx, x - 1, r.y + 4, 5, 2, colors[i]);
    px(ctx, x, r.y + 6, 4, 10 + (i % 3) * 3, colors[i]);
  }
  // mannequin wearing this week's pick
  const m = BOUTIQUE.mannequin;
  px(ctx, m.x + 7, m.y + 22, 2, 10, "#3e2a1a");
  px(ctx, m.x + 3, m.y + 31, 10, 2, "#3e2a1a");
  drawPal(ctx, "dog", m.x - 2, m.y + 4, "blink", false, { [ITEMS[mannequinItem()].slot]: mannequinItem() });
  // Madame Moth behind the counter
  const k = BOUTIQUE.keeper;
  const flap = Math.floor(performance.now() / 250) % 2;
  px(ctx, k.x + 2 - flap, k.y + 2, 6, 10, "#c8b890");
  px(ctx, k.x + 12 + flap, k.y + 2, 6, 10, "#c8b890");
  px(ctx, k.x + 3 - flap, k.y + 4, 3, 3, "#8a6e4e");
  px(ctx, k.x + 14 + flap, k.y + 4, 3, 3, "#8a6e4e");
  px(ctx, k.x + 7, k.y, 6, 14, "#e8e0c8");
  px(ctx, k.x + 8, k.y + 2, 1, 1, "#1e1a18");
  px(ctx, k.x + 11, k.y + 2, 1, 1, "#1e1a18");
  px(ctx, k.x + 7, k.y - 3, 1, 3, "#8a6e4e");
  px(ctx, k.x + 12, k.y - 3, 1, 3, "#8a6e4e");
  px(ctx, k.x - 2, k.y + 14, 24, 18, "#6e4a30");
  px(ctx, k.x - 2, k.y + 14, 24, 2, "#c9a85a");
  // the fitting room with a curtain
  const f = BOUTIQUE.fitting;
  px(ctx, f.x, f.y, f.w, 3, "#c9a85a");
  for (let x = f.x + 2; x < f.x + f.w - 2; x += 4) {
    px(ctx, x, f.y + 3, 4, 44, "#7a3622");
    px(ctx, x, f.y + 3, 1, 44, "#9a4a30");
  }
  px(ctx, f.x + 6, f.y + 20, 3, 3, "#c9a85a");
  // a little rug for twirling
  const s = BOUTIQUE.spot;
  px(ctx, s.x, s.y + 6, s.w, 6, "#8a5a72");
  px(ctx, s.x + 2, s.y + 7, s.w - 4, 4, "#a87a92");
}

function drawVet(ctx) {
  wallAndFloor(ctx, "#a8a094", "#7a8a8a", "#7e8a8a", "#6e7a7a", true);
  px(ctx, 0, 30, 128, 14, "#8e9a9a");
  // the sign with a cross
  px(ctx, 8, 6, 18, 14, "#ece4d8");
  px(ctx, 15, 8, 4, 10, "#a8443a");
  px(ctx, 11, 11, 12, 4, "#a8443a");
  // the exam table
  const t = VET.table;
  px(ctx, t.x, t.y + 6, t.w, 4, "#8ab0b8");
  px(ctx, t.x, t.y + 6, t.w, 1, "#ece4d8");
  px(ctx, t.x + 3, t.y + 10, 3, 10, "#6e6458");
  px(ctx, t.x + t.w - 6, t.y + 10, 3, 10, "#6e6458");
  // medicine cabinet
  const c = VET.cabinet;
  px(ctx, c.x, c.y, c.w, c.h, "#ece4d8");
  px(ctx, c.x + 1, c.y + 1, c.w - 2, c.h - 2, "#d8cfc4");
  px(ctx, c.x + 10, c.y + 1, 1, c.h - 2, "#b8ae9e");
  for (let row = 0; row < 3; row++) {
    px(ctx, c.x + 1, c.y + 9 + row * 8, c.w - 2, 1, "#b8ae9e");
    for (let i = 0; i < 4; i++) {
      const col = ["#a8443a", "#7aa060", "#6e8aa0", "#c98a3a"][(row + i) % 4];
      px(ctx, c.x + 3 + i * 5, c.y + 4 + row * 8, 3, 5, col);
    }
  }
  // a stethoscope on a hook, starts Gentle Checkup
  const st = VET.stetho;
  px(ctx, st.x + 4, st.y, 2, 2, "#6e6458");
  px(ctx, st.x + 2, st.y + 2, 1, 8, "#3e3a36");
  px(ctx, st.x + 7, st.y + 2, 1, 8, "#3e3a36");
  px(ctx, st.x + 2, st.y + 2, 6, 1, "#3e3a36");
  px(ctx, st.x + 3, st.y + 10, 4, 1, "#3e3a36");
  px(ctx, st.x + 5, st.y + 11, 1, 3, "#3e3a36");
  px(ctx, st.x + 4, st.y + 14, 3, 2, "#a8b0b8");
  // the tortoise doctor
  const d = VET.doctor;
  const bob = Math.floor(performance.now() / 900) % 2;
  px(ctx, d.x + 2, d.y + 6 + bob, 12, 10, "#5e6a40");
  px(ctx, d.x + 4, d.y + 8 + bob, 3, 3, "#4e5a30");
  px(ctx, d.x + 9, d.y + 10 + bob, 3, 3, "#4e5a30");
  px(ctx, d.x + 3, d.y + bob, 8, 7, "#8a9a62");
  px(ctx, d.x + 4, d.y + 2 + bob, 2, 2, "#1e1a18");
  px(ctx, d.x + 8, d.y + 2 + bob, 2, 2, "#1e1a18");
  px(ctx, d.x + 3, d.y + 2 + bob, 4, 1, "#c8c0b4");
  px(ctx, d.x + 7, d.y + 2 + bob, 4, 1, "#c8c0b4");
  px(ctx, d.x + 1, d.y + 16, 14, 6, "#ece4d8");
  // the desk with the lollipop jar
  px(ctx, 104, 34, 24, 16, "#6e5438");
  px(ctx, 104, 34, 24, 2, "#8a6e4e");
  const j = VET.jar;
  px(ctx, j.x + 1, j.y + 3, 10, 9, "rgba(200,208,208,0.7)");
  px(ctx, j.x + 2, j.y + 1, 8, 2, "#a8b0b8");
  for (const [lx, col] of [[3, "#c0504a"], [6, "#e8c860"], [9, "#7aa060"]]) {
    px(ctx, j.x + lx, j.y - 2, 1, 6, "#ece4d8");
    px(ctx, j.x + lx - 1, j.y - 4, 3, 3, col);
  }
  // the scale
  const s = VET.scale;
  px(ctx, s.x + 2, s.y + 8, 22, 4, "#8e8478");
  px(ctx, s.x + 2, s.y + 8, 22, 1, "#c8c0b4");
  px(ctx, s.x + 9, s.y + 3, 8, 6, "#6e6458");
  px(ctx, s.x + 10, s.y + 4, 6, 4, "#2e3a2e");
}

// this week's pick on the mannequin, a different boutique item every week
function mannequinItem() {
  const ids = Object.keys(ITEMS).filter(id => ITEMS[id].boutique);
  return ids[Math.floor(Date.now() / 604800000) % ids.length];
}

function fillBoutique() {
  const box = $("boutique-list");
  box.innerHTML = "";
  const ids = Object.keys(ITEMS).filter(id => ITEMS[id].boutique);
  for (const id of itemOrder(ids)) box.append(itemCard(id, state.pet.skin, fillBoutique));
}

Object.assign(PLACE_DRAW, {
  cafe: [drawCafe, drawTownFront],
  salon: [drawSalon, drawTownFront],
  library: [drawLibrary, drawTownFront],
  pond: [drawPond, drawTownFront],
  boutique: [drawBoutique, drawTownFront],
  vet: [drawVet, drawTownFront],
});

// ---------- the map pictures of the new places ----------

function drawTownMap(ctx) {
  const roof = (x, y, w, color) => {
    for (let i = 0; i < 5; i++) px(ctx, x + i, y + 4 - i, w - i * 2, 1, color);
  };
  // café: cream building with a striped awning and a cup
  let s = MAP_SPOTS.cafe;
  px(ctx, s.x + 2, s.y + 6, 20, 12, "#d8cfc4");
  for (let x = 0; x < 20; x += 4) px(ctx, s.x + 2 + x, s.y + 4, 2, 3, "#a8443a");
  for (let x = 2; x < 20; x += 4) px(ctx, s.x + 2 + x, s.y + 4, 2, 3, "#ece4d8");
  px(ctx, s.x + 9, s.y + 11, 6, 7, "#5e4430");
  px(ctx, s.x + 4, s.y + 9, 4, 4, "#e8c860");
  px(ctx, s.x + 16, s.y + 9, 4, 3, "#8a5a3a");
  px(ctx, s.x + 17, s.y + 8, 2, 1, "#ece4d8");
  // library: dark brick with a book
  s = MAP_SPOTS.library;
  px(ctx, s.x + 2, s.y + 6, 24, 12, "#6e4a30");
  roof(s.x, s.y + 1, 28, "#4a3220");
  for (let x = 4; x < 24; x += 5) px(ctx, s.x + x, s.y + 8, 2, 8, "#8a6e4e");
  px(ctx, s.x + 11, s.y + 9, 6, 5, "#ece4d8");
  px(ctx, s.x + 14, s.y + 9, 1, 5, "#8a4a3a");
  // salon: pink with scissors
  s = MAP_SPOTS.salon;
  px(ctx, s.x + 2, s.y + 6, 20, 12, "#c98a7e");
  roof(s.x, s.y + 1, 24, "#8a4a4a");
  px(ctx, s.x + 8, s.y + 12, 5, 6, "#5e4430");
  px(ctx, s.x + 15, s.y + 8, 2, 2, "#3e3a36");
  px(ctx, s.x + 15, s.y + 11, 2, 2, "#3e3a36");
  px(ctx, s.x + 17, s.y + 9, 3, 1, "#3e3a36");
  px(ctx, s.x + 17, s.y + 11, 3, 1, "#3e3a36");
  // boutique: plum with a dress
  s = MAP_SPOTS.boutique;
  px(ctx, s.x + 2, s.y + 6, 20, 12, "#6e4a64");
  roof(s.x, s.y + 1, 24, "#c9a85a");
  px(ctx, s.x + 14, s.y + 8, 3, 2, "#e8c860");
  px(ctx, s.x + 13, s.y + 10, 5, 6, "#e8c860");
  px(ctx, s.x + 5, s.y + 12, 5, 6, "#3e2a1a");
  // vet: white with a red cross
  s = MAP_SPOTS.vet;
  px(ctx, s.x + 2, s.y + 6, 20, 12, "#ece4d8");
  roof(s.x, s.y + 1, 24, "#6e7a7a");
  px(ctx, s.x + 14, s.y + 8, 2, 6, "#a8443a");
  px(ctx, s.x + 12, s.y + 10, 6, 2, "#a8443a");
  px(ctx, s.x + 5, s.y + 12, 5, 6, "#5e4430");
  // pond: water with a dock and a willow
  s = MAP_SPOTS.pond;
  px(ctx, s.x + 4, s.y + 6, 20, 12, "#4e6a7a");
  px(ctx, s.x + 2, s.y + 8, 24, 8, "#4e6a7a");
  px(ctx, s.x + 8, s.y + 9, 6, 1, "#6e8a9a");
  px(ctx, s.x + 2, s.y + 4, 8, 2, "#8a6e4e");
  px(ctx, s.x + 20, s.y + 1, 2, 8, "#4a3220");
  px(ctx, s.x + 17, s.y, 8, 4, "#6e7e44");
  px(ctx, s.x + 14, s.y + 13, 3, 2, "#6e8a44");
}

// clothes you can only buy at the boutique. Same rows in sql/020_town.sql
Object.assign(ITEMS, {
  boater: {
    name: "Straw boater", boutique: true,
    slot: "hat", price: 120,
    x: 3, y: -2,
    colors: { b: "#d8c090", B: "#b8a070", r: "#a8443a" },
    rows: [
      "...bbbbbbbb...",
      "...rrrrrrrr...",
      "BbbbbbbbbbbbbB",
    ],
  },
  mothtiara: {
    name: "Moth tiara", boutique: true,
    slot: "hat", price: 220,
    x: 5, y: -1,
    colors: { g: "#c9a85a", p: "#ece4d8" },
    rows: [
      "....p....",
      ".g..g..g.",
      "ggggggggg",
    ],
  },
  heartglasses: {
    name: "Heart glasses", boutique: true,
    slot: "eyes", price: 130,
    x: 4, y: 4,
    colors: { h: "#c0504a", g: "#3e2a1a" },
    rows: [
      "hh.hhgghh.hh",
      "hhhhh..hhhhh",
      ".hhh....hhh.",
      "..h......h..",
    ],
  },
  lacecollar: {
    name: "Lace collar", boutique: true,
    slot: "neck", price: 140,
    x: 3, y: 10,
    colors: { w: "#ece4d8", W: "#c8c0b4" },
    rows: [
      "wwwwwwwwwwwwww",
      ".wWwWw..wWwWw.",
      "..w.w....w.w..",
    ],
  },
  tartanscarf: {
    name: "Tartan scarf", boutique: true,
    slot: "neck", price: 110,
    x: 3, y: 10,
    colors: { r: "#7a3622", g: "#4e5a40", y: "#c9a85a" },
    rows: [
      "rrgrrgrrgrrgrr",
      "yyyyyyyyyyyyyy",
      "rrgrrgrrgrrgrr",
      "..........rgr.",
      "..........rgr.",
    ],
  },
  cardigan: {
    name: "Cozy cardigan", boutique: true,
    slot: "top", price: 160,
    x: 0, y: 9, onBody: "bl",
    colors: { c: "#a8703a", C: "#8a5a2a", b: "#ece4d8" },
    rows: [
      "ccccccccc..ccccccccc",
      "CCCCCCCCCbCCCCCCCCCC",
      "cccccccccccccccccccc",
      "CCCCCCCCCbCCCCCCCCCC",
      "cccccccccccccccccccc",
    ],
  },
  polkadress: {
    name: "Polka dress", boutique: true,
    slot: "top", price: 200,
    x: 0, y: 9, onBody: "bl",
    colors: { d: "#5a3a52", w: "#ece4d8" },
    rows: [
      "dddwddddwddddwdddddd",
      "dwddddwddddwddddwddd",
      "ddddwddddwddddwddddw",
      "dwddddwddddwddddwddd",
      "dddwddddwddddwdddddd",
    ],
  },
});

// ---------- music ----------

TUNES.cafe = {
  beat: 0.36, lead: "sine", volume: 0.08, bass: [43, 48, 45, 41],
  notes: [
    [67, 1], [71, 1], [74, 2], [72, 1], [71, 1], [69, 2],
    [67, 1], [69, 1], [71, 1], [67, 1], [64, 2], [0, 2],
    [65, 1], [69, 1], [72, 2], [71, 1], [69, 1], [67, 2],
    [69, 1], [71, 1], [67, 3], [0, 3],
  ],
};

TUNES.salon = {
  beat: 0.22, lead: "triangle", volume: 0.09, bass: [50, 57, 55, 57],
  notes: [
    [74, 1], [78, 1], [81, 1], [78, 1], [76, 1], [74, 1], [76, 2],
    [74, 1], [71, 1], [69, 2], [71, 1], [74, 1], [0, 2],
    [76, 1], [78, 1], [79, 1], [81, 1], [83, 2], [81, 2],
    [79, 1], [78, 1], [76, 1], [74, 3], [0, 2],
  ],
};

TUNES.library = {
  beat: 0.5, lead: "sine", volume: 0.06, bass: [40, 45, 43, 38],
  notes: [
    [64, 2], [67, 2], [71, 3], [0, 1], [69, 2], [67, 2], [64, 4],
    [62, 2], [64, 2], [67, 3], [0, 1], [66, 2], [64, 2], [62, 4],
  ],
};

TUNES.pond = {
  beat: 0.3, lead: "triangle", volume: 0.09, bass: [46, 53, 51, 53],
  notes: [
    [70, 1], [74, 1], [77, 2], [75, 1], [74, 1], [72, 2],
    [70, 2], [72, 1], [74, 1], [70, 2], [0, 2],
    [67, 1], [70, 1], [74, 2], [72, 1], [70, 1], [69, 2],
    [70, 3], [0, 3],
  ],
};

TUNES.boutique = {
  beat: 0.28, lead: "square", volume: 0.03, bass: [45, 50, 52, 45],
  notes: [
    [69, 1], [72, 1], [76, 1], [81, 1], [79, 2], [76, 1], [72, 1],
    [74, 2], [71, 1], [67, 1], [69, 3], [0, 1],
    [76, 1], [77, 1], [76, 1], [74, 1], [72, 2], [71, 2],
    [69, 1], [71, 1], [72, 1], [69, 3], [0, 2],
  ],
};

TUNES.vet = {
  beat: 0.34, lead: "sine", volume: 0.07, bass: [48, 52, 55, 52],
  notes: [
    [72, 1], [74, 1], [76, 2], [79, 2], [76, 2],
    [74, 1], [72, 1], [74, 2], [0, 2],
    [72, 1], [76, 1], [79, 2], [81, 1], [79, 1], [76, 2],
    [74, 1], [76, 1], [72, 3], [0, 3],
  ],
};
