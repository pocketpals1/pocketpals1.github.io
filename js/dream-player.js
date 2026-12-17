// The dream you watch again in the scrapbook. A little film in three parts:
// your Pal falls asleep, the dream in the Hollow Wood with the page told under it, then waking up.
// Drawn on a 120 x 72 canvas that css makes bigger, so it stays pixel art

const DREAM_W = 120;
const DREAM_H = 72;
const DREAM_SLEEP = 3;
const DREAM_STORY = 11;
const DREAM_WAKE = 3;
const DREAM_LENGTH = DREAM_SLEEP + DREAM_STORY + DREAM_WAKE;

// sky top, sky bottom, far hills, near hills, tree colour for every animal's dream
const DREAM_PALETTES = {
  dog:         { top: "#1e1a28", bottom: "#6a5640", far: "#3a3028", near: "#2a2420", tree: "#2e3a26" },
  cat:         { top: "#14121e", bottom: "#4a4468", far: "#2e3040", near: "#22262a", tree: "#263024" },
  waffledeer:  { top: "#3a2418", bottom: "#a8703a", far: "#7a4e28", near: "#5a3a1e", tree: "#6a4420" },
  redfox:      { top: "#100e18", bottom: "#4e3a4e", far: "#2a2230", near: "#1e1a20", tree: "#24221e" },
  raccoon:     { top: "#141a14", bottom: "#4a5e3c", far: "#2a3424", near: "#20261c", tree: "#1e2a1a" },
  snowleopard: { top: "#1e2638", bottom: "#6a7a94", far: "#c8d4e0", near: "#9aa8bc", tree: "#3a4a50" },
  monkey:      { top: "#18221a", bottom: "#5a7038", far: "#34482a", near: "#263820", tree: "#2a4a22" },
};

const DREAM_GLOW = "#f4d870";

// how many lanterns still burn in each page of the story, the wood gets darker and then hope comes back
const DREAM_LANTERNS = [5, 4, 2, 1, 3];

