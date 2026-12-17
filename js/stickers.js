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

// eyes and mouth for each mood. The Pal is drawn with a blank face, so fur patterns
// (the cat's stripes, the raccoon's mask) stay and only clear eyes go on top
const STICKER_FACES = {
  happy: ["joy", "open"], love: ["heart", "smile"], laugh: ["squint", "big"], hi: ["joy", "open"],
  cool: ["glasses", "smirk"], wow: ["wide", "o"], party: ["joy", "open"], thanks: ["joy", "smile"],
  shy: ["joy", "small"], think: ["up", "small"], sleepy: ["shut", "o"], sad: ["sad", "frown"],
  cry: ["squint", "big"], angry: ["angry", "grr"],
};

function stickerEyes(g, x, y, kind) {
  const k = FIXED_COLORS.k;
  const w = FIXED_COLORS.w;
  const red = "#c4405a";
  for (const [ex, side] of [[x + 5, -1], [x + 13, 1]]) {
    if (kind === "joy") {
      px(g, ex - 1, y + 6, 1, 1, k);
      px(g, ex, y + 5, 2, 1, k);
      px(g, ex + 2, y + 6, 1, 1, k);
    } else if (kind === "squint") {
      // > on the left, < on the right
      const a = side < 0 ? ex : ex + 1;
      const b = side < 0 ? ex + 1 : ex;
      px(g, a, y + 4, 1, 1, k);
      px(g, b, y + 5, 1, 1, k);
      px(g, a, y + 6, 1, 1, k);
      px(g, side < 0 ? ex - 1 : ex + 2, y + 4, 1, 1, k);
      px(g, side < 0 ? ex - 1 : ex + 2, y + 6, 1, 1, k);
    } else if (kind === "shut") {
      px(g, ex - 1, y + 5, 1, 1, k);
      px(g, ex, y + 6, 2, 1, k);
      px(g, ex + 2, y + 5, 1, 1, k);
    } else if (kind === "heart") {
      const hx = side < 0 ? ex - 1 : ex;
      px(g, hx, y + 4, 1, 1, red);
      px(g, hx + 2, y + 4, 1, 1, red);
      px(g, hx, y + 5, 3, 1, red);
      px(g, hx + 1, y + 6, 1, 1, red);
      px(g, hx, y + 4, 1, 1, "#e88a9a");
    } else if (kind === "wide") {
      px(g, ex - 1, y + 4, 4, 3, k);
      px(g, ex, y + 3, 2, 5, k);
      px(g, ex, y + 4, 1, 1, w);
      px(g, ex + 1, y + 6, 1, 1, w);
    } else if (kind === "up") {
      px(g, ex, y + 4, 2, 3, k);
      px(g, ex + 1, y + 4, 1, 1, w);
      px(g, ex, y + 6, 1, 1, w);
    } else if (kind === "glasses") {
      px(g, x + 3, y + 4, 14, 1, k);
      px(g, x + 4, y + 5, 5, 2, k);
      px(g, x + 11, y + 5, 5, 2, k);
      px(g, x + 4, y + 5, 2, 1, "#8ab8d8");
      px(g, x + 11, y + 5, 2, 1, "#8ab8d8");
      return;
    } else if (kind === "sad") {
      px(g, ex, y + 5, 2, 2, k);
      px(g, ex + (side < 0 ? 1 : 0), y + 5, 1, 1, w);
      // brows go up in the middle
      px(g, side < 0 ? ex - 1 : ex + 2, y + 4, 1, 1, k);
      px(g, side < 0 ? ex : ex + 1, y + 3, 1, 1, k);
    } else if (kind === "angry") {
      px(g, ex, y + 5, 2, 2, k);
      // brows come down in the middle
      px(g, side < 0 ? ex - 1 : ex + 1, y + 3, 2, 1, k);
      px(g, side < 0 ? ex + 1 : ex - 1, y + 4, 2, 1, k);
    }
  }
}

function stickerMouth(g, x, y, kind) {
  const k = FIXED_COLORS.k;
  const pink = "#c98a7e";
  const w = FIXED_COLORS.w;
  if (kind === "open") {
    px(g, x + 8, y + 8, 4, 2, k);
    px(g, x + 9, y + 9, 2, 1, pink);
  } else if (kind === "big") {
    px(g, x + 8, y + 8, 4, 3, k);
    px(g, x + 7, y + 8, 6, 1, k);
    px(g, x + 9, y + 10, 2, 1, pink);
  } else if (kind === "smile") {
    px(g, x + 8, y + 8, 1, 1, k);
    px(g, x + 9, y + 9, 2, 1, k);
    px(g, x + 11, y + 8, 1, 1, k);
  } else if (kind === "small") {
    px(g, x + 9, y + 9, 2, 1, k);
  } else if (kind === "smirk") {
    px(g, x + 8, y + 9, 3, 1, k);
    px(g, x + 11, y + 8, 1, 1, k);
  } else if (kind === "o") {
    px(g, x + 9, y + 8, 2, 2, k);
  } else if (kind === "frown") {
    px(g, x + 9, y + 8, 2, 1, k);
    px(g, x + 8, y + 9, 1, 1, k);
    px(g, x + 11, y + 9, 1, 1, k);
  } else if (kind === "grr") {
    px(g, x + 7, y + 8, 6, 2, k);
    px(g, x + 8, y + 8, 1, 1, w);
    px(g, x + 11, y + 8, 1, 1, w);
    px(g, x + 9, y + 9, 2, 1, "#a84a4a");
  }
}

