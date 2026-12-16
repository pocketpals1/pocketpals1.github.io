// Every Pal uses the same body, so clothes will fit every skin later.
// Letters in the pictures:
//   o outline   b body   l belly   a accent   p pink   s butter yellow   . nothing
// Parts with onBody: true only paint where the body is (good for patterns)

const BODY = [
  "......oooooooo......",
  "....oobbbbbbbboo....",
  "...obbbbbbbbbbbbo...",
  "..obbbbbbbbbbbbbbo..",
  "..obbbbbbbbbbbbbbo..",
  ".obbbbbbbbbbbbbbbbo.",
  ".obbbbbbbbbbbbbbbbo.",
  ".obbbbbbbbbbbbbbbbo.",
  ".obbbbbbbbbbbbbbbbo.",
  ".obbbbbllllllbbbbbo.",
  "..obbbllllllllbbbo..",
  "..obbbllllllllbbbo..",
  "...obbllllllllbbo...",
  "....obbbbbbbbbbo....",
  ".....oboooooobo.....",
  ".....ooo....ooo.....",
];

const SKINS = {
  dog: {
    name: "Dog",
    unlock: "free",
    colors: { o: "#4a3220", b: "#a8845a", l: "#e0caa0", a: "#6e4e30" },
    back: [
      { x: 13, y: 9, rows: ["....oo", "...obo", "..obo.", "oobo..", "ooo..."] },
    ],
    front: [
      // floppy ears
      { x: 1, y: 0, rows: [".ooo", "oaao", "oaao", "oaao", ".oao", "..o."] },
      { x: 15, y: 0, rows: ["ooo.", "oaao", "oaao", "oaao", "oao.", ".o.."] },
    ],
  },

  cat: {
    name: "Cat",
    unlock: "free",
    colors: { o: "#3a332c", b: "#9a8a78", l: "#d8ccb8", a: "#c98a7e" },
    back: [
      { x: 0, y: -4, rows: [
        "...o............o...",
        "...oo..........oo...",
        "...oao........oao...",
        "...oaao......oaao...",
        "...obbbo....obbbo...",
      ]},
      { x: 16, y: 6, rows: [
        "....oo",
        "...obo",
        "...obo",
        "..obo.",
        "oobo..",
        "ooo...",
      ]},
    ],
    front: [
      // tabby stripes on the forehead
      { x: 7, y: 1, onBody: true, rows: [".o..o.", ".o..o.", "......"] },
    ],
  },

  raccoon: {
    name: "Raccoon",
    unlock: "code",
    colors: { o: "#3a332c", b: "#8a8478", l: "#c8beae", a: "#3a332c" },
    back: [
      { x: 0, y: -3, rows: [
        "...ooo........ooo...",
        "..obbbo......obbbo..",
        "..obabo......obabo..",
        "..obbbo......obbbo..",
      ]},
      { x: 15, y: 6, rows: [
        "...ooo.",
        "..obbbo",
        ".oaaaao",
        "obbbbbo",
        "oaaaao.",
        ".obbo..",
        "..oo...",
      ]},
    ],
    front: [
      // the mask, with light rings around the eyes
      { x: 2, y: 4, onBody: true, rows: [
        "aalllla..allllaa",
        "aalllla..allllaa",
        "aalllla..allllaa",
        "..llll....llll..",
      ]},
    ],
  },

  snowleopard: {
    name: "Snow leopard",
    unlock: "code",
    colors: { o: "#554a40", b: "#cfc6b8", l: "#e8e0d2", a: "#6a5e52" },
    back: [
      { x: 0, y: -3, rows: [
        "...ooo........ooo...",
        "..obbbo......obbbo..",
        "..obpbo......obpbo..",
        "..obbbo......obbbo..",
      ]},
      { x: 15, y: 5, rows: [
        "...ooo.",
        "..obabo",
        ".obbbbo",
        "obabbbo",
        "obbbabo",
        ".obbbo.",
        "..ooo..",
      ]},
    ],
    front: [
      { x: 0, y: 2, onBody: true, rows: [
        "......a.....a.......",
        ".....a.a...a.a......",
      ]},
      { x: 0, y: 9, onBody: true, rows: [
        "..a.a.........a.a...",
        "...a...........a....",
      ]},
    ],
  },

  redfox: {
    name: "Red fox",
    unlock: "code",
    colors: { o: "#4a2612", b: "#b8602e", l: "#e6cfa8", a: "#3a1e0e" },
    back: [
      { x: 0, y: -4, rows: [
        "..o..............o..",
        "..oo............oo..",
        "..oao..........oao..",
        "..oaao........oaao..",
        "..oaabo......obaao..",
        "..obbbbo....obbbbo..",
      ]},
      { x: 15, y: 6, rows: [
        "...ooo.",
        "..obbbo",
        ".obbbbo",
        "obbbllo",
        "obblllo",
        ".ollll.",
        "..ooo..",
      ]},
    ],
    front: [],
  },

  monkey: {
    name: "Monkey",
    unlock: "code",
    colors: { o: "#3a2212", b: "#7a5232", l: "#d2ae84", a: "#d2ae84" },
    back: [
      { x: -2, y: 4, rows: [".oo.", "olab", "olab", ".oo."] },
      { x: 18, y: 4, rows: [".oo.", "balo", "balo", ".oo."] },
      { x: 16, y: 7, rows: [
        "....oo",
        "...obo",
        "..obo.",
        ".obo..",
        "obo...",
        "oo....",
      ]},
    ],
    front: [
      { x: 3, y: 3, rows: [
        "..llll..llll..",
        ".llllllllllll.",
        ".llllllllllll.",
        ".llllllllllll.",
        ".llllllllllll.",
        "..llllllllll..",
      ]},
    ],
  },

  waffledeer: {
    name: "Waffle deer",
    unlock: "code",
    secret: true,
    colors: { o: "#5a3414", b: "#c8904a", l: "#e2bc78", a: "#9a6428" },
    back: [
      { x: 0, y: -5, rows: [
        "...o..o......o..o...",
        "...o..o......o..o...",
        "....oo........oo....",
        ".....o........o.....",
        ".....o........o.....",
        ".....o........o.....",
      ]},
      { x: 0, y: 1, rows: ["oo..", "obbo", ".oo."] },
      { x: 16, y: 1, rows: ["..oo", "obbo", ".oo."] },
    ],
    front: [
      // the waffle squares
      { x: 0, y: 0, onBody: true, rows: [
        ".a..a..a..a..a..a..a",
        ".a..a..a..a..a..a..a",
        "aaaaaaaaaaaaaaaaaaaa",
        ".a..a..a..a..a..a..a",
        ".a..a..a..a..a..a..a",
        "aaaaaaaaaaaaaaaaaaaa",
        ".a..a..a..a..a..a..a",
        ".a..a..a..a..a..a..a",
        "aaaaaaaaaaaaaaaaaaaa",
        ".a..a..a..a..a..a..a",
        ".a..a..a..a..a..a..a",
        "aaaaaaaaaaaaaaaaaaaa",
        ".a..a..a..a..a..a..a",
        ".a..a..a..a..a..a..a",
      ]},
      // a little pat of butter on top
      { x: 8, y: 1, rows: ["ssss", "ssss"] },
    ],
  },
};

const FREE_SKINS = Object.keys(SKINS).filter(id => SKINS[id].unlock === "free");