function dreamRandom(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function mixColor(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return "rgb(" + ch(16) + "," + ch(8) + "," + ch(0) + ")";
}

function dreamSky(c, top, bottom, t) {
  for (let y = 0; y < DREAM_H; y += 4) px(c, 0, y, DREAM_W, 4, mixColor(top, bottom, y / DREAM_H));
  for (let i = 0; i < 26; i++) {
    const sx = Math.floor(dreamRandom(i) * DREAM_W);
    const sy = Math.floor(dreamRandom(i + 50) * 34);
    const on = Math.sin(t * 2 + i * 1.7) > -0.3;
    if (on) px(c, sx, sy, 1, 1, i % 5 === 0 ? "#f4ead8" : "#a8a0b8");
  }
}

function dreamMoon(c, x, y) {
  px(c, x + 1, y, 6, 8, "#efe4d0");
  px(c, x, y + 1, 8, 6, "#efe4d0");
  px(c, x + 4, y + 1, 4, 5, "rgba(30,26,40,0.55)");
}

function dreamHills(c, color, base, height, wave, offset) {
  for (let x = 0; x < DREAM_W; x++) {
    const h = Math.round(base + Math.sin((x + offset) * wave) * height + Math.sin((x + offset) * wave * 2.3) * height * 0.4);
    px(c, x, DREAM_H - h, 1, h, color);
  }
}

function dreamTree(c, x, y, color) {
  px(c, x + 3, y + 10, 2, 5, "#2a1e16");
  px(c, x + 2, y, 4, 3, color);
  px(c, x + 1, y + 3, 6, 3, color);
  px(c, x, y + 6, 8, 4, color);
}

function dreamLantern(c, x, y, lit, t, i) {
  px(c, x + 1, y + 4, 1, 10, "#3a2a20");
  px(c, x, y, 3, 4, "#5a4030");
  if (!lit) {
    px(c, x + 1, y + 1, 1, 2, "#2a2420");
    return;
  }
  const flicker = Math.sin(t * 6 + i) > 0.8 ? "#e8b850" : DREAM_GLOW;
  px(c, x - 2, y - 2, 7, 8, "rgba(244,216,112,0.12)");
  px(c, x - 1, y - 1, 5, 6, "rgba(244,216,112,0.18)");
  px(c, x + 1, y + 1, 1, 2, flicker);
}

function dreamFireflies(c, t, count, color) {
  for (let i = 0; i < count; i++) {
    const fx = (dreamRandom(i + 7) * DREAM_W + t * (3 + i % 4)) % DREAM_W;
    const fy = 20 + dreamRandom(i + 90) * 34 + Math.sin(t * 1.5 + i) * 4;
    if (Math.sin(t * 3 + i * 2.1) > -0.2) px(c, fx, fy, 1, 1, color);
  }
}

function dreamSparkle(c, x, y, size, color) {
  px(c, x, y - size, 1, size * 2 + 1, color);
  px(c, x - size, y, size * 2 + 1, 1, color);
}

// the big thing in each animal's dream, drawn on the right side
function dreamSetPiece(c, animal, page, t) {
  const blink = Math.floor(t * 2) % 2;
  if (animal === "dog") {
    px(c, 80, 34, 28, 22, "#5e4430");
    for (let i = 0; i < 16; i++) px(c, 78 + i, 34 - i / 1.2, 32 - i * 2, 1, "#4a2e24");
    px(c, 100, 20, 4, 8, "#4a2e24");
    for (let i = 0; i < 3; i++) {
      const sy = 16 - ((t * 4 + i * 5) % 14);
      px(c, 101 + Math.sin(t + i) * 2, sy, 2, 2, "rgba(200,190,180," + (0.5 - i * 0.12) + ")");
    }
    px(c, 84, 40, 6, 5, DREAM_GLOW);
    px(c, 98, 40, 6, 5, page >= 2 && blink ? "#e8b850" : DREAM_GLOW);
    const open = Math.min(1, Math.max(0, (t - 5) / 2));
    px(c, 91, 46, 6, 10, "#2a1e16");
    if (open > 0) px(c, 91, 46, Math.round(6 * open), 10, "rgba(244,216,112,0.8)");
    return;
  }
  if (animal === "cat") {
    for (let i = 0; i < 12; i++) {
      const lit = i < [12, 12, 9, 4, 6][page - 1];
      const lx = 70 + i * 4, ly = 34 + Math.sin(i * 0.9) * 2;
      px(c, lx, ly, 1, 2, lit && Math.sin(t * 3 + i) > -0.6 ? DREAM_GLOW : "#3a3440");
    }
    px(c, 92, 44, 16, 12, "#4a3a30");
    px(c, 96, 48, 5, 4, page >= 5 ? DREAM_GLOW : "#2a2420");
    return;
  }
  if (animal === "waffledeer") {
    for (const tx of [76, 92, 106]) {
      px(c, tx + 3, 38, 3, 18, "#5a3414");
      px(c, tx - 2, 30, 13, 9, "#c8904a");
      for (let gx = 0; gx < 13; gx += 3) px(c, tx - 2 + gx, 30, 1, 9, "#a8703a");
      for (let gy = 0; gy < 9; gy += 3) px(c, tx - 2, 30 + gy, 13, 1, "#a8703a");
      const drip = (t * 6 + tx) % 16;
      px(c, tx + 4, 39 + drip, 1, 2, "#e8a840");
    }
    for (let i = 0; i < 4; i++) px(c, 84 + i * 8, 24 - ((t * 5 + i * 3) % 10), 1, 2, "rgba(244,234,216,0.4)");
    return;
  }
  if (animal === "redfox") {
    const spin = Math.abs(Math.cos(t * 2));
    const cw = Math.max(1, Math.round(6 * spin));
    px(c, 84 - cw / 2, 28 + Math.sin(t) * 2, cw, 6, "#e8c860");
    px(c, 94, 36 + Math.sin(t * 0.8) * 2, 12, 9, "#d8c890");
    px(c, 96, 38 + Math.sin(t * 0.8) * 2, 7, 1, "#8a5a3a");
    px(c, 99, 40 + Math.sin(t * 0.8) * 2, 1, 4, "#c84a2a");
    const fx = 106 + Math.sin(t * 1.2) * 3, fy = 20 + ((t * 3) % 30);
    px(c, fx, fy, 1, 6, "#e8dcc8");
    px(c, fx - 1, fy + 1, 1, 4, "#c8b8a0");
    return;
  }
  if (animal === "raccoon") {
    px(c, 86, 20, 20, 36, "#4a3220");
    px(c, 82, 16, 28, 8, "#2e3a24");
    px(c, 92, 34, 8, 10, "#1a1410");
    for (let i = 0; i < 5; i++) {
      if (Math.sin(t * 4 + i * 2) > 0.4) px(c, 88 + dreamRandom(i) * 16, 26 + dreamRandom(i + 3) * 24, 1, 1, "#f4ead8");
    }
    px(c, 74, 50, 8, 6, "#5a3e24");
    if (page >= 3) {
      const glow = 0.3 + Math.sin(t * 2) * 0.2;
      px(c, 72, 46, 12, 4, "rgba(244,216,112," + glow + ")");
      if (page >= 4) px(c, 77, 48, 2, 2, DREAM_GLOW);
    }
    return;
  }
  if (animal === "snowleopard") {
    for (let y = 14; y < 58; y++) {
      const half = Math.round((y - 14) * 0.75);
      px(c, 93 - half, y, half * 2 + 1, 1, y < 24 ? "#f4f4f8" : "#b8c4d4");
      if (y >= 24) px(c, 93, y, half + 1, 1, "#a8b4c8");
    }
    const flame = [1, 1, 1, 0.6, 0.3][page - 1];
    px(c, 92, 4, 2, 10, "#3a3440");
    px(c, 90, 0, 6, 5, "#5a4a3a");
    px(c, 92, 1, 2, 3, flame > 0.5 || Math.sin(t * 5) > 0 ? DREAM_GLOW : "#8a6a30");
    px(c, 86, 0, 14, 9, "rgba(244,216,112," + 0.12 * flame + ")");
    return;
  }
  if (animal === "monkey") {
    for (const tx of [74, 104]) {
      px(c, tx, 20, 4, 36, "#4a3220");
      px(c, tx - 6, 14, 16, 8, "#3a5a2a");
    }
    px(c, 78, 22, 26, 1, "#5e4430");
    for (let i = 0; i < 3; i++) {
      const lt = (t * 0.6 + i / 3) % 1;
      const lx = 78 + lt * 26, ly = 26 + Math.sin(lt * Math.PI) * -8 + i * 6;
      px(c, lx, ly, 5, 3, "#ece4d8");
      px(c, lx + 2, ly + 1, 1, 1, "#c84a2a");
    }
  }
}

function dreamCaption(text) {
  const box = $("dream-caption");
  if (!box || box.dataset.text === text) return;
  box.dataset.text = text;
  box.classList.remove("show");
  setTimeout(() => {
    box.textContent = text;
    box.classList.add("show");
  }, 250);
}

function splitSentences(text) {
  const parts = text.match(/[^.!?]+[.!?]+['"]?|[^.!?]+$/g) || [text];
  return parts.map(s => s.trim()).filter(Boolean);
}

// draws one moment of the dream. animal: whose story, page: 1 to 5, t: seconds since it started
function drawDreamFilm(c, animal, page, t) {
  const pal = DREAM_PALETTES[animal] || DREAM_PALETTES.dog;
  c.clearRect(0, 0, DREAM_W, DREAM_H);

  if (t < DREAM_SLEEP) {
    dreamSky(c, "#141220", "#2a2438", t);
    dreamMoon(c, 98, 8);
    const bob = Math.round(Math.sin(t * 2) * 1.5);
    for (const [cx, cw, ch] of [[34, 12, 6], [42, 16, 9], [56, 14, 8], [68, 16, 7], [36, 50, 4]]) {
      px(c, cx + 1, 58 - ch + bob, cw - 2, 1, "#d8d0e4");
      px(c, cx, 59 - ch + bob, cw, ch, "#c8c0d8");
    }
    px(c, 36, 58 + bob, 50, 2, "#a8a0bc");
    drawPal(c, state.pet.skin, 50, 34 + bob, "sleep", false, state.pet.outfit || {}, activeDye());
    for (let i = 0; i < 3; i++) {
      const zt = (t * 0.8 + i * 0.4) % 1.2;
      const zx = 72 + zt * 10 + i * 2, zy = 30 - zt * 16;
      drawSmallZ(c, zx, zy, "rgba(244,234,216," + (1 - zt / 1.2) + ")");
    }
    if (t > DREAM_SLEEP - 1) fadeTo(c, "#e8dcf0", (t - (DREAM_SLEEP - 1)));
    return;
  }

  const st = t - DREAM_SLEEP;
  if (st < DREAM_STORY) {
    dreamSky(c, pal.top, pal.bottom, t);
    if (animal !== "waffledeer") dreamMoon(c, 14, 6);
    const drift = st * 2;
    dreamHills(c, pal.far, 22, 4, 0.06, drift * 0.3);
    for (let i = 0; i < 7; i++) {
      const tx = ((i * 22 - drift * 0.6) % 154 + 154) % 154 - 16;
      dreamTree(c, tx, 34 + (i % 2) * 3, pal.tree);
    }
    // near the end one more lantern lights up, with a little burst
    const lit = (DREAM_LANTERNS[page - 1] || 3) + (st > 7 ? 1 : 0);
    for (let i = 0; i < 5; i++) dreamLantern(c, 6 + i * 13, 42 - (i % 2) * 2, i < lit, t, i);
    const burst = st - 7;
    if (burst > 0 && burst < 1.5 && lit <= 5) {
      const lx = 6 + (lit - 1) * 13 + 1, ly = 43 - ((lit - 1) % 2) * 2;
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + burst;
        dreamSparkle(c, lx + Math.cos(a) * burst * 8, ly + Math.sin(a) * burst * 6, 1, "rgba(244,216,112," + (1 - burst / 1.5) + ")");
      }
    }
    dreamSetPiece(c, animal, page, st);
    dreamHills(c, pal.near, 10, 2, 0.09, drift);

    // the animal walks in from the left, stops in the middle and looks around
    const walk = Math.min(1, st / 4);
    const ax = -22 + walk * 54;
    const hop = walk < 1 ? Math.abs(Math.sin(st * 6)) * 2 : 0;
    const look = walk >= 1 && Math.floor(st / 1.5) % 2 === 1;
    const face = st > DREAM_STORY - 3 ? "happy" : walk < 1 ? "normal" : Math.floor(st * 2) % 7 === 0 ? "blink" : "normal";
    drawPal(c, animal, ax, 42 - hop, face, look);

    dreamFireflies(c, t, 10, animal === "snowleopard" ? "#f4f4f8" : DREAM_GLOW);
    if (animal === "snowleopard") {
      for (let i = 0; i < 24; i++) {
        const fx = (dreamRandom(i) * DREAM_W + Math.sin(t + i) * 3) % DREAM_W;
        px(c, fx, (dreamRandom(i + 40) * DREAM_H + t * (6 + i % 5)) % DREAM_H, 1, 1, "#f4f4f8");
      }
    }
    // soft dreamy edges
    for (let i = 0; i < 4; i++) {
      const a = 0.22 - i * 0.05;
      px(c, 0, i, DREAM_W, 1, "rgba(232,220,240," + a + ")");
      px(c, 0, DREAM_H - 1 - i, DREAM_W, 1, "rgba(232,220,240," + a + ")");
      px(c, i, 0, 1, DREAM_H, "rgba(232,220,240," + a + ")");
      px(c, DREAM_W - 1 - i, 0, 1, DREAM_H, "rgba(232,220,240," + a + ")");
    }
    if (st < 1) fadeTo(c, "#e8dcf0", 1 - st);
    if (st > DREAM_STORY - 1) fadeTo(c, "#f4ead8", st - (DREAM_STORY - 1));
    return;
  }

  const wt = t - DREAM_SLEEP - DREAM_STORY;
  px(c, 0, 0, DREAM_W, DREAM_H, "#3a2e28");
  px(c, 0, 52, DREAM_W, 20, "#5a4636");
  px(c, 14, 10, 22, 18, "#2a2438");
  px(c, 24, 10, 2, 18, "#5a4636");
  px(c, 14, 18, 22, 2, "#5a4636");
  px(c, 30, 40, 60, 14, "#6a4a5a");
  px(c, 30, 38, 14, 6, "#efe4d0");
  drawPal(c, state.pet.skin, 50, 30, wt < 1 ? "sleep" : wt < 1.4 ? "blink" : "happy", false, state.pet.outfit || {}, activeDye());
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + wt;
    const r = 14 + wt * 6;
    if (Math.sin(wt * 5 + i) > 0) dreamSparkle(c, 60 + Math.cos(a) * r, 36 + Math.sin(a) * r * 0.6, 1, DREAM_GLOW);
  }
  if (wt > 1.2) {
    const pt = Math.min(1, (wt - 1.2) / 1.2);
    const pxx = 86 + Math.sin(wt * 3) * 3, pyy = 6 + pt * 22;
    px(c, pxx, pyy, 10, 12, "#efe4d0");
    px(c, pxx + 2, pyy + 3, 6, 1, "#8a6a50");
    px(c, pxx + 2, pyy + 6, 5, 1, "#8a6a50");
  }
  if (wt < 1) fadeTo(c, "#f4ead8", 1 - wt);
}

function fadeTo(c, color, amount) {
  c.globalAlpha = Math.max(0, Math.min(1, amount));
  px(c, 0, 0, DREAM_W, DREAM_H, color);
  c.globalAlpha = 1;
}

function drawSmallZ(c, x, y, color) {
  px(c, x, y, 4, 1, color);
  px(c, x + 2, y + 1, 1, 1, color);
  px(c, x + 1, y + 2, 1, 1, color);
  px(c, x, y + 3, 4, 1, color);
}

// what the caption under the film says at time t
function dreamCaptionAt(animal, page, t) {
  const name = state.pet.name;
  if (t < DREAM_SLEEP) return name + " curls up and falls asleep...";
  const st = t - DREAM_SLEEP;
  if (st < DREAM_STORY) {
    const lines = splitSentences(STORIES[animal][page - 1]);
    const each = (DREAM_STORY - 0.5) / lines.length;
    return lines[Math.min(lines.length - 1, Math.floor(st / each))];
  }
  return "..." + name + " wakes up and remembers page " + page + ".";
}
