// Things in the rooms you can tap: curtains, the fireplace, the door, the clock, the duck...
// Each prop has a box you tap, draw() and tap(). Some give light at night.

const PROPS_KEY = "pocket-pals-props";
// open curtains, lit fireplace and so on stay the same after you reload
const propSaved = JSON.parse(localStorage.getItem(PROPS_KEY) || "{}");
// little animations, like the tree shaking
const propAnim = {};

function propOn(id, fallback = false) {
  return id in propSaved ? propSaved[id] : fallback;
}

function flipProp(id, fallback = false) {
  propSaved[id] = !propOn(id, fallback);
  localStorage.setItem(PROPS_KEY, JSON.stringify(propSaved));
  return propSaved[id];
}

function animate(id, seconds) {
  propAnim[id] = { left: seconds, length: seconds };
}

// 0 when nothing is going on, up to 1 at the start of the animation
function animLeft(id) {
  const a = propAnim[id];
  return a && a.left > 0 ? a.left / a.length : 0;
}

function updateProps(dt) {
  for (const id of Object.keys(propAnim)) propAnim[id].left -= dt;
  for (const f of fallingThings) {
    f.y = Math.min(f.ground, f.y + 40 * dt);
    f.life -= dt;
  }
  fallingThings = fallingThings.filter(f => f.life > 0);
}

let fallingThings = [];

function drawCurtains(ctx, roomId, decor) {
  const win = WINDOWS[roomId];
  const c = CURTAINS[decor.curtain];
  if (!win || !c || decor.curtain === "none") return;
  const open = propOn("curtain-" + roomId, true);
  const width = open ? 4 : Math.ceil(win.w / 2) + 1;
  px(ctx, win.x - 3, win.y - 2, win.w + 6, 1, "#2e1e14");
  for (const side of [0, 1]) {
    const x = side ? win.x + win.w + 2 - width : win.x - 2;
    px(ctx, x, win.y - 1, width, win.h + 4, c.a);
    for (let fx = x + 1; fx < x + width; fx += 3) px(ctx, fx, win.y - 1, 1, win.h + 4, c.b);
    if (decor.curtain === "stars") {
      for (let sy = win.y + 2; sy < win.y + win.h; sy += 5) px(ctx, x + 1 + (sy % 2), sy, 1, 1, c.b);
    }
  }
}

