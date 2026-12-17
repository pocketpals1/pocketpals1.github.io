// Decorating: every room can get its own wallpaper, floor and furniture.
// Furniture is bought with Sparkles and placed on the spots of a room.
// Must match the items table and set_decor in sql/001_schema.sql

const WALLS = {
  default: { name: "Room's own" },
  stripes: { name: "Old stripes", a: "#7a5c48", b: "#6c4f3e" },
  dots:    { name: "Moss dots",   a: "#5f6448", b: "#4e5339" },
  stars:   { name: "Night stars", a: "#2e2a3a", b: "#c9a85a" },
  sage:    { name: "Sage paint",  a: "#5e6a52", b: "#4a5440" },
  planks:  { name: "Wood planks", a: "#6e4a30", b: "#5a3a24" },
  roses:   { name: "Faded roses", a: "#7e5a5a", b: "#a8706a" },
};

const FLOORS = {
  default: { name: "Room's own" },
  wood:    { name: "Dark wood",     a: "#6b4a30", b: "#573a24" },
  checker: { name: "Checker tiles", a: "#5a4a3a", b: "#4a3c2e" },
  carpet:  { name: "Plum carpet",   a: "#5a4a5e", b: "#4e3e52" },
  stone:   { name: "Stone",         a: "#6a6458", b: "#5a5448" },
};

const CURTAINS = {
  none:  { name: "No curtains" },
  cream: { name: "Cream",      a: "#d8cfc4", b: "#b8ae9e" },
  rust:  { name: "Rust",       a: "#9a4a30", b: "#7a3622" },
  sage:  { name: "Sage",       a: "#7a8a5e", b: "#5e6e46" },
  plum:  { name: "Plum",       a: "#6e4a64", b: "#563a4e" },
  stars: { name: "Night sky",  a: "#2e2a3a", b: "#c9a85a" },
};

// rooms with a window get curtains
const WINDOWS = {
  living:  { x: 12, y: 10, w: 24, h: 20 },
  bedroom: { x: 40, y: 8, w: 22, h: 18 },
  kitchen: { x: 100, y: 6, w: 20, h: 14 },
};

const FLOOR_Y = 50;

// returns false when the room should paint its own wall
function paintWall(ctx, id) {
  const w = WALLS[id];
  if (!w || id === "default") return false;
  px(ctx, 0, 0, 128, FLOOR_Y, w.a);
  if (w.paint) {
    w.paint(ctx, w);
  } else if (id === "stripes") {
    for (let x = 0; x < 128; x += 8) px(ctx, x, 0, 4, FLOOR_Y, w.b);
  } else if (id === "dots") {
    for (let y = 3; y < FLOOR_Y - 4; y += 8)
      for (let x = (y % 16 === 3 ? 3 : 7); x < 128; x += 8) px(ctx, x, y, 2, 2, w.b);
  } else if (id === "stars") {
    const stars = [[10, 6], [30, 14], [50, 5], [76, 10], [100, 4], [118, 16], [20, 30], [64, 26], [110, 34], [40, 40]];
    for (const [sx, sy] of stars) {
      px(ctx, sx, sy, 1, 1, w.b);
      px(ctx, sx - 1, sy + 1, 3, 1, w.b);
      px(ctx, sx, sy + 2, 1, 1, w.b);
    }
  } else if (id === "sage") {
    px(ctx, 0, 34, 128, 16, w.b);
    px(ctx, 0, 34, 128, 1, "#3a4230");
  } else if (id === "planks") {
    for (let x = 0; x < 128; x += 7) px(ctx, x, 0, 1, FLOOR_Y, w.b);
  } else if (id === "roses") {
    for (let y = 4; y < FLOOR_Y - 4; y += 10)
      for (let x = (y % 20 === 4 ? 4 : 9); x < 128; x += 10) {
        px(ctx, x, y, 2, 2, w.b);
        px(ctx, x + 1, y + 2, 1, 2, "#5e6a4a");
      }
  }
  return true;
}

function paintFloor(ctx, id) {
  const f = FLOORS[id];
  if (!f || id === "default") return false;
  px(ctx, 0, FLOOR_Y, 128, 72 - FLOOR_Y, f.a);
  if (f.paint) {
    f.paint(ctx, f);
  } else if (id === "wood") {
    for (let y = FLOOR_Y + 6; y < 72; y += 6) px(ctx, 0, y, 128, 1, f.b);
  } else if (id === "checker") {
    for (let y = FLOOR_Y; y < 72; y += 6)
      for (let x = ((y - FLOOR_Y) / 6) % 2 ? 0 : 6; x < 128; x += 12) px(ctx, x, y, 6, 6, f.b);
  } else if (id === "carpet") {
    for (let y = FLOOR_Y + 3; y < 72; y += 5)
      for (let x = (y % 2) * 3; x < 128; x += 6) px(ctx, x, y, 1, 1, f.b);
  } else if (id === "stone") {
    for (let y = FLOOR_Y + 7; y < 72; y += 7) px(ctx, 0, y, 128, 1, f.b);
    for (let x = 0; x < 128; x += 14) px(ctx, x, FLOOR_Y, 1, 22, f.b);
  }
  px(ctx, 0, FLOOR_Y, 128, 1, "#2e1e14");
  return true;
}

