// Everything is drawn with tiny rectangles, one per pixel.

const FIXED_COLORS = { p: "#c98a7e", s: "#e8c860", k: "#241a18", w: "#f4ead8" };

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

// mask is optional: we only paint where the mask picture has one of the "allowed" letters
function drawGrid(ctx, rows, x, y, colors, mask = null, maskX = 0, maskY = 0, allowed = "b") {
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      const ch = rows[r][c];
      if (ch === ".") continue;
      if (mask && !allowed.includes((mask[r + maskY] || "")[c + maskX])) continue;
      const color = colors[ch] || FIXED_COLORS[ch];
      if (color) px(ctx, x + c, y + r, 1, 1, color);
    }
  }
}

// face: "normal", "happy", "sad", "sleep", "blink", "eat", "yum"
// outfit: what it's wearing, like { hat: "cap", neck: "scarf" }
// dye: fur dye from the salon (see js/dye.js), usually activeDye() for your own Pal
function drawPal(ctx, skinId, x, y, face = "normal", flip = false, outfit = {}, dye = null) {
  const skin = SKINS[skinId];
  const colors = dyedColors(skin.colors, dye);
  x = Math.round(x);
  y = Math.round(y);
  ctx.save();
  if (flip) {
    ctx.translate(x * 2 + 20, 0);
    ctx.scale(-1, 1);
  }
  for (const part of skin.back) drawGrid(ctx, part.rows, x + part.x, y + part.y, colors);
  drawGrid(ctx, BODY, x, y, colors);
  for (const part of skin.front) {
    const mask = part.onBody ? BODY : null;
    drawGrid(ctx, part.rows, x + part.x, y + part.y, colors, mask, part.x, part.y, "b");
  }
  if (dye && dye.style === "streaks") drawDyeStreaks(ctx, x, y, dye, skin.colors);
  drawFace(ctx, x, y, face, colors.o);
  for (const slot of DRAW_ORDER) {
    const item = ITEMS[(outfit || {})[slot]];
    if (!item) continue;
    const mask = item.onBody ? BODY : null;
    drawGrid(ctx, item.rows, x + item.x, y + item.y, item.colors, mask, item.x, item.y, item.onBody);
  }
  ctx.restore();
}

function drawFace(ctx, x, y, face, outline) {
  const eye = FIXED_COLORS.k;
  const cheek = FIXED_COLORS.p;

  px(ctx, x + 3, y + 8, 2, 1, cheek);
  px(ctx, x + 15, y + 8, 2, 1, cheek);
  // stickers (js/stickers.js) draw their own eyes and mouth
  if (face === "blank") return;

  for (const ex of [5, 13]) {
    if (face === "sleep" || face === "blink") {
      px(ctx, x + ex, y + 6, 2, 1, eye);
    } else if (face === "happy" || face === "yum") {
      px(ctx, x + ex, y + 5, 2, 1, eye);
      px(ctx, x + ex - 1, y + 6, 1, 1, eye);
      px(ctx, x + ex + 2, y + 6, 1, 1, eye);
    } else {
      const ey = face === "sad" ? 6 : 5;
      px(ctx, x + ex, y + ey, 2, 2, eye);
      px(ctx, x + ex, y + ey, 1, 1, FIXED_COLORS.w);
    }
  }

  if (face === "happy") {
    px(ctx, x + 8, y + 8, 4, 2, eye);
    px(ctx, x + 9, y + 9, 2, 1, cheek);
  } else if (face === "eat") {
    px(ctx, x + 8, y + 8, 4, 3, eye);
    px(ctx, x + 9, y + 10, 2, 1, cheek);
  } else if (face === "sad") {
    px(ctx, x + 9, y + 8, 2, 1, eye);
    px(ctx, x + 8, y + 9, 1, 1, eye);
    px(ctx, x + 11, y + 9, 1, 1, eye);
  } else if (face === "sleep") {
    px(ctx, x + 9, y + 9, 2, 1, eye);
  } else {
    px(ctx, x + 8, y + 8, 1, 1, eye);
    px(ctx, x + 9, y + 9, 2, 1, eye);
    px(ctx, x + 11, y + 8, 1, 1, eye);
  }
}

