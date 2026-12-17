// Little films that play now and then, like the dreams in the scrapbook.
// When you get somewhere for the first time (and sometimes after that) and when you finish something big:
// all daily quests, a new level, a new animal from a code, a new room or building.
// Same 120 x 72 canvas as the dreams. Every film you've seen can be watched again in the scrapbook

const FILMS_SEEN_KEY = "pocket-pals-films";
const FILMS_OFF_KEY = "pocket-pals-films-off";
// after the first visit an arrival film plays 1 time in 4, and not more often than every 8 minutes
const ARRIVAL_CHANCE = 0.25;
const ARRIVAL_PAUSE = 8 * 60 * 1000;

function filmPal(c, x, y, face = "normal", flip = false) {
  drawPal(c, state.pet.skin, x, y, face, flip, state.pet.outfit || {}, activeDye());
}

function filmSky(c, top, bottom, upTo = DREAM_H) {
  for (let y = 0; y < upTo; y += 4) px(c, 0, y, DREAM_W, Math.min(4, upTo - y), mixColor(top, bottom, y / upTo));
}

function filmFrame(c) {
  for (let i = 0; i < 3; i++) {
    const a = 0.18 - i * 0.05;
    px(c, 0, i, DREAM_W, 1, "rgba(20,12,8," + a + ")");
    px(c, 0, DREAM_H - 1 - i, DREAM_W, 1, "rgba(20,12,8," + a + ")");
    px(c, i, 0, 1, DREAM_H, "rgba(20,12,8," + a + ")");
    px(c, DREAM_W - 1 - i, 0, 1, DREAM_H, "rgba(20,12,8," + a + ")");
  }
}

function filmFades(c, t, length) {
  if (t < 0.6) fadeTo(c, "#1e1612", 1 - t / 0.6);
  if (t > length - 0.6) fadeTo(c, "#1e1612", (t - (length - 0.6)) / 0.6);
}

function walkHop(t, speed = 6) {
  return Math.abs(Math.sin(t * speed)) * 2;
}

function filmHeart(c, x, y, color = "#d8584a") {
  px(c, x, y, 2, 1, color);
  px(c, x + 3, y, 2, 1, color);
  px(c, x - 1, y + 1, 7, 2, color);
  px(c, x, y + 3, 5, 1, color);
  px(c, x + 1, y + 4, 3, 1, color);
  px(c, x + 2, y + 5, 1, 1, color);
}

function filmBurst(c, x, y, k, color = DREAM_GLOW, count = 8, reach = 16) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    dreamSparkle(c, x + Math.cos(a) * k * reach, y + Math.sin(a) * k * reach * 0.7, k < 0.5 ? 2 : 1, color);
  }
}

function filmConfetti(c, t, from) {
  const colors = ["#d8584a", "#e8c860", "#7aa860", "#6a8ac8", "#c87ab8"];
  for (let i = 0; i < 30; i++) {
    const ct = t - from - dreamRandom(i) * 0.6;
    if (ct < 0) continue;
    const x = (dreamRandom(i + 20) * DREAM_W + Math.sin(ct * 3 + i) * 4) % DREAM_W;
    const y = -4 + ct * (18 + (i % 5) * 4);
    if (y < DREAM_H) px(c, x, y, i % 3 ? 2 : 1, 1 + (Math.floor(ct * 6 + i) % 2), colors[i % colors.length]);
  }
}

function filmSnow(c, t, count = 30) {
  for (let i = 0; i < count; i++) {
    const x = (dreamRandom(i) * DREAM_W + Math.sin(t + i) * 3) % DREAM_W;
    px(c, x, (dreamRandom(i + 40) * DREAM_H + t * (5 + i % 4)) % DREAM_H, 1, 1, "#f4f4f8");
  }
}

function filmBubble(c, x, y, r) {
  px(c, x - r + 1, y - r, r * 2 - 1, 1, "rgba(220,230,244,0.7)");
  px(c, x - r + 1, y + r, r * 2 - 1, 1, "rgba(220,230,244,0.7)");
  px(c, x - r, y - r + 1, 1, r * 2 - 1, "rgba(220,230,244,0.7)");
  px(c, x + r, y - r + 1, 1, r * 2 - 1, "rgba(220,230,244,0.7)");
  px(c, x - r + 1, y - r + 1, 1, 1, "#f4f4f8");
}

// ---------- arriving somewhere ----------

function filmPark(c, t) {
  filmSky(c, "#5a7a94", "#c8b890", 44);
  px(c, 0, 44, DREAM_W, 28, "#4e6a36");
  px(c, 0, 44, DREAM_W, 2, "#6a8a44");
  // pond with ducks that take off when the Pal runs in
  px(c, 70, 52, 42, 10, "#3a5a6e");
  px(c, 72, 51, 38, 1, "#4a6e84");
  for (let i = 0; i < 3; i++) {
    const fly = Math.max(0, t - 2.4 - i * 0.25);
    const dx = 78 + i * 10 + fly * 14, dy = 50 - fly * fly * 6;
    const flap = fly > 0 && Math.floor(t * 8 + i) % 2;
    px(c, dx, dy, 5, 3, "#efe4d0");
    px(c, dx + 4, dy - 2, 2, 2, "#3a6a3a");
    px(c, dx + 6, dy - 1, 1, 1, "#e8a840");
    if (fly > 0) px(c, dx + 1, dy - (flap ? 2 : -1), 3, 1, "#d8cfc4");
  }
  // gate swings open
  const open = Math.min(1, Math.max(0, (t - 0.6) / 0.8));
  for (let x = 4; x < 120; x += 6) if (x < 24 || x > 46) px(c, x, 40, 2, 10, "#7a5a3a");
  px(c, 0, 42, 24, 1, "#7a5a3a");
  px(c, 47, 42, 73, 1, "#7a5a3a");
  px(c, 24, 36, 2, 16, "#5a3e24");
  px(c, 45, 36, 2, 16, "#5a3e24");
  const gw = Math.round(9 * (1 - open)) + 1;
  px(c, 26, 40, gw, 10, "#8a6a44");
  px(c, 45 - gw, 40, gw, 10, "#8a6a44");
  // kite going up
  const kt = Math.max(0, t - 3);
  if (kt > 0) {
    const kx = 30 + kt * 6 + Math.sin(t * 2) * 2, ky = 34 - kt * 6;
    px(c, kx, ky, 4, 4, "#d8584a");
    px(c, kx + 1, ky - 1, 2, 6, "#d8584a");
    for (let i = 0; i < 6; i++) px(c, kx + 2 - i, ky + 5 + i * 2, 1, 1, "#efe4d0");
  }
  const run = Math.min(1, Math.max(0, (t - 1) / 2));
  filmPal(c, -20 + run * 70, 40 - (run < 1 ? walkHop(t, 8) : 0), run < 1 ? "normal" : "happy");
}