// furniture, drawn standing on its spot. "wall: 30" hangs it 30 pixels higher
const FURNITURE = {
  plant: {
    name: "Pot plant", price: 0,
    colors: { g: "#5e7040", o: "#6e3a24", p: "#8a4a30" },
    rows: [
      "..g.g.....",
      ".ggggg.g..",
      "gg.ggggg..",
      ".gggg.ggg.",
      "..g.gg.g..",
      "....g.....",
      ".oooooooo.",
      ".pppppppp.",
      "..pppppp..",
      "..pppppp..",
      "...pppp...",
    ],
  },
  rug_rust: { name: "Rust rug", price: 0, rug: { a: "#7e3a2c", b: "#a0604a" } },
  rug_teal: { name: "Teal rug", price: 30, rug: { a: "#3e5654", b: "#5e7a72" } },
  armchair: {
    name: "Armchair", price: 60,
    colors: { o: "#2e1e14", c: "#7e4a5a", a: "#6e3e4c", s: "#9a6070" },
    rows: [
      ".oooooooooooooo.",
      "occcccccccccccco",
      "occcccccccccccco",
      "occcccccccccccco",
      "oaaoccccccccoaao",
      "oaaossssssssoaao",
      "oaaaaaaaaaaaaaao",
      "oaaaaaaaaaaaaaao",
      "oooooooooooooooo",
      ".o............o.",
    ],
  },
  bookshelf: {
    name: "Bookshelf", price: 70,
    colors: { o: "#4a3220", r: "#8a3a30", g: "#5e7040", b: "#4a6070", y: "#c9a85a" },
    rows: [
      "oooooooooooo",
      "orgbyrbgyrbo",
      "orgbyrbgyrbo",
      "oooooooooooo",
      "oybrrgbbyrgo",
      "oybrrgbbyrgo",
      "oooooooooooo",
      "ogrybbrgybro",
      "ogrybbrgybro",
      "oooooooooooo",
      "obgyrrbgyb.o",
      "obgyrrbgyb.o",
      "oooooooooooo",
    ],
  },
  floorlamp: {
    name: "Floor lamp", price: 40,
    colors: { s: "#c9a85a", o: "#2e1e14" },
    rows: [
      ".ssss.",
      "ssssss",
      "ssssss",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      "..oo..",
      ".oooo.",
    ],
  },
  toybox: {
    name: "Toy box", price: 35,
    colors: { o: "#2e1e14", w: "#a8644a", b: "#8a5a3a", y: "#c9a85a", r: "#a8443a" },
    rows: [
      "...rr.......",
      "..rrrr......",
      "oooooooooooo",
      "owwwwwwwwwwo",
      "oooooooooooo",
      "obbbbbbbbbbo",
      "obbybbbbrbbo",
      "obbbbbbbbbbo",
      "oooooooooooo",
    ],
  },
  radio: {
    name: "Old radio", price: 45,
    colors: { o: "#2e1e14", g: "#3a332c", c: "#a8644a", a: "#6e6a5a" },
    rows: [
      "......a...",
      ".....a....",
      "oooooooooo",
      "ogggocccco",
      "og.gocccco",
      "ogggocccco",
      "oooooooooo",
      ".o......o.",
    ],
  },
  // keeps your Pal cool on hot summer days, see js/warmth.js
  deskfan: {
    name: "Desk fan", price: 40,
    colors: { o: "#2e1e14", g: "#6e8a8e", b: "#a8bcc0", s: "#4a5a5e" },
    rows: [
      "..oooooo..",
      ".obbgbbbo.",
      "obbbgbbbbo",
      "ogggsgggo.",
      "obbbgbbbbo",
      ".obbbgbbo.",
      "..oooooo..",
      "....ss....",
      "....ss....",
      "..ssssss..",
    ],
  },
  painting: {
    name: "Hill painting", price: 50, wall: 26,
    colors: { o: "#6e4a2a", s: "#8e9c9a", h: "#5e6a4a", y: "#d8b060" },
    rows: [
      "oooooooooooooo",
      "ossssssssyysso",
      "ossssssssyysso",
      "ossshhhhssssso",
      "oshhhhhhhhhsso",
      "ohhhhhhhhhhhho",
      "ohhhhhhhhhhhho",
      "oooooooooooooo",
    ],
  },
  bench: {
    name: "Wooden bench", price: 50,
    colors: { o: "#3e2818", w: "#8a6e4e" },
    rows: [
      "oooooooooooooooooo",
      "owwwwwwwwwwwwwwwwo",
      "oooooooooooooooooo",
      "owwwwwwwwwwwwwwwwo",
      "oooooooooooooooooo",
      ".o..............o.",
      ".o..............o.",
    ],
  },
  flowerbed: {
    name: "Flower bed", price: 30,
    colors: { f: "#c98a7e", y: "#e8c860", r: "#a8443a", g: "#5e7040", d: "#4a3220" },
    rows: [
      ".f..y..f..r..y..",
      "fgf.gyg.fgf.rgr.",
      ".g...g...g...g..",
      "dddddddddddddddd",
      "dddddddddddddddd",
    ],
  },
};

