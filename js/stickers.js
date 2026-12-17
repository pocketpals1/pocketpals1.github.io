// Pal stickers for phone messages: every animal (code ones too) in 14 moods.
// A sticker is "skin:mood", like "raccoon:love". Same skins and moods in sql/037_phone.sql
// Drawn on a 40x40 pixel grid, then blown up with a white cut out edge and a caption

const STICKER_MOODS = [
  { id: "happy",  word: "YAY!",    color: "#e8c860", anim: "bounce" },
  { id: "love",   word: "LOVE U",  color: "#e88a9a", anim: "pulse" },
  { id: "laugh",  word: "LOL",     color: "#e8c860", anim: "wiggle" },
  { id: "hi",     word: "HI!",     color: "#9ac8a0", anim: "wave" },
  { id: "cool",   word: "COOL",    color: "#8ab8d8", anim: "tilt" },
  { id: "wow",    word: "WOW!",    color: "#f4ead8", anim: "pop" },
  { id: "party",  word: "PARTY!",  color: "#d8a0e0", anim: "bounce" },
  { id: "thanks", word: "THANK U", color: "#e8b0b8", anim: "pulse" },
  { id: "shy",    word: "hehe",    color: "#e8a8a8", anim: "wiggle" },
  { id: "think",  word: "hmm?",    color: "#c8c0a8", anim: "tilt" },
  { id: "sleepy", word: "zzz",     color: "#a8a0c8", anim: "droop" },
  { id: "sad",    word: "sad...",  color: "#8aa0c8", anim: "droop" },
  { id: "cry",    word: "WAAAH",   color: "#7ab0e0", anim: "shake" },
  { id: "angry",  word: "GRRR",    color: "#e0604a", anim: "shake" },
];

const STICKER_SKINS = ["dog", "cat", "raccoon", "snowleopard", "redfox", "monkey", "waffledeer"];

const stickerCache = {};

function stickerValid(id) {
  const [skin, mood] = String(id || "").split(":");
  return STICKER_SKINS.includes(skin) && STICKER_MOODS.some(m => m.id === mood);
}

function stickerMood(id) {
  return STICKER_MOODS.find(m => m.id === String(id).split(":")[1]);
}

// the Pal sits at (PX, PY) on the 40x40 grid
const PX = 10;
const PY = 12;

