// Winter: the Willow pond freezes over and your Pal can go ice skating.
// Frozen on snowy days, and on any day in December, January and February that isn't rainy
// (rain melts the top of the ice). Fishing at the pond still works through a hole in the ice.
// skate is in sql/023_ice_skating.sql too, change both!

OUTSIDE.skate = { name: "Ice skating", fun: 16, energy: -6, xp: 2, wait: 10 };
ACT_LENGTH.skate = 6;
OUTSIDE_TOASTS.skate = "Whee! Gliding on the ice!";

function pondFrozen() {
  const w = weatherNow();
  if (w === "snow") return true;
  if (w === "rain") return false;
  const month = new Date().getUTCMonth() + 1;
  return month === 12 || month <= 2;
}

// the water on each screen, ice goes on these pixels only
const ICE_AREAS = {
  pond: { x: 48, y: 44, w: 80, h: 28 },
  pond_reeds: { x: 0, y: 41, w: 128, h: 31 },
  pond_bridge: { x: 0, y: 48, w: 128, h: 24 },
};
// where your Pal glides around: middle of the loop and how wide
const SKATE_LOOPS = {
  pond: { x: 82, y: 49, rx: 26, ry: 3 },
};
// the park lake stays open: the boat has its own quest and achievement

const WATER_COLORS = ["#4e6a7a", "#6e8a9a"];

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
const WATER_RGB = WATER_COLORS.map(hexRgb);

function drawIce(ctx, id) {
  const a = ICE_AREAS[id];
  const img = ctx.getImageData(a.x, a.y, a.w, a.h);
  const d = img.data;
  for (let y = 0; y < a.h; y++) {
    for (let x = 0; x < a.w; x++) {
      const i = (y * a.w + x) * 4;
      if (!WATER_RGB.some(([r, g, b]) => d[i] === r && d[i + 1] === g && d[i + 2] === b)) continue;
      const gx = a.x + x;
      const gy = a.y + y;
      let c = [0xa8, 0xbc, 0xc8];
      // shiny streaks and a few cracks
      if ((gx + gy) % 37 === 0 && gy % 4 !== 0) c = [0xd4, 0xe0, 0xe6];
      else if (gy - a.y < 3) c = [0x98, 0xae, 0xbc];
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
    }
  }
  ctx.putImageData(img, a.x, a.y);
}

// the hole to fish through, at the end of the dock
function drawIceHole(ctx) {
  const d = POND.dock;
  px(ctx, d.x + d.w - 2, d.y + 13, 8, 3, "#3e5868");
  px(ctx, d.x + d.w - 1, d.y + 12, 6, 1, "#e4ecf0");
  px(ctx, d.x + d.w - 1, d.y + 16, 6, 1, "#e4ecf0");
}

// scratches the skates leave behind
function drawSkateTrail(ctx, id) {
  const loop = SKATE_LOOPS[id];
  for (let i = 0; i < 40; i++) {
    const ang = (i / 40) * Math.PI * 2;
    const x = Math.round(loop.x + 10 + Math.cos(ang) * loop.rx);
    const y = Math.round(loop.y + 17 + Math.sin(ang) * loop.ry);
    if (i % 3) px(ctx, x, y, 2, 1, "#c4d2da");
  }
}

TOWN_POSES.skate = a => {
  const loop = SKATE_LOOPS[room] || SKATE_LOOPS.pond;
  // speed up, glide around twice, slow down at the end
  const k = Math.min(1, a.t / a.length);
  const ang = (k - Math.sin(k * Math.PI * 2) / (Math.PI * 2)) * Math.PI * 4;
  pal.x = Math.round(loop.x + Math.cos(ang) * loop.rx);
  pal.y = Math.round(loop.y + Math.sin(ang) * loop.ry);
  pal.facingLeft = Math.sin(ang) > 0;
  if (every(a, 0.15)) bubbles.push({ x: pal.x + 10, y: pal.y + 17, vx: (Math.random() - 0.5) * 10, vy: -6, life: 0.5, kind: "sparkle" });
  if (a.t > 2 && a.t < 3.2 && every(a, 0.4)) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 2, life: 0.8 });
};

// little silver blades under your Pal
function drawSkates(ctx) {
  const a = outsideAct;
  if (!a || a.kind !== "skate") return;
  const x = Math.round(pal.x);
  const y = Math.round(pal.y);
  px(ctx, x + 4, y + 17, 5, 1, "#d8e0e4");
  px(ctx, x + 11, y + 17, 5, 1, "#d8e0e4");
  px(ctx, x + 4, y + 16, 1, 1, "#5e4430");
  px(ctx, x + 11, y + 16, 1, 1, "#5e4430");
}

// put the ice on top of the normal pond and lake drawings
for (const id of Object.keys(ICE_AREAS)) {
  const [back, front] = PLACE_DRAW[id];
  PLACE_DRAW[id] = [
    ctx => {
      back(ctx);
      if (!pondFrozen()) return;
      drawIce(ctx, id);
      if (SKATE_LOOPS[id]) drawSkateTrail(ctx, id);
      if (id === "pond") drawIceHole(ctx);
    },
    ctx => {
      front(ctx);
      if (pondFrozen()) drawSkates(ctx);
    },
  ];
}

const PADDLE_HINT = PLACES.pond.hint;

// the hints say what you can do today, called when you arrive
function iceHints() {
  const frozen = pondFrozen();
  PLACES.pond.hint = ROOMS.pond.hint = frozen
    ? "The pond is frozen! Tap the ice to go skating, the dock to fish through the ice, the blanket for a picnic or the pebbles to look for treasure. Tap Lily the frog to chat."
    : PADDLE_HINT;
  screenHints();
}
iceHints();

// what a tap on the water does today
function iceTap(kind) {
  if (!pondFrozen()) return kind;
  return kind === "paddle" ? "skate" : kind;
}