function filmMarket(c, t) {
  filmSky(c, "#6a7a8a", "#c8b890", 30);
  px(c, 0, 14, DREAM_W, 46, "#8a6a52");
  px(c, 0, 12, DREAM_W, 4, "#5a4636");
  px(c, 30, 4, 60, 9, "#3a2c26");
  for (let i = 0; i < 9; i++) px(c, 34 + i * 6, 7, 4, 3, i % 2 ? "#e8c860" : "#d8584a");
  // stripy awning
  for (let i = 0; i < 20; i++) px(c, i * 6, 16, 6, 4, i % 2 ? "#efe4d0" : "#7a3a30");
  px(c, 8, 26, 26, 18, "#4a6a74");
  px(c, 86, 26, 26, 18, "#4a6a74");
  px(c, 10, 34, 22, 1, "#8a6a52");
  px(c, 88, 34, 22, 1, "#8a6a52");
  // sliding doors
  const open = Math.min(1, Math.max(0, (t - 1.6) / 0.6)) * (t > 4.6 ? Math.max(0, 1 - (t - 4.6) / 0.6) : 1);
  px(c, 44, 22, 32, 38, "#2a2420");
  px(c, 46, 24, 28, 36, "#e8dcc0");
  const dw = Math.round(14 - open * 12);
  px(c, 46, 24, dw, 36, "#6a9aa4");
  px(c, 74 - dw, 24, dw, 36, "#6a9aa4");
  px(c, 46 + 2, 26, 1, 10, "rgba(244,244,248,0.6)");
  if (open > 0.5) for (let i = 0; i < 4; i++) dreamSparkle(c, 50 + i * 6, 30 + Math.sin(t * 3 + i) * 6, 1, "rgba(244,244,248,0.7)");
  px(c, 0, 60, DREAM_W, 12, "#6a5a4a");
  px(c, 0, 60, DREAM_W, 1, "#8a7a6a");
  // walks up, grabs a trolley, rolls in
  const walk = Math.min(1, t / 1.6);
  let x = -20 + walk * 30;
  const roll = Math.max(0, t - 2.4);
  x += roll * 14;
  const tx = 18 + Math.max(0, roll * 14);
  const inside = x > 46 && t > 4.2;
  if (!inside) {
    px(c, tx + 12, 46, 16, 8, "#a8b4c0");
    for (let i = 0; i < 4; i++) px(c, tx + 13 + i * 4, 47, 1, 6, "#6a7a8a");
    px(c, tx + 12, 54, 16, 1, "#6a7a8a");
    px(c, tx + 14, 56, 2, 2, "#2a2420");
    px(c, tx + 25, 56, 2, 2, "#2a2420");
    px(c, tx + 10, 44, 3, 1, "#d8584a");
    filmPal(c, Math.min(x, tx - 8), 42 - (walk < 1 || roll > 0 ? walkHop(t) : 0), roll > 0 ? "happy" : "normal");
  }
}

function filmCafe(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#5a3e30");
  for (let x = 0; x < DREAM_W; x += 8) px(c, x, 0, 1, 40, "#4e3628");
  px(c, 0, 40, DREAM_W, 32, "#3a2a22");
  for (let x = 0; x < DREAM_W; x += 12) px(c, x, 40, 1, 32, "#2e221c");
  // counter with a cake stand
  px(c, 60, 36, 60, 20, "#7a5238");
  px(c, 58, 34, 62, 3, "#a87a50");
  px(c, 74, 26, 16, 2, "#efe4d0");
  px(c, 81, 28, 2, 6, "#efe4d0");
  px(c, 76, 18, 12, 8, "#c8906a");
  px(c, 76, 18, 12, 2, "#efe4d0");
  px(c, 81, 15, 2, 3, "#d8584a");
  // cup with steam curls
  px(c, 98, 28, 8, 6, "#efe4d0");
  px(c, 106, 29, 2, 3, "#efe4d0");
  for (let i = 0; i < 4; i++) {
    const st = (t * 0.8 + i * 0.25) % 1;
    px(c, 100 + Math.sin(st * 6 + i) * 2, 26 - st * 14, 1, 2, "rgba(244,234,216," + (0.7 - st * 0.7) + ")");
  }
  // door with a little bell
  px(c, 6, 10, 22, 30, "#2a1e16");
  const open = Math.min(1, Math.max(0, (t - 0.8) / 0.5));
  px(c, 8, 12, 18, 28, "#c8b890");
  px(c, 8, 12, Math.round(18 * (1 - open)), 28, "#6a4a32");
  const ring = t > 0.8 && t < 2 ? Math.sin(t * 30) * 2 : 0;
  px(c, 16 + ring, 4, 3, 3, "#e8c860");
  px(c, 17, 2, 1, 2, "#5a4636");
  if (t > 0.8 && t < 2) {
    dreamSparkle(c, 12, 4, 1, DREAM_GLOW);
    dreamSparkle(c, 24, 6, 1, DREAM_GLOW);
  }
  const walk = Math.min(1, Math.max(0, (t - 1.2) / 1.8));
  filmPal(c, 8 + walk * 34, 42 - (walk < 1 && walk > 0 ? walkHop(t) : 0), t > 3.4 ? "yum" : "normal");
  if (t > 3.6) {
    const h = t - 3.6;
    for (let i = 0; i < 2; i++) filmHeart(c, 50 + i * 8, 36 - h * 8 - i * 3, "rgba(216,88,74," + Math.max(0, 1 - h / 2) + ")");
  }
}