const ICONS = {
  apple: { colors: { r: "#a8443a", g: "#5a6e3a", d: "#6e2a22", h: "#d07a66" }, rows: [
    "..g..",
    ".rgr.",
    "rhrrr",
    "rrrrd",
    ".rdd.",
  ]},
  cookie: { colors: { c: "#c8945a", d: "#4a2a14", e: "#9a6a38" }, rows: [
    ".ccc.",
    "cdcce",
    "cccdc",
    "ecdcc",
    ".eee.",
  ]},
  clock: { colors: { r: "#4e8a9a", f: "#efe4d0", h: "#241a18" }, rows: [
    ".rrr.",
    "rfhfr",
    "rfhhr",
    "rfffr",
    ".rrr.",
  ]},
  candy: { colors: { s: "#e8c860", o: "#b08a3a" }, rows: [
    "..s..",
    ".sss.",
    "sssss",
    ".s.s.",
    "o...o",
  ]},
  toast: { colors: { t: "#3a2a20", b: "#1a1210", c: "#5a3a24" }, rows: [
    ".ttt.",
    "tbtbt",
    "tcbtt",
    "tbtcb",
    "ttttt",
  ]},
  fish: { colors: { f: "#7e9aa8", d: "#4a6070", k: "#241a18" }, rows: [
    "......",
    ".fff.d",
    "fkfffd",
    ".fff.d",
    "......",
  ]},
  carrot: { colors: { o: "#c0703a", g: "#6e8a4a" }, rows: [
    "...gg",
    "..oog",
    ".ooo.",
    "ooo..",
    "o....",
  ]},
  bread: { colors: { b: "#c8904a", c: "#e8c890", d: "#8a5a2a" }, rows: [
    ".bbb.",
    "bcccb",
    "bcccb",
    "bcccb",
    "ddddd",
  ]},
  cheese: { colors: { y: "#e0c050", h: "#b8962e" }, rows: [
    "....y",
    "..yyy",
    "yyhyy",
    "yyyyh",
    "yyyyy",
  ]},
  berries: { colors: { b: "#5a4a8a", r: "#a8443a", g: "#6e8a4a" }, rows: [
    "..g..",
    ".b.r.",
    "bbrrr",
    ".bbr.",
    "..b..",
  ]},
  milk: { colors: { w: "#ece4d8", g: "#a8a090", b: "#4a6070" }, rows: [
    ".bb.",
    ".ww.",
    "wwww",
    "wbbw",
    "wwww",
  ]},
  pancake: { colors: { p: "#c8904a", d: "#8a5a2a", y: "#e8c860" }, rows: [
    "..y..",
    "ppppp",
    "ddddd",
    "ppppp",
    "ddddd",
  ]},
  yogurt: { colors: { w: "#ece4d8", b: "#8a6a9a", r: "#a8443a", k: "#6e5a4a" }, rows: [
    ".b.r.",
    "wwwww",
    "kwwwk",
    ".kkk.",
    "..k..",
  ]},
  croissant: { colors: { c: "#d0964a", d: "#8a5a2a", y: "#e8c070" }, rows: [
    ".....",
    ".ccc.",
    "cydyc",
    "dc.cd",
    ".....",
  ]},
  cupcake: { colors: { p: "#d8a0a8", w: "#ece4d8", r: "#a8443a", k: "#8a6a4a", K: "#6e4a30" }, rows: [
    "..r..",
    ".pwp.",
    "ppppp",
    "kKkKk",
    ".kKk.",
  ]},
  cocoa: { colors: { m: "#c8b8a0", c: "#6e4a30", w: "#ece4d8", h: "#a8a090" }, rows: [
    ".w.w.",
    "mccm.",
    "mmmmh",
    "mmmmh",
    ".mm..",
  ]},
  melon: { colors: { r: "#c86a5a", g: "#6e8a4a", k: "#2a1e16", G: "#a8b878" }, rows: [
    ".....",
    "rrrrr",
    "rkrkr",
    ".GGG.",
    "..g..",
  ]},
  pretzel: { colors: { p: "#a8643a", s: "#ece4d8" }, rows: [
    ".p.p.",
    "psppp",
    "p.p.p",
    "ppsp.",
    ".p.p.",
  ]},
  // the star in your Pal's wish bubble
  wish: { colors: { y: "#e8c860", o: "#b8862e" }, rows: [
    "..y..",
    ".yyy.",
    "yyyyo",
    ".yoy.",
    ".o.o.",
  ]},
  heart: { colors: { r: "#c45a6a" }, rows: [
    ".r.r.",
    "rrrrr",
    "rrrrr",
    ".rrr.",
    "..r..",
  ]},
  zzz: { colors: { z: "#a8a0c8" }, rows: [
    "zzzz",
    "..z.",
    ".z..",
    "zzzz",
  ]},
  ball: { colors: { r: "#a8443a", w: "#e6dcc8", b: "#4a6070" }, rows: [
    ".rrr.",
    "rwwwr",
    "bbbbb",
    "rwwwr",
    ".rrr.",
  ]},
  stink: { colors: { g: "#7a8a4a" }, rows: [
    "g.g..",
    ".g.g.",
    "g.g..",
    ".g.g.",
    "g.g..",
  ]},
  acorn: { colors: { C: "#5a3a1e", a: "#b07a40", h: "#d8a868" }, rows: [
    ".CC.",
    "CCCC",
    "ahaa",
    ".aa.",
  ]},
  ember: { colors: { e: "#c0603a", E: "#e8c860" }, rows: [
    ".e..",
    "eEe.",
    "eEEe",
    ".ee.",
  ]},
  bottlecap: { colors: { g: "#8a8a84", w: "#c8c8c0" }, rows: [
    "g.g.",
    "gwwg",
    "gwwg",
    ".g.g",
  ]},
  snowflake: { colors: { w: "#c8d4e0" }, rows: [
    "w.w.w",
    ".www.",
    "wwwww",
    ".www.",
    "w.w.w",
  ]},
  banana: { colors: { y: "#e0c050", b: "#5a3a1e" }, rows: [
    "...b",
    "..yy",
    ".yyy",
    "yyy.",
  ]},
  drop: { colors: { d: "#8aa0a8" }, rows: [
    ".d.",
    "ddd",
    ".d.",
  ]},
  bubble: { colors: { b: "#a8b8b8", w: "#f4ead8" }, rows: [
    ".bb.",
    "bw.b",
    "b..b",
    ".bb.",
  ]},
};

