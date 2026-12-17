// New Year fireworks. On 31 December and 1 January (the player's own clock) fireworks go up
// over every outdoor screen as soon as it gets dark, and you can see them through the windows too.
// Around midnight it's the big show, lots of them at once, with a countdown and Happy New Year.
// In the garden you can tap the sky to send one up yourself.
//
// Fireworks only show on the sky, so they go behind trees, roofs and your Pal.
// Try it any day: ?event=newyear&hour=23.9 (add &midnight=1 to see the countdown in 15 seconds)

const FIREWORK_COLORS = [
  ["#f0c860", "#fff0b0"],
  ["#e07a6a", "#f8c0a8"],
  ["#8ac0b0", "#d8f0e0"],
  ["#c08ad0", "#f0d0f0"],
  ["#efe4d0", "#ffffff"],
  ["#e89a48", "#f8d8a0"],
];

const ROCKET_UP = 0.9;
const BURST_TIME = 1.5;

let skyMask = null;
let skyMaskRoom = null;
// how far down the open sky goes on this screen, bursts stay above it
let skyDepth = 20;
const ownRockets = [];

function fireworksOn() {
  return eventOn("newyear") && darkness() > 0.3;
}

// from a quarter to midnight until a quarter to one: the big show
function bigShow(hour = currentHour()) {
  return hour >= 23.75 || hour < 0.75;
}

function fireworkHash(a, b) {
  let h = (a * 374761393 + b * 668265263) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

// rockets going up right now: { x, y (where it bursts), k (0..1 of the burst, or <0 still going up), colors, from }
function fireworksNow(t, w, ground) {
  const slots = bigShow() ? 7 : 2;
  const list = [];
  for (let i = 0; i < slots; i++) {
    // every slot has its own rhythm, and a rest in between on quiet nights
    const period = (bigShow() ? 2.6 : 6) + (i * 0.73) % 1.4;
    const time = t + i * 1.37;
    const n = Math.floor(time / period);
    const local = time - n * period;
    if (local > ROCKET_UP + BURST_TIME) continue;
    const h = fireworkHash(i + 1, n);
    list.push(rocket(local, 8 + h % (w - 16), 3 + (h >>> 8) % Math.max(2, Math.min(Math.round(ground * 0.45), skyDepth - 6)),
      FIREWORK_COLORS[(h >>> 16) % FIREWORK_COLORS.length], ground, (h >>> 4) % 2));
  }
  const now = performance.now() / 1000;
  for (let i = ownRockets.length - 1; i >= 0; i--) {
    const r = ownRockets[i];
    const local = now - r.at;
    if (local > ROCKET_UP + BURST_TIME) ownRockets.splice(i, 1);
    else list.push(rocket(local, r.x, r.y, r.colors, ground, r.kind));
  }
  return list;
}

function rocket(local, x, y, colors, ground, kind) {
  const k = (local - ROCKET_UP) / BURST_TIME;
  // the rocket leans a little on the way up
  const from = x + (x < 64 ? 6 : -6);
  return { x, y, k, colors, ground, kind, up: Math.min(1, local / ROCKET_UP), from };
}

// which pixels are sky, so fireworks stay behind everything. Three steps in drawHome:
// before the weather (what's plain sky), after the weather (how the sky looks now),
// and before the night (anything drawn over the sky since then, like your Pal, isn't sky any more)
let skySnap = null;

// these screens paint their own night sky, the usual sky test doesn't see it.
// Add a screen here with its sky colour if fireworks don't show there
const PAINTED_NIGHT_SKY = {
  spa_garden: [30, 32, 48],
  xmas: [46, 42, 62],
  xmas_toys: [46, 42, 62],
  xmas_lane: [46, 42, 62],
};

function isPaintedSky(d, i, c) {
  return c && d[i] === c[0] && d[i + 1] === c[1] && d[i + 2] === c[2];
}

function rememberSky(ctx, id) {
  if (!fireworksOn()) {
    skyMask = null;
    return;
  }
  const ground = groundTop(id);
  const painted = PAINTED_NIGHT_SKY[id];
  const d = ctx.getImageData(0, 0, 128, 72).data;
  if (!skyMask) skyMask = new Uint8Array(128 * 72);
  for (let y = 0; y < 72; y++) {
    for (let x = 0; x < 128; x++) {
      const i = y * 128 + x;
      skyMask[i] = y < ground && (isSky(d, i * 4) || isPaintedSky(d, i * 4, painted)) ? 1 : 0;
    }
  }
  skyMaskRoom = id;
  skyDepth = 0;
  for (let y = 0; y < ground; y++) {
    let open = 0;
    for (let x = 0; x < 128; x++) open += skyMask[y * 128 + x];
    if (open > 40) skyDepth = y;
  }
}

function skyAfterWeather(ctx) {
  if (skyMask) skySnap = ctx.getImageData(0, 0, 128, 72).data;
}

function skyBeforeNight(ctx) {
  if (!skyMask || !skySnap) return;
  const d = ctx.getImageData(0, 0, 128, 72).data;
  for (let i = 0; i < skyMask.length; i++) {
    const j = i * 4;
    if (skyMask[i] && (d[j] !== skySnap[j] || d[j + 1] !== skySnap[j + 1] || d[j + 2] !== skySnap[j + 2])) skyMask[i] = 0;
  }
}

// on top of the night, so they glow. Only where there's sky
function drawFireworks(ctx, id) {
  if (!fireworksOn() || !skyMask || skyMaskRoom !== id) return;
  const ground = groundTop(id);
  const list = fireworksNow(performance.now() / 1000, 128, ground);
  if (!list.length) return;
  const img = ctx.getImageData(0, 0, 128, 72);
  const d = img.data;
  const dot = (x, y, hex, mix = 1) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || x >= 128 || y < 0 || y >= 72 || !skyMask[y * 128 + x]) return;
    const [r, g, b] = hexRgb(hex);
    setPixel(d, (y * 128 + x) * 4, r, g, b, mix);
  };
  for (const f of list) {
    if (f.k < 0) {
      // the rocket on its way up with a little sparkly tail
      const rx = f.from + (f.x - f.from) * f.up;
      const ry = ground + (f.y - ground) * f.up;
      dot(rx, ry, "#fff0c0");
      dot(rx, ry + 1, "#e8c860", 0.8);
      if (Math.floor(performance.now() / 80) % 2) dot(rx + (f.from - f.x) / 12, ry + 3, "#c8904a", 0.6);
      continue;
    }
    burst(dot, f);
  }
  ctx.putImageData(img, 0, 0);
}