function stickerArt(skinId, mood) {
  const c = document.createElement("canvas");
  c.width = 40;
  c.height = 40;
  const g = c.getContext("2d");
  const skin = SKINS[skinId];
  const o = skin.colors.o;
  const w = FIXED_COLORS.w;
  const tear = "#7ab0e0";
  const lean = mood === "think" || mood === "shy" ? 1 : 0;
  const x = PX + lean;
  const y = PY;
  const [eyeKind, mouthKind] = STICKER_FACES[mood];

  drawPal(g, skinId, x, y, "blank", mood === "hi");
  if (mood === "angry") {
    px(g, x + 2, y + 7, 4, 2, "#c4504a");
    px(g, x + 14, y + 7, 4, 2, "#c4504a");
  }
  stickerEyes(g, x, y, eyeKind);
  stickerMouth(g, x, y, mouthKind);

  if (mood === "happy") {
    px(g, 5, 13, 1, 3, w);
    px(g, 4, 14, 3, 1, w);
    px(g, 35, 13, 1, 1, w);
    px(g, 33, 6, 1, 3, "#e8c860");
    px(g, 32, 7, 3, 1, "#e8c860");
    px(g, 4, 4, 1, 3, "#e8c860");
    px(g, 3, 5, 3, 1, "#e8c860");
  }
  if (mood === "love") {
    drawIcon(g, "heart", 30, 3);
    drawIcon(g, "heart", 3, 6);
    px(g, 34, 12, 2, 1, "#c45a6a");
    px(g, 34, 13, 1, 1, "#c45a6a");
  }
  if (mood === "laugh") {
    for (const [tx, ty] of [[x + 2, y + 5], [x + 17, y + 5]]) px(g, tx, ty, 1, 2, tear);
    px(g, 3, 6, 3, 1, "#e8c860");
    px(g, 34, 6, 3, 1, "#e8c860");
    px(g, 4, 3, 1, 2, "#e8c860");
    px(g, 35, 3, 1, 2, "#e8c860");
  }
  if (mood === "hi") {
    const b = skin.colors.b;
    drawGrid(g, [".ooo.", "obbbo", "obbbo", "obbbo", ".obo.", ".obo."], x - 3, y + 1, { o, b });
    px(g, x - 6, y + 1, 1, 2, w);
    px(g, x - 7, y + 3, 1, 2, w);
    px(g, x - 6, y + 5, 1, 1, w);
  }
  if (mood === "cool") {
    px(g, 33, 6, 1, 1, w);
    px(g, 32, 7, 3, 1, w);
    px(g, 33, 8, 1, 1, w);
  }
  if (mood === "wow") {
    for (const ex of [3, 34]) {
      px(g, ex, 3, 2, 6, "#e8c860");
      px(g, ex, 10, 2, 2, "#e8c860");
    }
  }
  if (mood === "party") {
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
    drawIcon(g, "heart", 31, 6);
  }
  if (mood === "think") {
    const q = ["oooo", "o..oo", "...oo", "..oo.", "..o..", ".....", "..o.."];
    q.forEach((row, r) => [...row].forEach((ch, cx) => ch === "o" && px(g, 32 + cx, 2 + r, 1, 1, "#e8c860")));
    px(g, x + 15, y + 11, 3, 2, o);
  }
  if (mood === "sleepy") {
    drawIcon(g, "zzz", 30, 3);
    px(g, x + 11, y + 10, 2, 3, "#a8c8e0");
  }
  if (mood === "sad") {
    px(g, x + 5, y + 7, 1, 3, tear);
    px(g, 26, 4, 11, 3, "#9a9aaa");
    px(g, 28, 3, 6, 1, "#9a9aaa");
    px(g, 27, 7, 9, 1, "#8a8a9a");
    px(g, 28, 9, 1, 2, tear);
    px(g, 31, 10, 1, 2, tear);
    px(g, 34, 9, 1, 2, tear);
  }
  if (mood === "cry") {
    for (const ex of [x + 5, x + 13]) {
      px(g, ex, y + 7, 2, 9, tear);
      px(g, ex, y + 7, 1, 9, "#a8d0f0");
    }
    px(g, x - 2, y + 15, 5, 1, tear);
    px(g, x + 17, y + 15, 5, 1, tear);
    px(g, 3, 8, 1, 2, tear);
    px(g, 36, 6, 1, 2, tear);
  }
  if (mood === "angry") {
    // the cross shaped anger mark, and puffs of steam from the ears
    const red = "#c4302a";
    const mark = [".r.r.", "rr.rr", ".....", "rr.rr", ".r.r."];
    mark.forEach((row, r) => [...row].forEach((ch, cx) => ch === "r" && px(g, 31 + cx, 2 + r, 1, 1, red)));
    for (const [sx, sy] of [[3, 3], [6, 1], [34, 11]]) {
      px(g, sx, sy + 1, 3, 2, "#e8e0d8");
      px(g, sx + 1, sy, 2, 1, "#e8e0d8");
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