function filmSalon(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#6a4a5a");
  for (let x = 0; x < DREAM_W; x += 10) px(c, x, 0, 5, 44, "#74526a");
  px(c, 0, 44, DREAM_W, 28, "#4a3440");
  for (let x = 0; x < DREAM_W; x += 8) px(c, x + ((Math.floor(x / 8) % 2) * 4), 44, 4, 28, "#544050");
  // mirror
  px(c, 82, 8, 28, 34, "#c8a050");
  px(c, 84, 10, 24, 30, "#a8b8c8");
  px(c, 86, 12, 3, 10, "rgba(244,244,248,0.6)");
  if (Math.sin(t * 4) > 0.7) dreamSparkle(c, 104, 14, 2, "#f4f4f8");
  // the dryer comes down, fur puffs up
  const down = Math.min(1, Math.max(0, (t - 0.8) / 0.8));
  const puff = Math.min(1, Math.max(0, (t - 2) / 1.2)) * (t > 4 ? Math.max(0.4, 1 - (t - 4)) : 1);
  const px0 = 36, py0 = 40;
  if (puff > 0) {
    const colors = dyedColors(SKINS[state.pet.skin].colors, activeDye());
    const rx = 11 + puff * 6, ry = 8 + puff * 5;
    const cx = px0 + 10, cy = py0 + 8;
    for (const [grow, color] of [[1, colors.o], [0, colors.b]]) {
      for (let dy = -ry - grow; dy <= ry + grow; dy++) {
        const k = 1 - (dy / (ry + grow)) ** 2;
        if (k <= 0) continue;
        const half = Math.round((rx + grow) * Math.sqrt(k) + Math.sin(dy * 1.3 + t * 4) * 1.2);
        px(c, cx - half, cy + dy, half * 2, 1, color);
      }
    }
  }
  filmPal(c, px0, py0, puff > 0.6 ? "happy" : "blink");
  const dy = -14 + down * 36;
  if (t < 4.2) {
    px(c, px0 + 9, 0, 2, Math.max(0, dy + 4), "#3a2c26");
    px(c, px0 + 2, dy + 4, 16, 8, "#d8a8c0");
    px(c, px0, dy + 10, 20, 3, "#b88aa0");
    for (let i = 0; i < 3; i++) if (down >= 1 && Math.floor(t * 8 + i) % 2) px(c, px0 + 4 + i * 6, dy + 14, 1, 2, "rgba(244,234,216,0.6)");
  }
  for (let i = 0; i < 8; i++) {
    const bt = (t * 0.5 + dreamRandom(i)) % 1;
    filmBubble(c, 10 + dreamRandom(i + 9) * 100 + Math.sin(t * 2 + i) * 3, 66 - bt * 66, 1 + (i % 3));
  }
}

function filmLibrary(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#3a2c26");
  const bookColors = ["#7a3a30", "#3a5a4a", "#4a4a6a", "#8a6a3a", "#5a3a4a", "#3a4a5a"];
  for (const sx of [4, 64]) {
    px(c, sx, 4, 52, 54, "#5a3e24");
    for (let row = 0; row < 4; row++) {
      px(c, sx + 2, 16 + row * 13, 48, 2, "#7a5a3a");
      for (let b = 0; b < 12; b++) {
        if (sx === 64 && row === 1 && b === 5) continue;
        const h = 8 + (b * 7 + row) % 3;
        px(c, sx + 3 + b * 4, 16 + row * 13 - h, 3, h, bookColors[(b + row * 2 + sx) % bookColors.length]);
      }
    }
  }
  px(c, 0, 58, DREAM_W, 14, "#4e3a2c");
  // owl on top
  const blink = Math.floor(t * 1.5) % 4 === 0;
  px(c, 98, -1, 10, 6, "#8a6a4a");
  px(c, 100, 0, 2, 2, blink ? "#5a4030" : "#e8c860");
  px(c, 104, 0, 2, 2, blink ? "#5a4030" : "#e8c860");
  // one book slides out and flies, pages flapping, then lands open in front of the Pal
  const out = Math.min(1, Math.max(0, (t - 1) / 0.6));
  const fly = Math.max(0, t - 1.6);
  let bx = 84, by = 21;
  if (fly <= 0) {
    px(c, bx + Math.round(out * 2), by, 3, 9, "#c84a2a");
  } else {
    const k = Math.min(1, fly / 2.2);
    bx = 84 - k * 44 + Math.sin(fly * 3) * 4;
    by = 21 + Math.sin(k * Math.PI) * -10 + k * 18;
    const flap = k < 1 ? Math.floor(fly * 8) % 2 : 0;
    px(c, bx, by, 5, 4, "#c84a2a");
    px(c, bx + 5, by, 5, 4, "#c84a2a");
    px(c, bx + 1, by - (flap ? 2 : 0), 4, 3, "#efe4d0");
    px(c, bx + 5, by - (flap ? 2 : 0), 4, 3, "#efe4d0");
    if (k >= 1) {
      for (let i = 0; i < 3; i++) px(c, bx + 2 + (i % 2) * 4, by + 1 + i, 2, 1, "#8a6a50");
      const glow = 0.15 + Math.sin(t * 3) * 0.08;
      px(c, bx - 3, by - 4, 16, 10, "rgba(244,216,112," + glow + ")");
    }
  }
  const walk = Math.min(1, t / 1.2);
  filmPal(c, -20 + walk * 36, 42 - (walk < 1 ? walkHop(t) : 0), t > 4 ? "happy" : fly > 0 ? "normal" : "blink");
}