// tiny 3 by 5 numbers, for counts on the screen
const DIGITS = [
  "111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001",
  "111100111001111", "111100111101111", "111001001010010", "111101111101111", "111101111001111",
];

// tiny 3x4 digits for quiet labels like how much food is left
const SMALL_DIGITS = [
  "111101101111", "110010010111", "111001110111", "111011001111", "101101111001",
  "111110001110", "100111101111", "111001010010", "111111101111", "111101111001",
];

function drawSmallNumber(ctx, n, x, y, color) {
  for (const ch of String(n)) {
    const bits = SMALL_DIGITS[Number(ch)];
    for (let i = 0; i < 12; i++) if (bits[i] === "1") px(ctx, x + (i % 3), y + Math.floor(i / 3), 1, 1, color);
    x += 4;
  }
}

function drawNumber(ctx, n, x, y, color) {
  for (const ch of String(n)) {
    const bits = DIGITS[Number(ch)];
    for (let i = 0; i < 15; i++) if (bits[i] === "1") px(ctx, x + (i % 3), y + Math.floor(i / 3), 1, 1, color);
    x += 4;
  }
}

function drawIcon(ctx, name, x, y) {
  const icon = ICONS[name];
  drawGrid(ctx, icon.rows, x, y, icon.colors);
}