const PROPS = {
  garden: [
    {
      id: "tree", box: { x: 92, y: 2, w: 28, h: 30 },
      draw(ctx) {
        if (!animLeft("tree")) return;
        // the leaves rustle while the tree shakes
        const s = Math.floor(performance.now() / 60) % 2;
        px(ctx, 92 + s, 10, 2, 2, "#6e7e44");
        px(ctx, 118 - s, 14, 2, 2, "#6e7e44");
      },
      tap() {
        animate("tree", 0.6);
        music.sfx("pop");
        // only leaves, food comes from the fridge
        fallingThings.push({ leaf: true, x: 96 + Math.random() * 18, y: 18, ground: 60, life: 2 });
      },
    },
    {
      id: "chime", box: { x: 96, y: 18, w: 7, h: 12 },
      draw(ctx) {
        const swing = Math.round(Math.sin(performance.now() / 120) * animLeft("chime") * 2);
        px(ctx, 99, 19, 1, 3, "#2e2a28");
        px(ctx, 97, 22, 5, 1, "#8a6e4e");
        for (let i = 0; i < 3; i++) px(ctx, 97 + i * 2 + swing, 23, 1, 4 + i, "#a8aeb0");
      },
      tap() {
        animate("chime", 1.5);
        music.sfx("chime");
      },
    },
  ],

  hallway: [
    {
      id: "door", box: { x: 10, y: 14, w: 18, h: 36 },
      draw(ctx) {
        if (!propOn("door")) return;
        // the door swings open and you see outside
        drawDoorOutside(ctx, 10, 14, 18, 36);
        px(ctx, 10, 36, 18, 2, "#6e5438");
        px(ctx, 8, 14, 3, 36, "#5e3a24");
      },
      tap() {
        music.sfx(flipProp("door") ? "knock" : "click");
      },
    },
    {
      id: "clock", box: { x: 60, y: 14, w: 12, h: 12 },
      draw(ctx) {
        // a real clock, it shows your computer's time
        px(ctx, 61, 14, 10, 10, "#2e1e14");
        px(ctx, 62, 15, 8, 8, "#e6dcc8");
        const now = new Date();
        const h = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * Math.PI * 2;
        const m = now.getMinutes() / 60 * Math.PI * 2;
        for (let i = 1; i <= 2; i++) px(ctx, Math.round(66 + Math.sin(h) * i), Math.round(19 - Math.cos(h) * i), 1, 1, "#241a18");
        for (let i = 1; i <= 3; i++) px(ctx, Math.round(66 + Math.sin(m) * i), Math.round(19 - Math.cos(m) * i), 1, 1, "#8a3a30");
        px(ctx, 66, 19, 1, 1, "#241a18");
        const swing = Math.round(Math.sin(performance.now() / 500) * 2);
        px(ctx, 66, 24, 1, 4, "#2e1e14");
        px(ctx, 65 + swing, 27, 3, 3, "#c9a85a");
      },
      tap() {
        music.sfx("chime");
        const now = new Date();
        toast("The clock says " + now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0") + ".");
      },
    },
    {
      id: "coats", box: { x: 38, y: 10, w: 14, h: 16 },
      draw(ctx) {
        const swing = Math.round(Math.sin(performance.now() / 100) * animLeft("coats") * 2);
        px(ctx, 39 + swing, 12, 4, 12, "#4a6070");
        px(ctx, 47 - swing, 12, 4, 10, "#8a3a30");
      },
      tap() {
        animate("coats", 1);
        music.sfx("click");
      },
    },
  ],

  living: [
    {
      id: "fireplace", box: { x: 84, y: 26, w: 22, h: 24 },
      light: () => propOn("fire") ? { x: 95, y: 44, r: 34 } : null,
      draw(ctx) {
        px(ctx, 84, 26, 22, 24, "#4e3a2e");
        px(ctx, 82, 25, 26, 3, "#3e2818");
        px(ctx, 88, 32, 14, 18, "#1a1210");
        for (let y = 30; y < 50; y += 4) px(ctx, 84, y, 22, 1, "#3e2e24");
        px(ctx, 88, 32, 14, 18, "#1a1210");
        px(ctx, 89, 46, 12, 2, "#4a3220");
        if (propOn("fire")) {
          const t = performance.now() / 120;
          for (let i = 0; i < 5; i++) {
            const h = 4 + Math.round((Math.sin(t + i * 1.7) + 1) * 2);
            px(ctx, 90 + i * 2, 46 - h, 2, h, i % 2 ? "#e8c860" : "#c0603a");
          }
        }
        // little things on the mantel
        px(ctx, 85, 21, 3, 4, "#7e8a8e");
        px(ctx, 100, 20, 5, 5, "#2e1e14");
        px(ctx, 101, 21, 3, 3, "#c98a7e");
      },
      tap() {
        if (flipProp("fire")) {
          music.sfx("pop");
          warmUpBy("fire");
        } else {
          music.sfx("click");
        }
      },
    },
    {
      id: "curtain-living", box: { x: 10, y: 8, w: 28, h: 24 },
      draw() {},
      tap() {
        if (!flipProp("curtain-living", true)) warmUpBy("shade");
        music.sfx("click");
      },
    },
  ],

  kitchen: [
    {
      // sits on top of the fridge, out of the way of the food
      id: "kettle", box: { x: 9, y: 3, w: 9, h: 9 },
      draw(ctx) {
        px(ctx, 9, 7, 7, 5, "#4a6070");
        px(ctx, 10, 6, 5, 1, "#4a6070");
        px(ctx, 11, 5, 3, 1, "#2e2a28");
        px(ctx, 16, 8, 1, 2, "#4a6070");
        const steam = animLeft("kettle");
        if (steam) {
          const t = Math.floor(performance.now() / 150);
          for (let i = 0; i < 3; i++) px(ctx, 17 + ((t + i) % 2), 4 - i * 3, 2, 2, "rgba(236, 228, 216, 0.7)");
        }
      },
      tap() {
        animate("kettle", 2.5);
        music.sfx("whistle");
      },
    },
    {
      id: "jars", box: { x: 68, y: 1, w: 26, h: 11 },
      draw() {},
      tap() {
        animate("jars", 0.5);
        music.sfx("tick");
      },
    },
    {
      id: "curtain-kitchen", box: { x: 98, y: 4, w: 24, h: 10 },
      draw() {},
      tap() {
        if (!flipProp("curtain-kitchen", true)) warmUpBy("shade");
        music.sfx("click");
      },
    },
  ],

  bathroom: [
    {
      id: "duck", box: { x: 80, y: 38, w: 8, h: 7 },
      draw(ctx) {
        const hop = Math.round(Math.sin((1 - animLeft("duck")) * Math.PI) * 4 * (animLeft("duck") ? 1 : 0));
        const bob = Math.floor(performance.now() / 700) % 2;
        const y = 40 - hop + bob;
        px(ctx, 81, y + 1, 6, 3, "#e8c860");
        px(ctx, 84, y - 1, 3, 3, "#e8c860");
        px(ctx, 87, y, 1, 1, "#c0603a");
        px(ctx, 85, y, 1, 1, "#241a18");
      },
      tap() {
        animate("duck", 0.5);
        music.sfx("squeak");
      },
    },
    {
      id: "mirror", box: { x: 8, y: 10, w: 18, h: 20 },
      draw(ctx) {
        const shine = animLeft("mirror");
        if (!shine) return;
        const x = 9 + Math.round((1 - shine) * 14);
        px(ctx, x, 12, 2, 16, "rgba(244, 234, 216, 0.6)");
      },
      tap() {
        animate("mirror", 0.6);
        music.sfx("chime");
      },
    },
    {
      id: "towel", box: { x: 104, y: 22, w: 14, h: 16 },
      draw(ctx) {
        px(ctx, 103, 22, 16, 1, "#7a746a");
        const swing = Math.round(Math.sin(performance.now() / 90) * animLeft("towel") * 2);
        px(ctx, 105 + swing, 23, 10, 12, "#a8644a");
        px(ctx, 105 + swing, 31, 10, 1, "#d8cfc4");
      },
      tap() {
        animate("towel", 0.8);
        music.sfx("click");
      },
    },
  ],

  bedroom: [
    {
      id: "nightlight", box: { x: 26, y: 10, w: 9, h: 9 },
      light: () => propOn("nightlight") ? { x: 30, y: 14, r: 18 } : null,
      draw(ctx) {
        const on = propOn("nightlight");
        const c = on ? "#e8e0a0" : "#6e6450";
        px(ctx, 29, 10, 3, 9, c);
        px(ctx, 26, 13, 9, 3, c);
        px(ctx, 28, 12, 5, 5, c);
      },
      tap() {
        music.sfx(flipProp("nightlight") ? "chime" : "click");
      },
    },
    {
      id: "curtain-bedroom", box: { x: 38, y: 6, w: 26, h: 22 },
      draw() {},
      tap() {
        if (!flipProp("curtain-bedroom", true)) warmUpBy("shade");
        music.sfx("click");
      },
    },
    {
      id: "musicbox", box: { x: 66, y: 44, w: 8, h: 6 },
      draw(ctx) {
        px(ctx, 66, 46, 8, 4, "#7e4a5a");
        px(ctx, 66, 45, 8, 1, "#c9a85a");
        if (animLeft("musicbox")) {
          const t = Math.floor(performance.now() / 300) % 3;
          px(ctx, 68 + t * 2, 40 - t, 1, 3, "#e8e0a0");
          px(ctx, 69 + t * 2, 40 - t, 1, 1, "#e8e0a0");
        }
      },
      tap() {
        animate("musicbox", 2.5);
        music.sfx("chime");
      },
    },
  ],
};

function drawProps(ctx, roomId) {
  for (const prop of PROPS[roomId] || []) prop.draw(ctx);
  for (const f of fallingThings) {
    if (roomId !== "garden") continue;
    if (f.leaf) px(ctx, Math.round(f.x + Math.sin(f.y / 3) * 2), Math.round(f.y), 2, 1, "#6e7e44");
    else drawIcon(ctx, f.icon, Math.round(f.x), Math.round(f.y));
  }
}

function propLights(roomId) {
  return (PROPS[roomId] || []).map(p => p.light && p.light()).filter(Boolean);
}

// returns true when a prop was tapped
function tapProp(roomId, x, y) {
  for (const prop of PROPS[roomId] || []) {
    if (inBox(x, y, prop.box)) {
      prop.tap();
      return true;
    }
  }
  return false;
}