function filmPond(c, t) {
  const winter = typeof weatherNow === "function" && weatherNow() === "snow";
  filmSky(c, winter ? "#8a98a8" : "#6a8aa4", winter ? "#d8dce4" : "#d8c890", 34);
  px(c, 0, 30, DREAM_W, 42, winter ? "#c8d4e0" : "#5a7a42");
  px(c, 8, 38, 104, 28, winter ? "#a8c0d8" : "#3e6274");
  px(c, 12, 36, 96, 2, winter ? "#b8ccdc" : "#4e7488");
  // willow
  px(c, 104, 8, 5, 30, "#4a3220");
  for (let i = 0; i < 9; i++) {
    const sway = Math.sin(t * 1.4 + i) * 1.5;
    px(c, 92 + i * 3 + sway, 6 + (i % 3), 2, 18 + (i % 4) * 3, winter ? "#8a9a8a" : "#5a7a3a");
  }
  if (winter) {
    // the Pal slides across the ice
    const k = Math.min(1, t / 3.4);
    const x = -20 + k * 80;
    filmPal(c, x, 34, k > 0.3 ? "happy" : "normal");
    for (let i = 0; i < 4; i++) px(c, x - 4 - i * 6, 51, 4, 1, "rgba(244,244,248," + (0.6 - i * 0.12) + ")");
    filmSnow(c, t);
    return;
  }
  const pads = [[22, 50], [42, 56], [62, 50], [82, 56]];
  for (const [lx, ly] of pads) {
    px(c, lx, ly, 10, 3, "#5a8a42");
    px(c, lx + 4, ly, 2, 1, "#3e6274");
  }
  // a frog hops from pad to pad
  const hop = Math.min(3, Math.max(0, (t - 1.2) / 0.8));
  const i = Math.min(2, Math.floor(hop));
  const k = hop - i;
  const [ax, ay] = pads[i], [bx, by] = pads[Math.min(3, i + 1)];
  const fx = ax + (bx - ax) * k + 2, fy = ay + (by - ay) * k - 4 - Math.sin(k * Math.PI) * 8;
  px(c, fx, fy, 6, 4, "#6a9a3a");
  px(c, fx, fy - 1, 2, 1, "#e8dc8a");
  px(c, fx + 4, fy - 1, 2, 1, "#e8dc8a");
  for (let n = 0; n < 4; n++) {
    const land = (t - 1.2 - n * 0.8);
    if (land > 0 && land < 1.2) {
      const [rx, ry] = pads[Math.min(3, n)];
      const r = Math.round(land * 8);
      px(c, rx + 5 - r, ry + 3, r * 2, 1, "rgba(200,220,232," + (0.8 - land * 0.6) + ")");
    }
  }
  filmPal(c, 4, 26, t > 3.6 ? "happy" : "normal");
  if (t > 3.6) filmHeart(c, 18, 18 - (t - 3.6) * 4);
}

function filmBoutique(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#2a1e22");
  // catwalk
  px(c, 20, 50, 80, 22, "#6a4a3a");
  px(c, 20, 50, 80, 2, "#a87a50");
  for (let i = 0; i < 6; i++) px(c, 24 + i * 14, 54, 2, 2, i % 2 ? "#e8c860" : "#c8a050");
  // spotlight
  const on = Math.min(1, Math.max(0, (t - 1.6) / 0.4));
  if (on > 0) {
    for (let y = 0; y < 52; y += 2) {
      const half = 4 + y * 0.35;
      px(c, 60 - half, y, half * 2, 2, "rgba(244,234,200," + 0.12 * on + ")");
    }
    px(c, 44, 58, 32, 4, "rgba(244,234,200," + 0.25 * on + ")");
  }
  const twirl = t > 2.2 && t < 4 ? Math.floor(t * 5) % 2 === 1 : false;
  filmPal(c, 50, 38, t > 2.2 ? "happy" : "normal", twirl);
  if (t > 2.4) for (let i = 0; i < 6; i++) {
    if (Math.sin(t * 5 + i * 2) > 0.3) dreamSparkle(c, 40 + dreamRandom(i) * 40, 24 + dreamRandom(i + 5) * 26, 1, "#f4ead8");
  }
  // red curtains part
  const open = Math.min(1, Math.max(0, (t - 0.6) / 1.2));
  const cw = Math.round(60 - open * 46);
  for (let x = 0; x < cw; x += 4) {
    px(c, x, 0, 4, DREAM_H, x % 8 ? "#8a2a2a" : "#a83a36");
    px(c, DREAM_W - x - 4, 0, 4, DREAM_H, x % 8 ? "#8a2a2a" : "#a83a36");
  }
  px(c, 0, 0, DREAM_W, 5, "#c8a050");
  for (let x = 0; x < DREAM_W; x += 6) px(c, x + 2, 5, 2, 2, "#c8a050");
}

function filmVet(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#a8b8a8");
  px(c, 0, 30, DREAM_W, 2, "#8a9a8a");
  px(c, 0, 50, DREAM_W, 22, "#d8d0c0");
  for (let x = 0; x < DREAM_W; x += 10) px(c, x, 50, 1, 22, "#c0b8a8");
  // red cross sign
  px(c, 54, 8, 14, 14, "#efe4d0");
  px(c, 59, 10, 4, 10, "#c84a2a");
  px(c, 56, 13, 10, 4, "#c84a2a");
  // door the Pal peeks out of
  px(c, 4, 14, 24, 36, "#6a4a32");
  px(c, 6, 16, 20, 34, "#3a2a22");
  const walk = Math.min(1, Math.max(0, (t - 2.6) / 1.2));
  const palX = 6 + walk * 30;
  // the kind nurse goat with a lollipop
  const nx = 84;
  px(c, nx, 26, 16, 24, "#efe4d0");
  px(c, nx + 2, 16, 12, 11, "#d8cfc4");
  px(c, nx, 14, 3, 4, "#8a7a6a");
  px(c, nx + 13, 14, 3, 4, "#8a7a6a");
  px(c, nx + 4, 20, 2, 2, "#2a1e16");
  px(c, nx + 10, 20, 2, 2, "#2a1e16");
  px(c, nx + 6, 9, 4, 2, "#efe4d0");
  px(c, nx + 7, 8, 2, 4, "#c84a2a");
  const give = Math.min(1, Math.max(0, (t - 2) / 0.6));
  const lx = nx - 2 - give * 20 - walk * 4;
  px(c, lx, 34, 8, 1, "#efe4d0");
  px(c, lx - 4, 31, 5, 5, "#d8584a");
  px(c, lx - 3, 32, 2, 1, "#f4d870");
  filmPal(c, palX, 34 - (walk > 0 && walk < 1 ? walkHop(t) : 0), t < 2.2 ? "sad" : t < 2.6 ? "blink" : "happy");
  if (t > 3.8) filmHeart(c, palX + 20, 28 - (t - 3.8) * 6);
}