// bigger 7 by 7 pictures for the thought bubble over the Pal, so kids can tell right away what it wants
const NEED_ICONS = {
  hungry: { colors: { r: "#b8443a", w: "#f0b8a8", s: "#5a3a1e", l: "#6e8a4a" }, rows: [
    "...sl..",
    "...s...",
    ".rrrrr.",
    "rwrrrrr",
    "rrrrrrr",
    "rrrrrrr",
    ".rr.rr.",
  ]},
  sleepy: { colors: { z: "#4a4a8a" }, rows: [
    "....zz.",
    ".....z.",
    ".....zz",
    "zzzz...",
    "..z....",
    ".z.....",
    "zzzz...",
  ]},
  bored: { colors: { r: "#b8443a", y: "#e0c050", b: "#4a6a90" }, rows: [
    "..rrr..",
    ".rrrrr.",
    "yyyyyyy",
    "bbbbbbb",
    "yyyyyyy",
    ".rrrrr.",
    "..rrr..",
  ]},
  dirty: { colors: { o: "#4a7aa8", f: "#9ac0e0", t: "#8a9aa8", T: "#5a6470", k: "#3e2818" }, rows: [
    "....oo.",
    "...o..o",
    ".ff.oo.",
    "fffffff",
    "TtttttT",
    ".TTTTT.",
    ".k...k.",
  ]},
  cold: { colors: { s: "#3a6aa8" }, rows: [
    "...s...",
    ".s.s.s.",
    "..sss..",
    "sssssss",
    "..sss..",
    ".s.s.s.",
    "...s...",
  ]},
  hot: { colors: { o: "#d8803a", y: "#e8c040" }, rows: [
    "o..o..o",
    ".ooooo.",
    ".oyyyo.",
    "ooyyyoo",
    ".oyyyo.",
    ".ooooo.",
    "o..o..o",
  ]},
};

// white thought bubble over the Pal with a need picture inside
function drawBubble(ctx, x, y, need) {
  const ink = "#241a18";
  px(ctx, x + 1, y, 9, 1, ink);
  px(ctx, x + 1, y + 10, 9, 1, ink);
  px(ctx, x, y + 1, 1, 9, ink);
  px(ctx, x + 10, y + 1, 1, 9, ink);
  px(ctx, x + 1, y + 1, 9, 9, "#f4ecdc");
  px(ctx, x + 1, y + 12, 2, 2, ink);
  px(ctx, x - 1, y + 15, 1, 1, ink);
  const icon = NEED_ICONS[need];
  drawGrid(ctx, icon.rows, x + 2, y + 2, icon.colors);
}

function drawLiving(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) paintWall(ctx, "stripes");
  if (!paintFloor(ctx, decor.floor)) paintFloor(ctx, "wood");

  // window
  px(ctx, 12, 10, 24, 20, "#3e2818");
  drawWindowSky(ctx, 14, 12, 20, 16);
  px(ctx, 23, 12, 2, 16, "#3e2818");
  px(ctx, 14, 19, 20, 2, "#3e2818");

  // picture of the house
  px(ctx, 66, 14, 12, 10, "#2e1e14");
  px(ctx, 67, 15, 10, 8, "#8e9c9a");
  px(ctx, 69, 18, 6, 5, "#a8644a");
  px(ctx, 68, 17, 8, 1, "#5e3a24");

  // shelf with the scrapbook
  px(ctx, SCRAPBOOK_SHELF.x, SCRAPBOOK_SHELF.y + 8, 18, 2, "#3e2818");
  drawBookIcon(ctx, SCRAPBOOK_SHELF.x + 2, SCRAPBOOK_SHELF.y, decor.cover || "#6e4a30", decor.bookmark || "#8a3a30");
  px(ctx, SCRAPBOOK_SHELF.x + 11, SCRAPBOOK_SHELF.y + 3, 3, 5, "#5e6a4a");
  px(ctx, SCRAPBOOK_SHELF.x + 14, SCRAPBOOK_SHELF.y + 2, 2, 6, "#7e4a3a");
  drawShade(ctx);
}
