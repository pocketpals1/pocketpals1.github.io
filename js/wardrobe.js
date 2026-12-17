// Everything your Pal can wear. One item per slot: hat, eyes, neck, top.
// Sparkle items are bought once and fit every animal.
// Special items belong to one code animal. You buy them with that animal's own currency,
// which you get from a second code for the same animal.
// Prices must match the items table in sql/001_schema.sql
// onBody: "bl" means only paint on body and belly pixels

const SLOTS = { hat: "Hat", eyes: "Glasses", neck: "Neck", top: "Top" };

// every code animal has its own currency and shop
const SPECIAL_SHOPS = {
  waffledeer:  { currency: "Acorns",       icon: "acorn" },
  redfox:      { currency: "Embers",       icon: "ember" },
  raccoon:     { currency: "Bottle caps",  icon: "bottlecap" },
  snowleopard: { currency: "Snowflakes",   icon: "snowflake" },
  monkey:      { currency: "Banana chips", icon: "banana" },
};

const ITEMS = {
  // ---------- Sparkle items, for every animal ----------
  cap: {
    name: "Cap",
    slot: "hat", price: 40,
    x: 3, y: -2,
    colors: { c: "#4a6070", C: "#2e3e4a" },
    rows: [
      "...cccccc.....",
      "..cccccccc....",
      "..CCCCCCCCCCCC",
    ],
  },
  flower: {
    name: "Flower",
    slot: "hat", price: 25,
    x: 13, y: -1,
    colors: { f: "#c98a7e", y: "#e8c860" },
    rows: [
      ".f.",
      "fyf",
      ".f.",
    ],
  },
  glasses: {
    name: "Round glasses",
    slot: "eyes", price: 35,
    x: 4, y: 4,
    colors: { g: "#2a2018" },
    rows: [
      "gggg....gggg",
      "g..gggggg..g",
      "g..g....g..g",
      "gggg....gggg",
    ],
  },
  shades: {
    name: "Shades",
    slot: "eyes", price: 50,
    x: 4, y: 5,
    colors: { g: "#241a18", w: "#6e6a5a" },
    rows: [
      "gwgggggggwgg",
      "gggg....gggg",
    ],
  },
  bandana: {
    name: "Bandana",
    slot: "neck", price: 30,
    x: 3, y: 10,
    colors: { r: "#8a3a30", R: "#c8a888" },
    rows: [
      "rrrrrrrrrrrrrr",
      "..rrRrrrrRrr..",
      "....rrrRrr....",
      "......rr......",
    ],
  },
  bell: {
    name: "Bell collar",
    slot: "neck", price: 35,
    x: 3, y: 10,
    colors: { k: "#7e3a2c", y: "#e8c860", Y: "#b08a3a" },
    rows: [
      "kkkkkkkkkkkkkk",
      "......yy......",
      ".....yyyy.....",
      "......YY......",
    ],
  },
  sweater: {
    name: "Knit sweater",
    slot: "top", price: 60,
    x: 0, y: 9, onBody: "bl",
    colors: { s: "#6e7a5a", S: "#5a6648" },
    rows: [
      "ssssssssssssssssssss",
      "SSSSSSSSSSSSSSSSSSSS",
      "ssssssssssssssssssss",
      "SSSSSSSSSSSSSSSSSSSS",
      "ssssssssssssssssssss",
    ],
  },
  raincoat: {
    name: "Raincoat",
    slot: "top", price: 70,
    x: 0, y: 9, onBody: "bl",
    colors: { r: "#b8984a", k: "#5a4420" },
    rows: [
      "rrrrrrrrrrrrrrrrrrrr",
      "rrrrrrrrrkrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrrrrr",
      "rrrrrrrrrkrrrrrrrrrr",
      "rrrrrrrrrrrrrrrrrrrr",
    ],
  },
  beret: {
    name: "Beret",
    slot: "hat", price: 40,
    x: 4, y: -2,
    colors: { b: "#3e3440", B: "#2a2230", t: "#5a4e5e" },
    rows: [
      "......t.....",
      "...bbbbbb...",
      ".bbbbbbbbbb.",
      "bbbbbbbbbbbb",
      ".BBBBBBBBBB.",
    ],
  },
  brownglasses: {
    name: "Brown glasses",
    slot: "eyes", price: 35,
    x: 4, y: 4,
    colors: { g: "#7a4e2c", l: "#a8744a" },
    rows: [
      "glllg..glllg",
      "g...ggggg..g",
      "g...g..g...g",
      "ggggg..ggggg",
    ],
  },
  purplescarf: {
    name: "Purple scarf",
    slot: "neck", price: 35,
    x: 2, y: 10,
    colors: { p: "#7a5a8a", P: "#5a4068" },
    rows: [
      "pppppppppppppppp",
      "PPPPPPPPPPPPPPPP",
      "...........pP...",
      "...........Pp...",
      "...........pP...",
    ],
  },
  blacktop: {
    name: "Black top",
    slot: "top", price: 55,
    x: 0, y: 9, onBody: "bl",
    colors: { k: "#2a2426", K: "#3a3236" },
    rows: [
      "kkkkkkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkkkkkk",
      "KkkkkkkkkkkkkkkkkkkK",
      "kkkkkkkkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkkkkkkkk",
    ],
  },

  // ---------- fancy things that unlock at higher levels ----------
  silkbow: {
    name: "Silk bow", minLevel: 6,
    slot: "neck", price: 250,
    x: 6, y: 10,
    colors: { r: "#a8443a", R: "#7e2a22", k: "#5e1e18" },
    rows: [
      "rr....rr",
      "rRr..rRr",
      "rRRkkRRr",
      "rRr..rRr",
      "rr....rr",
    ],
  },
  velvetcape: {
    name: "Velvet cape", minLevel: 8,
    slot: "top", price: 450,
    x: 0, y: 9, onBody: "bl",
    colors: { v: "#5a3e7a", V: "#3a2a5a", y: "#e8c860" },
    rows: [
      "vvvvvvvvvyyvvvvvvvvv",
      "VvvvvvvvvvvvvvvvvvvV",
      "VVvvvvvvvvvvvvvvvvVV",
      "VVVvvvvvvvvvvvvvvVVV",
      "VVVVvvvvvvvvvvvvVVVV",
    ],
  },
  starglasses: {
    name: "Star glasses", minLevel: 10,
    slot: "eyes", price: 500,
    x: 3, y: 3,
    colors: { y: "#e8c860", Y: "#b08a3a" },
    rows: [
      "..y.......y...",
      ".yyy.....yyy..",
      "yyYyyyyyyyYyy.",
      ".yyy.....yyy..",
      ".y.y.....y.y..",
    ],
  },
  crown: {
    name: "Little crown", minLevel: 15,
    slot: "hat", price: 900,
    x: 5, y: -5,
    colors: { y: "#e8c860", Y: "#b08a3a", r: "#a8443a", b: "#4a6070" },
    rows: [
      "y...y...y.",
      "yy.yyy.yy.",
      "yyyyyyyyy.",
      "yrYYbYYry.",
      "YYYYYYYYY.",
    ],
  },

  // ---------- treasures: really pricey, something to save up for ----------
  tophat: {
    name: "Top hat", minLevel: 6, treasure: true,
    slot: "hat", price: 1000,
    x: 4, y: -6,
    colors: { k: "#2a2024", K: "#4a3e42", r: "#8a3a30" },
    rows: [
      "...kkkkkk...",
      "...kKkkkk...",
      "...kKkkkk...",
      "...rrrrrr...",
      "...kkkkkk...",
      "kkkkkkkkkkkk",
    ],
  },
  pearls: {
    name: "Pearl necklace", minLevel: 8, treasure: true,
    slot: "neck", price: 1500,
    x: 3, y: 10,
    colors: { p: "#ece4d8", P: "#b8ae9e", g: "#c9a85a" },
    rows: [
      "p............p",
      ".pP........Pp.",
      "...pPpPpPpP...",
      "......gg......",
    ],
  },
  furcoat: {
    name: "Fur trim coat", minLevel: 10, treasure: true,
    slot: "top", price: 2000,
    x: 0, y: 9, onBody: "bl",
    colors: { w: "#e8dcc8", W: "#c8b8a0", c: "#6e3e3a", C: "#5a2e2c", y: "#e8c860" },
    rows: [
      "wWwwWwwWwwWwwWwwWwwW",
      "cccccccccWwccccccccc",
      "CccccccccwyccccccccC",
      "cccccccccWwccccccccc",
      "wWwwWwwWwwWwwWwwWwwW",
    ],
  },
  gemglasses: {
    name: "Gem glasses", minLevel: 12, treasure: true,
    slot: "eyes", price: 2500,
    x: 4, y: 4,
    colors: { y: "#c9a85a", b: "#5e8ab0", B: "#9ab8d8" },
    rows: [
      "yyyy....yyyy",
      "ybByyyyyybBy",
      "yBby....yBby",
      "yyyy....yyyy",
    ],
  },
  royalrobe: {
    name: "Royal robe", minLevel: 15, treasure: true,
    slot: "top", price: 4000,
    x: 0, y: 9, onBody: "bl",
    colors: { w: "#ece4d8", k: "#2a2024", r: "#8a2a2a", R: "#6a1e1e", y: "#e8c860" },
    rows: [
      "wkwwwwkwwwwkwwwwkwww",
      "rrrrrrrrryyrrrrrrrrr",
      "RrrrrrrrrrrrrrrrrrrR",
      "RRrrrrrrryyrrrrrrrRR",
      "yyyyyyyyyyyyyyyyyyyy",
    ],
  },
  tiara: {
    name: "Starlight tiara", minLevel: 20, treasure: true,
    slot: "hat", price: 5000,
    x: 4, y: -4,
    colors: { s: "#c8c4d4", S: "#8a86a0", b: "#9ab8d8", w: "#f4f0fa" },
    rows: [
      ".....w......",
      "..s..b..s...",
      ".sbs.s.sbs..",
      "SSSSSSSSSSS.",
    ],
  },

  // ---------- only sold in the gift corner of the supermarket ----------
  sm_bakerhat: {
    name: "Baker hat", marketOnly: true,
    slot: "hat", price: 80,
    x: 5, y: -6,
    colors: { w: "#ece4d8", W: "#c8bca8" },
    rows: [
      ".ww.ww....",
      "wwwwwwww..",
      "wwwwwwwww.",
      ".wwwwwww..",
      ".WWWWWWW..",
    ],
  },
  sm_beanie: {
    name: "Bobble beanie", marketOnly: true,
    slot: "hat", price: 65,
    x: 4, y: -3,
    colors: { m: "#c8984a", M: "#a8783a", o: "#ece4d8" },
    rows: [
      ".....oo.....",
      "...mmmmmm...",
      "..mmmmmmmm..",
      ".MMMMMMMMMM.",
    ],
  },
  sm_hearts: {
    name: "Heart glasses", marketOnly: true,
    slot: "eyes", price: 75,
    x: 4, y: 4,
    colors: { r: "#c45a6a", k: "#2a2018" },
    rows: [
      "rr.rr..rr.rr",
      "rrrrrkkrrrrr",
      ".rrr....rrr.",
      "..r......r..",
    ],
  },
  sm_bowtie: {
    name: "Bow tie", marketOnly: true,
    slot: "neck", price: 55,
    x: 6, y: 10,
    colors: { b: "#4a6070", B: "#6e8aa0", k: "#2e3e4a" },
    rows: [
      "bb....bb",
      "bBbkkbBb",
      "bb....bb",
    ],
  },
  sm_apron: {
    name: "Checked apron", marketOnly: true,
    slot: "top", price: 90,
    x: 0, y: 9, onBody: "bl",
    colors: { r: "#a8443a", c: "#d8c8b0", w: "#ece4d8" },
    rows: [
      "rcrcrcrcrcrcrcrcrcrc",
      "crcrcrcrcrcrcrcrcrcr",
      "rcrcrcrcwwwwrcrcrcrc",
      "crcrcrcrwwwwcrcrcrcr",
      "rcrcrcrcrcrcrcrcrcrc",
    ],
  },

  // ---------- presents for reaching a level, they can't be bought ----------
  leafcrown: {
    name: "Leaf crown", levelReward: 5, gift: true,
    slot: "hat", price: 0,
    x: 4, y: -2,
    colors: { g: "#6e8a4a", G: "#4e6a30" },
    rows: [
      "g.g..g..g.g.",
      "GgGggGggGgG.",
      "GGGGGGGGGGG.",
    ],
  },
  moonpendant: {
    name: "Moon pendant", levelReward: 10, gift: true,
    slot: "neck", price: 0,
    x: 6, y: 9,
    colors: { k: "#5a4e5e", w: "#e8e0c0" },
    rows: [
      "k......k",
      ".k....k.",
      "..k..k..",
      "...ww...",
      "..w.....",
      "...ww...",
    ],
  },
  starrycloak: {
    name: "Starry cloak", levelReward: 15, gift: true,
    slot: "top", price: 0,
    x: 0, y: 9, onBody: "bl",
    colors: { n: "#2e2a3a", y: "#e8c860" },
    rows: [
      "nnnnnnnnnnnnnnnnnnnn",
      "nnnynnnnnnnnnnnynnnn",
      "nnnnnnnnnynnnnnnnnnn",
      "nnnnnnynnnnnnnnnnnyn",
      "nnnnnnnnnnnnnynnnnnn",
    ],
  },
  goldmonocle: {
    name: "Gold monocle", levelReward: 20, gift: true,
    slot: "eyes", price: 0,
    x: 4, y: 4,
    colors: { y: "#e8c860", k: "#b08a3a" },
    rows: [
      "........yyyy",
      "........y..y",
      "........y..y",
      "........yyyy",
      ".........k..",
    ],
  },

  // ---------- Waffle deer shop (Acorns) ----------
  wd_scarf: {
    name: "Waffle scarf", animal: "waffledeer",
    slot: "neck", price: 40,
    x: 2, y: 10,
    colors: { g: "#d8a858", G: "#9a6428" },
    rows: [
      "gGgGgGgGgGgGgGgG",
      "GgGgGgGgGgGgGgGg",
      "..........gG....",
      "..........Gg....",
    ],
  },
  wd_beret: {
    name: "Red beret", animal: "waffledeer",
    slot: "hat", price: 50,
    x: 4, y: -2,
    colors: { r: "#8a3a30", R: "#5e241e" },
    rows: [
      "....rrrrr...",
      "..rrrrrrrrr.",
      ".rrrrrrrrrrr",
      "..RRRRRRRR..",
    ],
  },
  wd_trench: {
    name: "Trench coat", animal: "waffledeer",
    slot: "top", price: 60,
    x: 0, y: 9, onBody: "bl",
    colors: { c: "#9a845a", C: "#7a6440", k: "#3e2e18", B: "#5a4428" },
    rows: [
      "cccccccccCCccccccccc",
      "ccccccckcCCckccccccc",
      "BBBBBBBBBBBBBBBBBBBB",
      "ccccccckcCCckccccccc",
      "cccccccccCCccccccccc",
    ],
  },
  wd_maple: {
    name: "Maple glasses", animal: "waffledeer",
    slot: "eyes", price: 45,
    x: 4, y: 4,
    colors: { g: "#b06a28" },
    rows: [
      "gggg....gggg",
      "g..gggggg..g",
      "g..g....g..g",
      "gggg....gggg",
    ],
  },
  wd_berry: {
    name: "Strawberry clip", animal: "waffledeer",
    slot: "hat", price: 55,
    x: 13, y: -1,
    colors: { g: "#5e7040", r: "#a8443a", w: "#e8c860" },
    rows: [
      ".g.",
      "rrr",
      "rwr",
      ".r.",
    ],
  },

  // ---------- Red fox shop (Embers) ----------
  rf_scarf: {
    name: "Purple scarf", animal: "redfox",
    slot: "neck", price: 40,
    x: 2, y: 10,
    colors: { g: "#6e4a7a", G: "#4e3058" },
    rows: [
      "gggggggggggggggg",
      "GgGgGgGgGgGgGgGg",
      "..........gg....",
      "..........Gg....",
    ],
  },
  rf_mittens: {
    name: "Cozy mittens", animal: "redfox",
    slot: "top", price: 45,
    x: 0, y: 10,
    colors: { m: "#d8cfc4", M: "#a8443a" },
    rows: [
      ".mm..............mm.",
      "mMMm............mMMm",
      ".mm..............mm.",
    ],
  },
  rf_leaves: {
    name: "Leaf crown", animal: "redfox",
    slot: "hat", price: 50,
    x: 4, y: 0,
    colors: { o: "#c0703a", y: "#d8a848", g: "#6e5a2a" },
    rows: [
      ".o...y...o..",
      "ogo.ygy.ogo.",
      "gggggggggggg",
    ],
  },
  rf_explorer: {
    name: "Explorer hat", animal: "redfox",
    slot: "hat", price: 60,
    x: 1, y: -2,
    colors: { y: "#a89060", Y: "#4a3a20" },
    rows: [
      "......yyyyyy......",
      ".....yYYYYYYy.....",
      "yyyyyyyyyyyyyyyyyy",
    ],
  },
  rf_monocle: {
    name: "Monocle", animal: "redfox",
    slot: "eyes", price: 55,
    x: 12, y: 4,
    colors: { g: "#c9a85a" },
    rows: [
      "gggg",
      "g..g",
      "g..g",
      "gggg",
      "...g",
      "...g",
    ],
  },

  // ---------- Raccoon shop (Bottle caps) ----------
  rc_cap: {
    name: "Bandit cap", animal: "raccoon",
    slot: "hat", price: 40,
    x: 3, y: -2,
    colors: { c: "#3a332c", C: "#241a18" },
    rows: [
      "...cccccc.....",
      "..cccccccc....",
      "..CCCCCCCCCCCC",
    ],
  },
  rc_hoodie: {
    name: "Striped hoodie", animal: "raccoon",
    slot: "top", price: 55,
    x: 0, y: 9, onBody: "bl",
    colors: { s: "#6e5a7a", S: "#4a3e54" },
    rows: [
      "ssssssssssssssssssss",
      "SSSSSSSSSSSSSSSSSSSS",
      "ssssssssssssssssssss",
      "SSSSSSSSSSSSSSSSSSSS",
      "ssssssssssssssssssss",
    ],
  },
  rc_pearls: {
    name: "Pearl necklace", animal: "raccoon",
    slot: "neck", price: 45,
    x: 4, y: 10,
    colors: { w: "#ece4d8" },
    rows: [
      "w..........w",
      ".w........w.",
      "..ww.ww.ww..",
    ],
  },
  rc_goggles: {
    name: "Star goggles", animal: "raccoon",
    slot: "eyes", price: 50,
    x: 3, y: 4,
    colors: { o: "#e8c860" },
    rows: [
      "oooooo..oooooo",
      "o....oooo....o",
      "o....o..o....o",
      "oooooo..oooooo",
    ],
  },
  rc_crown: {
    name: "Tin crown", animal: "raccoon",
    slot: "hat", price: 60,
    x: 5, y: -3,
    colors: { t: "#a8a8a0", T: "#6e6e68" },
    rows: [
      "t..t..t..t",
      "tt.tttt.tt",
      "tttttttttt",
      "TtTtTtTtTt",
    ],
  },

  // ---------- Snow leopard shop (Snowflakes) ----------
  sl_earmuffs: {
    name: "Earmuffs", animal: "snowleopard",
    slot: "hat", price: 45,
    x: 1, y: -1,
    colors: { b: "#5a6070", m: "#a8b8c8" },
    rows: [
      "..bbbbbbbbbbbbbb..",
      ".b..............b.",
      "mm..............mm",
      "mmm............mmm",
      "mm..............mm",
    ],
  },
  sl_scarf: {
    name: "Ice scarf", animal: "snowleopard",
    slot: "neck", price: 40,
    x: 2, y: 10,
    colors: { g: "#8aa0b0", G: "#5e7488" },
    rows: [
      "gggggggggggggggg",
      "GgGgGgGgGgGgGgGg",
      "..........gg....",
      "..........Gg....",
    ],
  },
  sl_vest: {
    name: "Puffer vest", animal: "snowleopard",
    slot: "top", price: 60,
    x: 0, y: 9, onBody: "bl",
    colors: { p: "#4a6070", P: "#3a4e5c", z: "#c8c0b0" },
    rows: [
      "ppppppppppzppppppppp",
      "PPPPPPPPPPzPPPPPPPPP",
      "ppppppppppzppppppppp",
      "PPPPPPPPPPzPPPPPPPPP",
      "ppppppppppzppppppppp",
    ],
  },
  sl_goggles: {
    name: "Snow goggles", animal: "snowleopard",
    slot: "eyes", price: 50,
    x: 3, y: 4,
    colors: { o: "#4a6070" },
    rows: [
      "oooooo..oooooo",
      "o....oooo....o",
      "o....o..o....o",
      "oooooo..oooooo",
    ],
  },
  sl_pompom: {
    name: "Pom-pom hat", animal: "snowleopard",
    slot: "hat", price: 55,
    x: 4, y: -3,
    colors: { h: "#5e7488", H: "#ece4d8" },
    rows: [
      ".....HH.....",
      "...hhhhhh...",
      ".hhhhhhhhhh.",
      "hHhHhHhHhHhH",
    ],
  },

  // ---------- Monkey shop (Banana chips) ----------
  mk_straw: {
    name: "Straw hat", animal: "monkey",
    slot: "hat", price: 45,
    x: 1, y: -2,
    colors: { y: "#d8b868", Y: "#8a3a30" },
    rows: [
      "......yyyyyy......",
      ".....yYYYYYYy.....",
      "yyyyyyyyyyyyyyyyyy",
    ],
  },
  mk_lei: {
    name: "Flower lei", animal: "monkey",
    slot: "neck", price: 40,
    x: 3, y: 10,
    colors: { f: "#c98a7e", y: "#e8c860", r: "#a8443a" },
    rows: [
      "fyfrfyfrfyfrfy",
      ".fyfrfyfrfyfr.",
    ],
  },
  mk_shirt: {
    name: "Island shirt", animal: "monkey",
    slot: "top", price: 60,
    x: 0, y: 9, onBody: "bl",
    colors: { h: "#3e5654", f: "#c98a7e", y: "#e8c860" },
    rows: [
      "hhfhhhhhhhhhhfhhhhhh",
      "hfyfhhhhfhhhhhhfhhhh",
      "hhfhhhhfyfhhhhfyfhhh",
      "hhhhhhhhfhhhhhhfhhhh",
      "hhhhfhhhhhhhfhhhhhhh",
    ],
  },
  mk_shades: {
    name: "Round shades", animal: "monkey",
    slot: "eyes", price: 50,
    x: 4, y: 4,
    colors: { g: "#241a18", w: "#6e6a5a" },
    rows: [
      ".gg......gg.",
      "gwgggggggwgg",
      "gggg....gggg",
      ".gg......gg.",
    ],
  },
  mk_fez: {
    name: "Fez", animal: "monkey",
    slot: "hat", price: 55,
    x: 6, y: -4,
    colors: { t: "#e8c860", r: "#8a3a30" },
    rows: [
      "..t.....",
      "..t.....",
      ".rrrrrr.",
      ".rrrrrr.",
      "rrrrrrrr",
    ],
  },
};

// the order items are drawn in, so a scarf goes over a sweater and a hat goes on top
const DRAW_ORDER = ["top", "neck", "eyes", "hat"];

function currencyName(animal) {
  return SPECIAL_SHOPS[animal].currency;
}