function filmXmas(c, t) {
  filmSky(c, "#141a2a", "#3a3448", 50);
  px(c, 0, 50, DREAM_W, 22, "#d8dce4");
  px(c, 0, 50, DREAM_W, 1, "#f4f4f8");
  // stalls on the sides
  for (const sx of [2, 92]) {
    px(c, sx, 30, 26, 20, "#6a4a32");
    for (let i = 0; i < 6; i++) px(c, sx - 1 + i * 5, 26, 5, 5, i % 2 ? "#efe4d0" : "#b0362c");
    px(c, sx + 4, 36, 18, 6, "rgba(244,216,112,0.5)");
  }
  // the big tree, its lights come on one row at a time
  const tx = 60;
  for (let row = 0; row < 7; row++) {
    const half = 3 + row * 3;
    px(c, tx - half, 12 + row * 5, half * 2, 6, row % 2 ? "#2e4a2a" : "#34522e");
  }
  px(c, tx - 2, 47, 4, 4, "#4a3220");
  const lit = Math.max(0, (t - 1) * 2.2);
  const colors = ["#e8c860", "#d8584a", "#6a8ac8", "#f4ead8"];
  for (let row = 0; row < 7; row++) {
    if (row >= lit) continue;
    const half = 3 + row * 3;
    for (let b = 0; b < half; b += 3) {
      const on = Math.sin(t * 4 + row + b) > -0.4;
      px(c, tx - half + 1 + b * 2, 15 + row * 5, 1, 1, on ? colors[(row + b) % 4] : "#3a3a2a");
    }
  }
  // the star, then a burst
  if (t > 4.2) {
    px(c, tx - 1, 6, 3, 7, "#f4d870");
    px(c, tx - 3, 8, 7, 3, "#f4d870");
    px(c, tx - 6, 3, 13, 12, "rgba(244,216,112,0.18)");
    filmBurst(c, tx, 9, (t - 4.2) / 1.2, "#f4d870", 10, 20);
  }
  filmPal(c, 28, 38, t > 4.2 ? "happy" : "normal");
  filmSnow(c, t, 34);
}

function filmArcade(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#16121e");
  px(c, 0, 54, DREAM_W, 18, "#2a2234");
  for (let x = 0; x < DREAM_W; x += 8) px(c, x + (Math.floor(x / 8) % 2) * 4, 54, 4, 18, "#342a40");
  const glows = ["#d8584a", "#6ac8a8", "#e8c860", "#8a7ae8"];
  for (let i = 0; i < 4; i++) {
    const mx = 6 + i * 29;
    const on = t > 0.6 + i * 0.5;
    px(c, mx, 16, 22, 38, "#3a2c48");
    px(c, mx + 1, 12, 20, 5, on ? glows[i] : "#2a2234");
    px(c, mx + 3, 20, 16, 12, on ? "#1e2a2a" : "#1a161e");
    if (on) {
      const k = (t * 2 + i) % 1;
      px(c, mx + 4 + Math.round(k * 12), 24 + (i % 2) * 3, 2, 2, glows[i]);
      px(c, mx + 4, 29, 14, 1, glows[(i + 1) % 4]);
      px(c, mx - 2, 10, 26, 30, "rgba(255,255,255,0.03)");
    }
    px(c, mx + 4, 36, 14, 4, "#2a2234");
    px(c, mx + 7, 34, 2, 3, "#e8dcc8");
    px(c, mx + 13, 37, 2, 2, glows[i]);
  }
  const walk = Math.min(1, t / 1.6);
  filmPal(c, -20 + walk * 64, 40 - (walk < 1 ? walkHop(t) : 0), t > 2.6 ? "happy" : "normal");
  if (t > 2.6) filmBurst(c, 54, 30, (t - 2.6) / 1.2, "#e8c860");
}

function filmSpa(c, t) {
  filmSky(c, "#141224", "#3a3050", 40);
  dreamMoon(c, 92, 6);
  px(c, 0, 40, DREAM_W, 32, "#4a4048");
  // the hot spring
  px(c, 20, 48, 80, 16, "#8a8090");
  px(c, 24, 50, 72, 12, "#6a8aa8");
  px(c, 24, 50, 72, 1, "#8aaac4");
  for (let i = 0; i < 5; i++) px(c, 16 + i * 20, 46 - (i % 2), 7, 4, "#7a7080");
  const dip = Math.min(1, Math.max(0, (t - 1.6) / 1));
  const walk = Math.min(1, t / 1.4);
  const x = -20 + walk * 64;
  const y = 30 + dip * 16;
  c.save();
  c.beginPath();
  c.rect(0, 0, DREAM_W, 51);
  c.clip();
  filmPal(c, x, y - (walk < 1 ? walkHop(t) : 0), dip >= 1 ? "sleep" : "normal");
  c.restore();
  if (dip > 0) {
    const r = Math.round(dip * 10);
    px(c, x + 10 - r, 51, r * 2, 1, "rgba(200,220,240,0.6)");
  }
  for (let i = 0; i < 7; i++) {
    const st = (t * 0.35 + dreamRandom(i)) % 1;
    px(c, 26 + i * 10 + Math.sin(t + i) * 3, 48 - st * 30, 4, 2, "rgba(232,228,240," + (0.4 - st * 0.4) + ")");
  }
  if (dip >= 1) for (let i = 0; i < 3; i++) {
    const zt = (t * 0.8 + i * 0.4) % 1.2;
    drawSmallZ(c, x + 22 + zt * 8, y - 4 - zt * 12, "rgba(244,234,216," + (1 - zt / 1.2) + ")");
  }
}