// a ring of sparks that grows, falls a bit and fades. kind 1 has an inner ring too
function burst(dot, f, size = 1) {
  const k = f.k;
  const ease = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3);
  const r = (7 + (f.kind ? 2 : 0)) * ease * size;
  const fall = k * k * 4 * size;
  const fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
  // a soft flash in the sky right when it pops
  if (k < 0.12 && size >= 1) {
    for (let y = -10; y <= 10; y++) {
      for (let x = -14; x <= 14; x++) {
        if (x * x / 196 + y * y / 100 < 1) dot(f.x + x, f.y + y, f.colors[0], 0.08 * (1 - k / 0.12));
      }
    }
  }
  const sparks = 12;
  for (let s = 0; s < sparks; s++) {
    const a = s / sparks * Math.PI * 2 + (f.kind ? 0.26 : 0);
    const sx = Math.cos(a);
    const sy = Math.sin(a);
    // the sparks twinkle out one by one at the end
    if (fade < 1 && ((s * 7 + Math.floor(k * 20)) % 3 === 0)) continue;
    dot(f.x + sx * r, f.y + sy * r + fall, k < 0.3 ? f.colors[1] : f.colors[0], fade);
    if (k < 0.75) dot(f.x + sx * r * 0.7, f.y + sy * r * 0.7 + fall * 0.8, f.colors[0], fade * 0.6);
    if (f.kind && k < 0.6) dot(f.x + sx * r * 0.4, f.y + sy * r * 0.4 + fall * 0.6, f.colors[1], fade * 0.8);
  }
  if (k < 0.2) dot(f.x, f.y + fall, "#ffffff");
}

// tap the sky in the garden to send one up
function tapFireworkSky(x, y) {
  if (!fireworksOn() || room !== "garden" || !skyMask) return false;
  const i = Math.round(y) * 128 + Math.round(x);
  if (y > 30 || !skyMask[i]) return false;
  ownRockets.push({
    at: performance.now() / 1000, x: Math.round(x), y: Math.max(4, Math.round(y)),
    colors: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
    kind: Math.random() < 0.5 ? 1 : 0,
  });
  if (ownRockets.length > 6) ownRockets.shift();
  music.sfx("firework");
  return true;
}

// a tiny burst in a window, a different one in each window
function drawWindowFireworks(ctx, x, y, w, h) {
  if (!fireworksOn() || darkness() <= 0.7) return;
  const t = performance.now() / 1000 + x * 0.37;
  const period = bigShow() ? 2.2 : 5;
  const n = Math.floor(t / period);
  const local = t - n * period;
  const k = (local - 0.4) / BURST_TIME;
  if (k < 0 || k > 1) return;
  const hash = fireworkHash(x + 7, n);
  const f = {
    x: x + 2 + hash % Math.max(1, w - 4), y: y + 1 + (hash >>> 8) % Math.max(1, Math.round(h / 2)),
    k, colors: FIREWORK_COLORS[(hash >>> 16) % FIREWORK_COLORS.length], kind: 0,
  };
  const dot = (dx, dy, hex, mix = 1) => {
    dx = Math.round(dx);
    dy = Math.round(dy);
    if (dx < x || dx >= x + w || dy < y || dy >= y + h || mix < 0.5) return;
    px(ctx, dx, dy, 1, 1, hex);
  };
  burst(dot, f, Math.min(0.7, Math.min(w, h) / 18));
}

// ---------- midnight ----------

const midnightTest = new URLSearchParams(location.search).get("midnight") === "1" && eventOn("newyear");
const midnightTestStart = Date.now();
let lastCountdown = null;

// the clock for the countdown. With ?midnight=1 it's 15 seconds to midnight when the page opens
function newYearClock() {
  if (!midnightTest) return new Date();
  const d = new Date(2026, 11, 31, 23, 59, 45);
  return new Date(d.getTime() + Date.now() - midnightTestStart);
}

function tickNewYear() {
  if (!state || !state.pet) return;
  const now = newYearClock();
  const eve = now.getMonth() === 11 && now.getDate() === 31;
  const secondsLeft = eve ? Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 1000) : null;
  if (secondsLeft !== null && secondsLeft <= 10 && secondsLeft !== lastCountdown) {
    lastCountdown = secondsLeft;
    toast(secondsLeft + "...");
    music.sfx("tick");
    return;
  }
  const newDay = now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0;
  const year = now.getFullYear();
  const key = "pocket-pals-new-year-" + year;
  if (newDay && (midnightTest ? lastCountdown !== "done" : !localStorage.getItem(key))) {
    lastCountdown = "done";
    if (!midnightTest) localStorage.setItem(key, "yes");
    toast("Happy New Year " + year + "! Look up at the sky!");
    music.sfx("chime");
  }
}
setInterval(tickNewYear, 250);