function stickerArt(skinId, mood) {
  const c = document.createElement("canvas");
  c.width = 40;
  c.height = 40;
  const g = c.getContext("2d");
  const skin = SKINS[skinId];
  const o = skin.colors.o;
  const k = FIXED_COLORS.k;
  const w = FIXED_COLORS.w;
  const tear = "#7ab0e0";
  const face = {
    happy: "happy", love: "normal", laugh: "eat", hi: "happy", cool: "normal", wow: "normal",
    party: "happy", thanks: "happy", shy: "happy", think: "normal", sleepy: "sleep", sad: "sad",
    cry: "sleep", angry: "normal",
  }[mood];
  const lean = mood === "think" || mood === "shy" ? 1 : 0;
  drawPal(g, skinId, PX + lean, PY, face, mood === "hi");
  const x = PX + lean;
  const y = PY;
  const eyes = [x + 5, x + 13];
  const mouth = (rows, color = k) => rows.forEach(([mx, my, mw, mh]) => px(g, x + mx, y + my, mw, mh, color));
  const clearMouth = () => px(g, x + 7, y + 8, 6, 3, skin.colors.b);

  if (mood === "happy") {
    px(g, 5, 13, 1, 3, "#f4ead8");
    px(g, 4, 14, 3, 1, "#f4ead8");
    px(g, 35, 13, 1, 1, "#f4ead8");
    px(g, 33, 6, 1, 3, "#e8c860");
    px(g, 32, 7, 3, 1, "#e8c860");
    px(g, 4, 4, 1, 3, "#e8c860");
    px(g, 3, 5, 3, 1, "#e8c860");
  }
  if (mood === "love") {
    for (const ex of eyes) {
      px(g, ex - 1, y + 4, 4, 3, skin.colors.b);
      px(g, ex - 1, y + 4, 1, 1, "#c45a6a");
      px(g, ex + 1, y + 4, 1, 1, "#c45a6a");
      px(g, ex - 1, y + 5, 3, 1, "#c45a6a");
      px(g, ex, y + 6, 1, 1, "#c45a6a");
    }
    mouth([[8, 8, 1, 1], [9, 9, 2, 1], [11, 8, 1, 1]]);
    drawIcon(g, "heart", 30, 3);
    drawIcon(g, "heart", 3, 6);
    px(g, 34, 12, 2, 1, "#c45a6a");
    px(g, 34, 13, 1, 1, "#c45a6a");
  }
  if (mood === "laugh") {
    for (const ex of eyes) {
      px(g, ex - 1, y + 4, 4, 3, skin.colors.b);
      px(g, ex - 1, y + 4, 1, 1, k);
      px(g, ex, y + 5, 1, 1, k);
      px(g, ex + 1, y + 5, 1, 1, k);
      px(g, ex + 2, y + 4, 1, 1, k);
    }
    for (const [tx, ty] of [[x + 2, y + 5], [x + 18, y + 5], [x + 1, y + 7], [x + 19, y + 7]]) px(g, tx, ty, 1, 2, tear);
    px(g, 3, 4, 2, 1, k);
    px(g, 35, 4, 2, 1, k);
  }
  if (mood === "hi") {
    // a waving paw and swoosh lines (the Pal is turned, so the paw is on the left)
    const b = skin.colors.b;
    drawGrid(g, [".ooo.", "obbbo", "obbbo", "obbbo", ".obo.", ".obo."], x - 3, y + 1, { o, b });
    px(g, x - 6, y + 1, 1, 2, w);
    px(g, x - 7, y + 3, 1, 2, w);
    px(g, x - 6, y + 5, 1, 1, w);
  }
  if (mood === "cool") {
    px(g, x + 3, y + 4, 14, 1, k);
    px(g, x + 4, y + 5, 5, 2, k);
    px(g, x + 11, y + 5, 5, 2, k);
    px(g, x + 4, y + 5, 1, 1, "#8ab8d8");
    px(g, x + 11, y + 5, 1, 1, "#8ab8d8");
    clearMouth();
    mouth([[8, 9, 3, 1], [11, 8, 1, 1]]);
    px(g, 33, 6, 1, 1, w);
    px(g, 32, 7, 3, 1, w);
    px(g, 33, 8, 1, 1, w);
  }
  if (mood === "wow") {
    for (const ex of eyes) {
      px(g, ex - 1, y + 4, 4, 4, k);
      px(g, ex, y + 5, 2, 2, w);
    }
    clearMouth();
    mouth([[9, 8, 2, 3]]);
    px(g, 9, 9, 1, 1, "#a8443a");
    for (const ex of [3, 34]) {
      px(g, ex, 3, 2, 6, "#e8c860");
      px(g, ex, 10, 2, 2, "#e8c860");
    }
  }
  if (mood === "party") {
    // party hat and confetti
    const hx = x + 8;
    const hy = y - 8;
    for (let r = 0; r < 7; r++) {
      const half = Math.floor(r / 2);
      px(g, hx + 2 - half, hy + r, 1 + half * 2, 1, r % 2 ? "#c45a6a" : "#e8c860");
    }
    px(g, hx + 2, hy - 2, 1, 2, "#8ab8d8");
    px(g, hx + 1, hy - 1, 3, 1, "#8ab8d8");
    const bits = [[2, 4, "#c45a6a"], [6, 10, "#8ab8d8"], [33, 3, "#e8c860"], [36, 11, "#9ac8a0"], [4, 18, "#e8c860"], [35, 19, "#c45a6a"], [30, 9, "#d8a0e0"], [8, 2, "#9ac8a0"]];
    for (const [cx, cy, color] of bits) px(g, cx, cy, 2, 1, color);
  }
  if (mood === "thanks") {
    drawIcon(g, "heart", 31, 4);
    const fl = { colors: { p: "#c98a9e", y: "#e8c860", g: "#6e8a4a" }, rows: [".p.p.", "ppypp", ".ppp.", "..g..", ".gg.."] };
    drawGrid(g, fl.rows, x + 16, y + 8, fl.colors);
    drawGrid(g, fl.rows, x - 1, y + 9, fl.colors);
  }
  if (mood === "shy") {
    for (const cx of [x + 3, x + 15]) {
      px(g, cx - 1, y + 7, 4, 2, "#d87a80");
      px(g, cx, y + 7, 1, 1, w);
    }
    clearMouth();
    mouth([[9, 9, 2, 1]]);
    drawIcon(g, "heart", 31, 6);
  }
  if (mood === "think") {
    for (const ex of eyes) {
      px(g, ex - 1, y + 4, 4, 3, skin.colors.b);
      px(g, ex + 1, y + 4, 2, 2, k);
    }
    clearMouth();
    mouth([[8, 9, 3, 1]]);
    const q = ["oooo", "o..oo", "...oo", "..oo.", "..o..", ".....", "..o.."];
    q.forEach((row, r) => [...row].forEach((ch, cx) => ch === "o" && px(g, 32 + cx, 2 + r, 1, 1, "#e8c860")));
    px(g, x + 15, y + 11, 3, 2, o);
  }
  if (mood === "sleepy") {
    drawIcon(g, "zzz", 30, 3);
    px(g, x + 11, y + 10, 2, 3, "#a8c8e0");
  }
  if (mood === "sad") {
    px(g, eyes[0], y + 8, 1, 3, tear);
    for (let i = 0; i < 9; i++) px(g, 27 + i, 3 + (i % 2), 1, 1, "#8a8a9a");
    px(g, 26, 4, 11, 3, "#9a9aaa");
    px(g, 28, 3, 6, 1, "#9a9aaa");
    px(g, 28, 8, 1, 2, tear);
    px(g, 31, 9, 1, 2, tear);
    px(g, 34, 8, 1, 2, tear);
  }
  if (mood === "cry") {
    clearMouth();
    mouth([[8, 8, 4, 3]]);
    px(g, x + 9, y + 10, 2, 1, "#c98a7e");
    for (const ex of eyes) {
      px(g, ex, y + 7, 2, 9, tear);
      px(g, ex, y + 7, 1, 9, "#a8d0f0");
    }
    px(g, x - 2, y + 15, 5, 1, tear);
    px(g, x + 17, y + 15, 5, 1, tear);
    px(g, 3, 8, 1, 2, tear);
    px(g, 36, 6, 1, 2, tear);
  }
  if (mood === "angry") {
    px(g, eyes[0] - 1, y + 3, 2, 1, k);
    px(g, eyes[0] + 1, y + 4, 2, 1, k);
    px(g, eyes[1] - 1, y + 4, 2, 1, k);
    px(g, eyes[1] + 1, y + 3, 2, 1, k);
    clearMouth();
    mouth([[8, 9, 4, 1], [8, 8, 1, 1], [11, 8, 1, 1]]);
    px(g, x + 2, y + 8, 3, 1, "#c4504a");
    px(g, x + 15, y + 8, 3, 1, "#c4504a");
    const red = "#c4302a";
    px(g, 31, 3, 2, 1, red);
    px(g, 35, 3, 2, 1, red);
    px(g, 31, 7, 2, 1, red);
    px(g, 35, 7, 2, 1, red);
    px(g, 33, 4, 1, 3, red);
    px(g, 34, 4, 1, 3, red);
    px(g, 32, 5, 4, 1, red);
    for (const sx of [3, 6]) {
      px(g, sx, 6, 1, 1, "#c8c0b8");
      px(g, sx + 1, 5, 1, 1, "#c8c0b8");
      px(g, sx, 4, 1, 1, "#c8c0b8");
    }
  }
  return c;
}