// ---------- finishing something ----------

function filmQuests(c, t) {
  px(c, 0, 0, DREAM_W, DREAM_H, "#3a2c26");
  for (let x = 0; x < DREAM_W; x += 12) px(c, x, 0, 6, DREAM_H, "#3e302a");
  // four little notes, a tick goes on each one
  for (let i = 0; i < 4; i++) {
    const nx = 10 + i * 26, ny = 10 + (i % 2) * 4;
    px(c, nx, ny, 20, 22, "#efe4d0");
    px(c, nx + 8, ny - 2, 4, 3, "#c84a2a");
    for (let l = 0; l < 3; l++) px(c, nx + 3, ny + 6 + l * 4, 14 - l * 3, 1, "#a8988a");
    const tick = t - 0.6 - i * 0.5;
    if (tick > 0) {
      const k = Math.min(1, tick / 0.25);
      px(c, nx + 10, ny + 14, 2, 2, "#4a8a3a");
      if (k > 0.5) px(c, nx + 12, ny + 12, 2, 2, "#4a8a3a");
      if (k >= 1) {
        px(c, nx + 14, ny + 10, 2, 2, "#4a8a3a");
        px(c, nx + 16, ny + 8, 2, 2, "#4a8a3a");
      }
      filmBurst(c, nx + 13, ny + 12, tick / 0.6, DREAM_GLOW, 6, 8);
    }
  }
  // then a present pops open
  const pop = t - 3;
  const gx = 72, gy = 50;
  px(c, gx, gy, 18, 14, "#b0362c");
  px(c, gx + 8, gy, 2, 14, "#e8c860");
  const lid = pop > 0 ? Math.min(14, pop * 30) : 0;
  px(c, gx - 1, gy - 4 - lid, 20, 4, "#c84a3a");
  px(c, gx + 8, gy - 4 - lid, 2, 4, "#e8c860");
  if (pop > 0) {
    filmBurst(c, gx + 9, gy - 2, pop / 1, DREAM_GLOW, 10, 22);
    filmConfetti(c, t, 3);
  }
  const jump = pop > 0 ? Math.abs(Math.sin(pop * 5)) * 6 : 0;
  filmPal(c, 34, 46 - jump, pop > 0 ? "happy" : "normal");
}

function filmLevelUp(c, t, info) {
  filmSky(c, "#1e1a28", "#5a4636");
  px(c, 0, 58, DREAM_W, 14, "#3a2c26");
  // the light comes down from above
  const beam = Math.min(1, t / 1);
  for (let y = 0; y < 60 * beam; y += 2) {
    const half = 8 + y * 0.12;
    px(c, 60 - half, y, half * 2, 2, "rgba(244,216,112,0.1)");
  }
  px(c, 40, 56, 40, 4, "rgba(244,216,112," + 0.25 * beam + ")");
  // the Pal floats up a little, sparkles circle it
  const lift = Math.min(1, Math.max(0, (t - 1) / 1)) * (t > 3.2 ? Math.max(0, 1 - (t - 3.2) / 0.4) : 1);
  const y = 40 - lift * 8;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + t * 2;
    if (t > 1) dreamSparkle(c, 60 + Math.cos(a) * 16, y + 8 + Math.sin(a) * 6 - (t - 1) * 2 % 12, 1, i % 2 ? DREAM_GLOW : "#f4ead8");
  }
  filmPal(c, 50, y, t > 1 ? "happy" : "normal");
  // a star lands on its head
  const fall = Math.min(1, Math.max(0, (t - 2) / 1.2));
  if (fall > 0 && t < 4.2) {
    const sy = -6 + fall * (y - 6 + 6);
    px(c, 59, sy, 3, 7, "#f4d870");
    px(c, 57, sy + 2, 7, 3, "#f4d870");
  }
  if (t > 3.2) {
    filmBurst(c, 60, 40, (t - 3.2) / 1.2, "#f4d870", 12, 30);
    filmConfetti(c, t, 3.2);
  }
  if (t > 3.4) {
    const n = String(info && info.level || "");
    if (n) {
      c.font = "bold 12px monospace";
      c.textAlign = "center";
      c.fillStyle = "#3a2410";
      c.fillText(n, 61, 19);
      c.fillStyle = "#f4d870";
      c.fillText(n, 60, 18);
    }
  }
}

function filmNewAnimal(c, t, info) {
  const skin = info && SKINS[info.skin] ? info.skin : "raccoon";
  filmSky(c, "#2a2234", "#6a4a3a");
  px(c, 0, 56, DREAM_W, 16, "#4e3a2c");
  px(c, 0, 56, DREAM_W, 1, "#6a5040");
  // a basket with a blanket that wiggles, then pops
  const pop = t - 2.4;
  const shake = t > 0.8 && pop < 0 ? Math.round(Math.sin(t * 24) * (1 + (t - 0.8))) : 0;
  const bx = 66 + shake;
  if (pop > 0) {
    const hop = Math.min(1, pop / 0.6);
    const ny = 40 - Math.sin(hop * Math.PI) * 14;
    const nx = 66 + hop * 8;
    drawPal(c, skin, nx, ny, pop > 0.6 ? "happy" : "normal", true);
    filmBurst(c, 76, 44, pop / 1, DREAM_GLOW, 10, 24);
  }
  px(c, bx, 46, 26, 12, "#a87a4a");
  for (let i = 0; i < 6; i++) px(c, bx + 1 + i * 4, 47, 2, 10, "#8a5a32");
  px(c, bx - 1, 46, 28, 2, "#c8905a");
  if (pop <= 0) {
    px(c, bx + 2, 40, 22, 7, "#c87ab8");
    px(c, bx + 4, 39, 18, 2, "#d898c8");
  } else {
    px(c, bx + 18, 52, 12, 5, "#c87ab8");
  }
  // your Pal looks over and comes to say hello
  const come = Math.min(1, Math.max(0, (pop - 0.8) / 1));
  filmPal(c, 10 + come * 22, 40 - (come > 0 && come < 1 ? walkHop(t) : 0), pop > 0 ? "happy" : t > 0.8 ? "blink" : "normal");
  if (pop > 1.6) {
    filmHeart(c, 56, 30 - (pop - 1.6) * 6);
    filmConfetti(c, t, 2.6);
  }
}