for (const id of Object.keys(FURNITURE)) {
  ITEMS[id] = { ...FURNITURE[id], slot: "furniture" };
}

// couches: tap one and your Pal sits on it. Fancy ones unlock at higher levels
const COUCH_ROWS = [
  "..oooooooooooooooooooooooooo..",
  ".obbbbbbbbbbbbbbbbbbbbbbbbbbo.",
  ".obbbbbbbbbbbbbbbbbbbbbbbbbbo.",
  ".obbbbbbbbbbbbbbbbbbbbbbbbbbo.",
  "ooaaoccccccccccccccccccccoaaoo",
  "oaaaoccccccccccccccccccccoaaao",
  "oaaaossssssssssssssssssssoaaao",
  "oaaaaaaaaaaaaaaaaaaaaaaaaaaaao",
  "oaaaaaaaaaaaaaaaaaaaaaaaaaaaao",
  "oooooooooooooooooooooooooooooo",
  ".oo........................oo.",
];

function couch(name, price, colors, minLevel = 0) {
  return { name, price, minLevel, couch: true, colors: { o: "#2e1e14", ...colors }, rows: COUCH_ROWS };
}

Object.assign(FURNITURE, {
  couch_brown: couch("Old brown couch", 0, { b: "#6e4a30", c: "#8a5a3a", a: "#5a3a24", s: "#a0704a" }),
  couch_plum:  couch("Plum couch", 90, { b: "#5a3a52", c: "#7a5a72", a: "#4a2e44", s: "#9a7a92" }),
  couch_sage:  couch("Sage couch", 90, { b: "#4e5a40", c: "#6e7a5a", a: "#3e4a30", s: "#8a9a72" }),
  couch_rust:  couch("Rust couch", 120, { b: "#7a3622", c: "#9a4a30", a: "#5e2a1a", s: "#b8684a" }),
  couch_velvet: couch("Velvet couch", 450, { b: "#3a2a5a", c: "#5a3e7a", a: "#2a1e44", s: "#e8c860" }, 8),
  couch_star:  couch("Starry couch", 800, { b: "#2e2a3a", c: "#3e3a5a", a: "#1e1a2a", s: "#e8c860" }, 15),
});