// big sticker: white cut out edge, a soft shadow and the caption. size in screen pixels
function stickerCanvas(id, size = 120) {
  const key = id + "@" + size;
  if (stickerCache[key]) return stickerCache[key];
  const [skinId, moodId] = id.split(":");
  const mood = stickerMood(id);
  const art = stickerArt(skinId, moodId);
  const s = size / 40;
  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const g = out.getContext("2d");
  g.imageSmoothingEnabled = false;
  const data = art.getContext("2d").getImageData(0, 0, 40, 40).data;
  const edge = (color, dx, dy) => {
    g.fillStyle = color;
    for (let yy = 0; yy < 40; yy++) {
      for (let xx = 0; xx < 40; xx++) {
        if (data[(yy * 40 + xx) * 4 + 3] === 0) continue;
        g.fillRect((xx - 1) * s + dx, (yy - 1) * s + dy, 3 * s, 3 * s);
      }
    }
  };
  edge("rgba(20, 12, 8, 0.35)", s, s);
  edge("#f8f2e6", 0, 0);
  g.drawImage(art, 0, 0, size, size);

  const fontSize = Math.round(size * (mood.word.length > 5 ? 0.16 : 0.2));
  g.save();
  g.translate(size / 2, size * 0.86);
  g.rotate(-0.08);
  g.font = "900 " + fontSize + "px system-ui, 'Arial Black', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = Math.max(3, size / 20);
  g.strokeStyle = "#241a18";
  g.strokeText(mood.word, 0, 0);
  g.fillStyle = mood.color;
  g.fillText(mood.word, 0, 0);
  g.restore();
  stickerCache[key] = out;
  return out;
}

// an <img> of a sticker that wiggles in its own way
function stickerImg(id, size = 120) {
  const img = document.createElement("img");
  img.src = stickerCanvas(id, size).toDataURL();
  img.className = "sticker anim-" + (stickerMood(id) || { anim: "bounce" }).anim;
  img.alt = SKINS[id.split(":")[0]].name + " sticker: " + (stickerMood(id) || {}).word;
  img.draggable = false;
  return img;
}