function filmUnlock(c, t, info) {
  const p = info && PREMIUM[info.id];
  px(c, 0, 0, DREAM_W, DREAM_H, "#3a2c26");
  for (let y = 0; y < 56; y += 6) px(c, 0, y, DREAM_W, 1, "#342620");
  px(c, 0, 56, DREAM_W, 16, "#5a4030");
  // a big door with a ribbon and a bow
  const dx = 42, dy = 8;
  px(c, dx - 4, dy - 4, 44, 52, "#6a4a32");
  const open = Math.min(1, Math.max(0, (t - 2.2) / 0.8));
  px(c, dx, dy, 36, 48, open > 0 ? "#f4e8c0" : "#2a1e16");
  if (open > 0) {
    for (let y = 0; y < 16; y += 2) {
      const half = 18 + y * 2;
      px(c, 60 - half, dy + 48 + y, half * 2, 2, "rgba(244,216,112," + 0.18 * open + ")");
    }
  }
  const dw = Math.round(18 * (1 - open));
  px(c, dx, dy, dw, 48, "#8a5a3a");
  px(c, dx + 36 - dw, dy, dw, 48, "#8a5a3a");
  if (dw > 3) {
    px(c, dx + dw - 3, dy + 24, 2, 2, "#e8c860");
    px(c, dx + 37 - dw, dy + 24, 2, 2, "#e8c860");
  }
  // the ribbon snips in the middle and falls
  const cut = t - 1.4;
  if (cut < 0) {
    px(c, dx - 4, dy + 22, 44, 3, "#d8584a");
    px(c, 55, dy + 19, 4, 4, "#d8584a");
    px(c, 61, dy + 19, 4, 4, "#d8584a");
    px(c, 59, dy + 20, 2, 3, "#b0362c");
    const sx = 76 - Math.min(1, t / 1.4) * 14;
    px(c, sx, dy + 18, 6, 2, "#c8c8d0");
    px(c, sx, dy + 26, 6, 2, "#c8c8d0");
    px(c, sx + 6, dy + 20, 3, 3, "#a83a36");
    px(c, sx + 6, dy + 23, 3, 3, "#a83a36");
  } else {
    const drop = Math.min(30, cut * cut * 30);
    px(c, dx - 4, dy + 22 + drop, 20, 3, "#d8584a");
    px(c, dx + 20, dy + 22 + drop * 1.1, 20, 3, "#d8584a");
    filmBurst(c, 60, dy + 23, cut / 0.8, DREAM_GLOW, 8, 14);
  }
  const walk = Math.min(1, Math.max(0, (t - 3) / 1.4));
  filmPal(c, 4 + walk * 46, 40 - (walk > 0 && walk < 1 ? walkHop(t) : 0), t > 2.4 ? "happy" : "normal");
  if (t > 3) filmConfetti(c, t, 3);
}

// ---------- the list of films ----------

const FILMS = {
  park:     { name: "A day at the park", length: 5.5, draw: filmPark, lines: [[0, "The park gate is open..."], [2.2, "Quack! The ducks are in a hurry today."], [3.6, "Someone's flying a kite!"]] },
  market:   { name: "Off to the shops", length: 6, draw: filmMarket, lines: [[0, "Shopping day!"], [1.6, "Whoosh, the doors slide open by themselves."], [3, "One trolley please. Let's go!"]] },
  cafe:     { name: "Ding-a-ling at the café", length: 5.5, draw: filmCafe, lines: [[0, "Ding-a-ling! goes the little bell."], [2, "Mmm, warm cocoa and fresh cake."], [3.6, "Smells like a cozy afternoon."]] },
  salon:    { name: "Big fluffy hair day", length: 5.5, draw: filmSalon, lines: [[0, "Welcome to Fluff & Puff!"], [1.6, "The big dryer comes down... whirrr."], [3, "FLOOF! So fluffy!"]] },
  library:  { name: "The book that flew", length: 5.5, draw: filmLibrary, lines: [[0, "Shhh, it's the library."], [1.4, "Huh? One book is wiggling..."], [2.6, "It flaps its pages like a little bird!"], [4, "It wants to be read."]] },
  pond:     { name: "Hop hop at Willow pond", length: 5.5, draw: filmPond, lines: [[0, "Willow pond is so peaceful."], [1.4, "Hop! Hop! Hop!"], [3.6, "Hello, little frog!"]] },
  boutique: { name: "On the catwalk", length: 5.5, draw: filmBoutique, lines: [[0, "The curtains open..."], [1.8, "Lights on!"], [2.6, "A twirl for the crowd!"]] },
  vet:      { name: "Brave at the vet", length: 5.5, draw: filmVet, lines: [[0, "The vet... a little scary."], [1.8, "Oh! A lollipop for being brave?"], [3.4, "That wasn't so bad after all."]] },
  xmas:     { name: "Lights on the big tree", length: 6, draw: filmXmas, lines: [[0, "Snow is falling on the market."], [1.2, "The lights on the big tree come on, one by one..."], [4.2, "...and the star on top!"]] },
  arcade:   { name: "Game on!", length: 5, draw: filmArcade, lines: [[0, "Pixel Paws is waking up."], [1.6, "Bleep, bloop, the machines light up."], [2.8, "Ready, player Pal!"]] },
  spa:      { name: "Moonlight soak", length: 6, draw: filmSpa, lines: [[0, "A quiet night at the Moonpetal spa."], [1.8, "Ahhh, the warm spring..."], [3.6, "So relaxing, zzz..."]] },
  quests:   { name: "All quests done!", length: 5.5, draw: filmQuests, lines: [[0, "Tick, tick, tick, tick!"], [3, "All of today's quests are done!"]] },
  levelup:  { name: "Level up!", length: 5, draw: filmLevelUp, lines: [[0, "Something is happening..."], [1, "{name} feels stronger and stronger..."], [3.2, "Level {level}!"]] },
  newfriend:{ name: "A new friend", length: 5.5, draw: filmNewAnimal, lines: [[0, "What's in the basket?"], [1, "It's wiggling!"], [2.4, "Surprise! It's a {animal}!"], [4, "Welcome home, new friend."]] },
  unlock:   { name: "A new door opens", length: 5.5, draw: filmUnlock, lines: [[0, "Something new is waiting behind this door..."], [1.4, "Snip!"], [2.4, "The {place} is yours!"]] },
};