// treasures: really pricey furniture to save up for
Object.assign(FURNITURE, {
  rug_gold: { name: "Golden rug", price: 800, treasure: true, rug: { a: "#7a5a2a", b: "#c9a85a" } },
  grandclock: {
    name: "Grandfather clock", price: 1500, minLevel: 6, treasure: true,
    colors: { o: "#3e2818", w: "#6e4a2a", f: "#e8dcc0", k: "#2a2024", d: "#2e1e14", y: "#c9a85a" },
    rows: [
      "..oooo..",
      ".owwwwo.",
      "oowwwwoo",
      "offffffo",
      "offkfffo",
      "ofkkkffo",
      "offffffo",
      "oowwwwoo",
      "owddddwo",
      "owdydddo",
      "owdydddo",
      "owdydddo",
      "owyyyddo",
      "owyyyddo",
      "owddddwo",
      "oowwwwoo",
      "owwwwwwo",
      "owwwwwwo",
      "oooooooo",
      ".o....o.",
    ],
  },
  fishtank: {
    name: "Fish tank", price: 2500, minLevel: 10, treasure: true,
    colors: { o: "#2e1e14", g: "#4e6a70", G: "#6e8a90", f: "#e8904a", F: "#c9a85a", s: "#a8946a", p: "#5e7040", w: "#6e4a2a" },
    rows: [
      "oooooooooooooooo",
      "ogggggggggGggggo",
      "oggfgggggggggpgo",
      "ogfffgggggGggpgo",
      "oggfggggFgggpggo",
      "oggggggFFFggpggo",
      "ogGgggggFggggpgo",
      "osssssssssssssso",
      "oooooooooooooooo",
      "owwwwwwwwwwwwwwo",
      "ow............wo",
      "oo............oo",
    ],
  },
  piano: {
    name: "Little piano", price: 3000, minLevel: 12, treasure: true,
    colors: { o: "#1e1614", b: "#2a2024", y: "#e8c860", w: "#ece4d8", k: "#1e1614" },
    rows: [
      "..y..............y..",
      "..o..............o..",
      "oooooooooooooooooooo",
      "obbbbbbbbbbbbbbbbbbo",
      "obbbbyyyyyyyyyybbbbo",
      "obbbbbbbbbbbbbbbbbbo",
      "oooooooooooooooooooo",
      "owkwwkwkwwkwkwkwwkwo",
      "owwwwwwwwwwwwwwwwwwo",
      "oooooooooooooooooooo",
      "obbbbbbbbbbbbbbbbbbo",
      "obbbbbbbbbbbbbbbbbbo",
      "oooooooooooooooooooo",
      ".ob..............bo.",
      ".oo..............oo.",
    ],
  },
  chandelier: {
    name: "Candle chandelier", price: 3500, minLevel: 15, treasure: true, wall: 40,
    colors: { y: "#c9a85a", Y: "#8a6e3a", f: "#e8904a", c: "#ece4d8" },
    rows: [
      "......YY......",
      "......YY......",
      "..f...ff...f..",
      "..c...cc...c..",
      "yyyyyyyyyyyyyy",
      ".YyyyyyyyyyyY.",
      "...YyyyyyyY...",
      ".....YYYY.....",
    ],
  },
  couch_royal: { ...couch("Royal couch", 4000, { b: "#6a1e1e", c: "#8a2a2a", a: "#4e1616", s: "#e8c860" }, 18), treasure: true },
});

// couches and treasures are added after the first loop, so they go into ITEMS here
for (const id of Object.keys(FURNITURE)) {
  if (!ITEMS[id]) ITEMS[id] = { ...FURNITURE[id], slot: "furniture" };
}

// where furniture can go in each room. x is the middle, y is where it stands
const ROOM_SPOTS = {
  garden:   [{ x: 12, y: 52 }, { x: 32, y: 52 }, { x: 52, y: 52 }, { x: 72, y: 52 }, { x: 92, y: 52 }, { x: 116, y: 52 }],
  hallway:  [{ x: 62, y: 55 }, { x: 96, y: 55 }],
  living:   [{ x: 12, y: 55 }, { x: 64, y: 64 }, { x: 118, y: 55 }, { x: 40, y: 51 }],
  kitchen:  [{ x: 114, y: 62 }, { x: 122, y: 66 }],
  bathroom: [{ x: 14, y: 55 }, { x: 110, y: 55 }],
  bedroom:  [{ x: 38, y: 55 }, { x: 58, y: 55 }],
};

const DEFAULT_DECOR = {
  living: { wall: "stripes", floor: "default", spots: [null, "rug_rust", "plant", "couch_brown"], curtain: "rust" },
  bedroom: { wall: "default", floor: "default", spots: [], curtain: "plum" },
};

// the garden has no wall or floor to change, only furniture
const INDOOR = ["hallway", "living", "kitchen", "bathroom", "bedroom"];

function decorFor(pet, roomId) {
  const base = DEFAULT_DECOR[roomId] || { wall: "default", floor: "default", spots: [], curtain: "cream" };
  const decor = { ...base, ...((pet.decor || {})[roomId] || {}) };
  // a new spot that an older save doesn't know yet gets its default
  const spots = [...(decor.spots || [])];
  base.spots.forEach((id, i) => { if (spots[i] === undefined) spots[i] = id; });
  return { ...decor, spots };
}

function drawFurniture(ctx, roomId, decor, spots = ROOM_SPOTS[roomId]) {
  spots.forEach((spot, i) => {
    const f = FURNITURE[decor.spots[i]];
    if (!f) return;
    if (f.rug) {
      px(ctx, spot.x - 18, spot.y - 7, 36, 8, f.rug.a);
      px(ctx, spot.x - 20, spot.y - 5, 40, 4, f.rug.a);
      px(ctx, spot.x - 14, spot.y - 5, 28, 4, f.rug.b);
      return;
    }
    const w = f.rows[0].length;
    const top = spot.y - f.rows.length - (f.wall || 0);
    drawGrid(ctx, f.rows, spot.x - Math.floor(w / 2), top, f.colors);
  });
}