// which film plays when you arrive in a place
const ARRIVAL_FILMS = {
  park: "park", market: "market", cafe: "cafe", salon: "salon", library: "library", pond: "pond",
  boutique: "boutique", vet: "vet", xmas: "xmas", arcade: "arcade", spa: "spa",
};

function filmsSeen() {
  try {
    return JSON.parse(localStorage.getItem(FILMS_SEEN_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function markFilmSeen(id, info) {
  const seen = filmsSeen();
  seen[id] = info || {};
  localStorage.setItem(FILMS_SEEN_KEY, JSON.stringify(seen));
}

function filmsOn() {
  return localStorage.getItem(FILMS_OFF_KEY) !== "1";
}

function filmLine(id, t, info) {
  let text = "";
  for (const [from, line] of FILMS[id].lines) if (t >= from) text = line;
  return text
    .replace("{name}", state.pet.name)
    .replace("{level}", info && info.level || "")
    .replace("{animal}", info && SKINS[info.skin] ? SKINS[info.skin].name.toLowerCase() : "new friend")
    .replace("{place}", info && PREMIUM[info.id] ? PREMIUM[info.id].name : "new place");
}

let filmQueue = [];
let filmPlaying = null;

// plays a film on top of everything, then calls after(). Films wait for each other.
// force plays it even when films are turned off (watching again in the scrapbook)
function playFilm(id, info = {}, after = null, force = false) {
  if (!FILMS[id] || (!force && !filmsOn())) {
    if (FILMS[id]) markFilmSeen(id, info);
    if (after) after();
    return;
  }
  filmQueue.push({ id, info, after });
  if (!filmPlaying) nextFilm();
}

function nextFilm() {
  const next = filmQueue.shift();
  if (!next) {
    filmPlaying = null;
    $("film").classList.add("hidden");
    return;
  }
  const film = FILMS[next.id];
  const started = performance.now();
  filmPlaying = { ...next, started };
  markFilmSeen(next.id, next.info);
  $("film-title").textContent = film.name;
  $("film").classList.remove("hidden");
  const c = $("film-canvas").getContext("2d");
  const caption = $("film-caption");
  caption.textContent = "";
  function frame(now) {
    if (!filmPlaying || filmPlaying.started !== started) return;
    const t = Math.min(film.length, (now - started) / 1000);
    c.clearRect(0, 0, DREAM_W, DREAM_H);
    film.draw(c, t, next.info);
    filmFrame(c);
    filmFades(c, t, film.length);
    const line = filmLine(next.id, t, next.info);
    if (caption.textContent !== line) caption.textContent = line;
    if (t >= film.length) return endFilm();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function endFilm() {
  const done = filmPlaying;
  filmPlaying = null;
  $("film").classList.add("hidden");
  if (done && done.after) done.after();
  if (!filmPlaying) nextFilm();
}

$("film-skip").onclick = endFilm;

// called after the loading walk when you get to a place
function arrivalFilm(group) {
  const id = ARRIVAL_FILMS[group];
  if (!id) return;
  const seen = filmsSeen();
  const last = Number(localStorage.getItem(FILMS_SEEN_KEY + "-arrival") || 0);
  const first = !seen[id];
  if (!first && (Math.random() > ARRIVAL_CHANCE || Date.now() - last < ARRIVAL_PAUSE)) return;
  localStorage.setItem(FILMS_SEEN_KEY + "-arrival", String(Date.now()));
  setTimeout(() => playFilm(id), 450);
}

// a film before a popup, so the popup is the prize at the end
function filmThenPopup(id, info, title, text, skinId, icon = null) {
  playFilm(id, info, () => showPopup(title, text, skinId, icon));
}

// the films you've seen, to watch again in the scrapbook
function fillFilmList() {
  const box = $("film-list");
  if (!box) return;
  box.innerHTML = "";
  const seen = filmsSeen();
  const ids = Object.keys(FILMS).filter(id => seen[id]);
  $("film-list-intro").textContent = ids.length
    ? "Little films you've seen (" + ids.length + " of " + Object.keys(FILMS).length + "). Go to new places and finish big things to find more."
    : "No films yet. Go somewhere new on the Map or finish all of today's quests to see one.";
  for (const id of ids) {
    const b = document.createElement("button");
    b.className = "light";
    b.textContent = FILMS[id].name;
    b.onclick = () => playFilm(id, seen[id], null, true);
    box.append(b);
  }
  const toggle = $("films-toggle");
  toggle.textContent = filmsOn() ? "Films: on" : "Films: off";
  toggle.onclick = () => {
    if (filmsOn()) localStorage.setItem(FILMS_OFF_KEY, "1");
    else localStorage.removeItem(FILMS_OFF_KEY);
    toggle.textContent = filmsOn() ? "Films: on" : "Films: off";
  };
}

// on localhost ?film=park (or any film) plays one 2 seconds after the start
(() => {
  const want = new URLSearchParams(location.search).get("film");
  if (!want || !FILMS[want] || !["localhost", "127.0.0.1"].includes(location.hostname)) return;
  const tryIt = () => {
    if (!state || !state.pet || !$("loading").classList.contains("hidden")) return setTimeout(tryIt, 500);
    playFilm(want, { level: 5, skin: "redfox", id: "spa" }, null, true);
  };
  setTimeout(tryIt, 2000);
})();
