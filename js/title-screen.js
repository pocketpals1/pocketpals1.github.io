// The welcome scene on the sign in page: big pixel title, night garden and all the Pals saying hi
// The secret one stays a shadow behind the bush with a question mark

const TITLE_W = 200;
const TITLE_H = 90;

const TITLE_FONT = {
  P: ["1111.", "11.11", "11.11", "1111.", "11...", "11...", "11..."],
  O: [".111.", "11.11", "11.11", "11.11", "11.11", "11.11", ".111."],
  C: [".1111", "11...", "11...", "11...", "11...", "11...", ".1111"],
  K: ["11.11", "11.11", "1111.", "111..", "1111.", "11.11", "11.11"],
  E: ["11111", "11...", "11...", "1111.", "11...", "11...", "11111"],
  T: ["11111", "..1..", "..1..", "..1..", "..1..", "..1..", "..1.."],
  A: [".111.", "11.11", "11.11", "11111", "11.11", "11.11", "11.11"],
  L: ["11...", "11...", "11...", "11...", "11...", "11...", "11111"],
  S: [".1111", "11...", "11...", ".111.", "...11", "...11", "1111."],
};
// T looks thin next to the others, so give it a thicker stem
TITLE_FONT.T = ["11111", ".111.", ".111.", ".111.", ".111.", ".111.", ".111."];

const TITLE_PALS = [
  { skin: "dog", x: 8 },
  { skin: "cat", x: 32 },
  { skin: "raccoon", x: 56 },
  { skin: "snowleopard", x: 80 },
  { skin: "redfox", x: 104 },
  { skin: "monkey", x: 128 },
];

const titleScene = {
  canvas: null,
  ctx: null,
  stars: [],
  flies: [],
  hops: TITLE_PALS.map((p, i) => ({ next: 1 + i * 0.7, t: -1, blink: 2 + i * 0.9 })),
  last: 0,
};

function titleRand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function setupTitleScene() {
  const canvas = document.getElementById("title-canvas");
  if (!canvas) return;
  canvas.width = TITLE_W;
  canvas.height = TITLE_H;
  titleScene.canvas = canvas;
  titleScene.ctx = canvas.getContext("2d");
  titleScene.ctx.imageSmoothingEnabled = false;
  const r = titleRand(7);
  for (let i = 0; i < 34; i++) {
    titleScene.stars.push({ x: Math.floor(r() * TITLE_W), y: Math.floor(r() * 50), phase: r() * 6, big: r() < 0.15 });
  }
  for (let i = 0; i < 7; i++) {
    titleScene.flies.push({ x: r() * TITLE_W, y: 50 + r() * 30, phase: r() * 6, speed: 0.3 + r() * 0.4 });
  }
  requestAnimationFrame(drawTitleScene);
}

function drawTitleText(c, text, cx, y, scale) {
  const letterW = 5 * scale;
  const gap = scale;
  const spaceW = 3 * scale;
  let width = 0;
  for (const ch of text) width += ch === " " ? spaceW : letterW + gap;
  width -= gap;
  const x0 = Math.round(cx - width / 2);

  // three passes: shadow, dark outline, then the gold letters with a light top and darker bottom
  const passes = [
    { dx: 0, dy: scale + 1, grow: 1, color: () => "#120c0a" },
    { dx: 0, dy: 0, grow: 1, color: () => "#3a1e10" },
    { dx: 0, dy: 0, grow: 0, color: row => (row < 2 ? "#f6e08a" : row < 5 ? "#e8c860" : "#c8903c") },
  ];
  for (const pass of passes) {
    let x = x0;
    for (const ch of text) {
      if (ch === " ") {
        x += spaceW;
        continue;
      }
      const rows = TITLE_FONT[ch];
      for (let r = 0; r < rows.length; r++) {
        for (let col = 0; col < rows[r].length; col++) {
          if (rows[r][col] !== "1") continue;
          const g = pass.grow;
          px(c, x + col * scale - g + pass.dx, y + r * scale - g + pass.dy, scale + g * 2, scale + g * 2, pass.color(r));
        }
      }
      x += letterW + gap;
    }
  }
  return { left: x0, right: x0 + width };
}

function drawTwinkle(c, x, y, size, color) {
  px(c, x, y - size, 1, size * 2 + 1, color);
  px(c, x - size, y, size * 2 + 1, 1, color);
}

function drawTitleScene(now) {
  const { canvas, ctx: c } = titleScene;
  // only animate while the sign in page is showing
  if (!canvas.offsetParent) {
    titleScene.last = 0;
    setTimeout(() => requestAnimationFrame(drawTitleScene), 500);
    return;
  }
  const t = now / 1000;
  const dt = titleScene.last ? Math.min(0.1, t - titleScene.last) : 0;
  titleScene.last = t;

  // night sky, warm and brownish
  const bands = ["#1c1416", "#21171a", "#26191c", "#2c1d1e", "#33221f", "#3a2822"];
  for (let i = 0; i < bands.length; i++) px(c, 0, i * 12, TITLE_W, 12, bands[i]);
  px(c, 0, 72, TITLE_W, TITLE_H - 72, "#3a2822");

  for (const s of titleScene.stars) {
    const tw = Math.sin(t * 1.6 + s.phase);
    if (tw < -0.6) continue;
    const color = tw > 0.6 ? "#f4ead8" : "#9a8466";
    if (s.big && tw > 0.3) drawTwinkle(c, s.x, s.y, 1, color);
    else px(c, s.x, s.y, 1, 1, color);
  }

  // moon
  px(c, 176, 8, 10, 12, "#efe0b0");
  px(c, 174, 10, 14, 8, "#efe0b0");
  px(c, 180, 8, 8, 10, "#1e1517");
  px(c, 182, 10, 6, 8, "#1e1517");
  px(c, 177, 12, 2, 2, "#d8c890");

  // hills far away
  for (let x = 0; x < TITLE_W; x++) {
    const h = Math.round(6 + Math.sin(x / 17) * 4 + Math.sin(x / 7 + 1) * 2);
    px(c, x, 66 - h, 1, h + 4, "#2a1e1c");
  }
  for (let x = 0; x < TITLE_W; x++) {
    const h = Math.round(4 + Math.sin(x / 11 + 2) * 3);
    px(c, x, 72 - h, 1, h + 4, "#332520");
  }

  // pine trees on the hills
  for (const [tx, ty] of [[6, 52], [18, 56], [158, 54], [192, 50]]) {
    for (let i = 0; i < 4; i++) px(c, tx - i, ty + i * 3, i * 2 + 1, 3, "#22301e");
    px(c, tx, ty + 12, 1, 3, "#3a2818");
  }

  // ground and grass
  px(c, 0, 78, TITLE_W, TITLE_H - 78, "#4a3626");
  px(c, 0, 78, TITLE_W, 2, "#5a6a3a");
  for (let x = 1; x < TITLE_W; x += 3) px(c, x, 77, 1, 1, "#6a7a44");
  px(c, 0, 92, TITLE_W, TITLE_H - 92, "#3e2c20");
  for (let x = 0; x < TITLE_W; x += 7) px(c, x + ((x / 7) % 3), 86, 2, 1, "#5a4230");

  // little flowers and mushrooms
  for (const [fx, color] of [[3, "#c98a7e"], [27, "#e8c860"], [52, "#c98a7e"], [76, "#efe4d0"], [99, "#e8c860"], [123, "#c98a7e"], [149, "#efe4d0"]]) {
    px(c, fx, 77, 1, 2, "#5a6a3a");
    px(c, fx - 1, 76, 3, 1, color);
    px(c, fx, 75, 1, 1, color);
  }
  for (const mx of [46, 118]) {
    px(c, mx, 76, 1, 2, "#efe4d0");
    px(c, mx - 2, 74, 5, 2, "#b0483a");
    px(c, mx - 1, 74, 1, 1, "#efe4d0");
  }

  // a string of little lights hanging across the garden
  const lights = ["#e8c860", "#c98a7e", "#efe4d0", "#b0683a"];
  for (let x = 0; x < TITLE_W; x++) {
    const sag = Math.round(Math.sin((x % 50) / 50 * Math.PI) * 5);
    px(c, x, 38 + sag, 1, 1, "#4a3220");
    if (x % 10 === 5) {
      const n = x / 10;
      const on = Math.sin(t * 2 + n * 1.7) > -0.5;
      const color = lights[Math.floor(n) % lights.length];
      if (on) {
        c.fillStyle = "rgba(232, 200, 96, 0.16)";
        c.fillRect(x - 2, 38 + sag, 5, 6);
      }
      px(c, x, 39 + sag, 1, 1, "#3e2818");
      px(c, x - 1, 40 + sag, 3, 2, on ? color : "#4a3a30");
    }
  }

  // the bush the secret one hides behind
  const bushX = 158;
  drawTitleSecret(c, bushX + 12, 54, t);
  for (const [bx, by, bw, bh] of [[bushX, 68, 40, 12], [bushX + 3, 64, 18, 6], [bushX + 18, 62, 18, 8], [bushX + 34, 66, 6, 4]]) {
    px(c, bx, by, bw, bh, "#34462a");
  }
  for (const [bx, by] of [[bushX + 6, 66], [bushX + 22, 64], [bushX + 12, 72], [bushX + 30, 70], [bushX + 2, 74]]) {
    px(c, bx, by, 3, 1, "#4a6236");
  }
  px(c, bushX + 9, 68, 1, 1, "#c98a7e");
  px(c, bushX + 27, 73, 1, 1, "#c98a7e");

  // the Pals, each one hops now and then
  TITLE_PALS.forEach((p, i) => {
    const h = titleScene.hops[i];
    h.next -= dt;
    h.blink -= dt;
    if (h.next <= 0 && h.t < 0) {
      h.t = 0;
      h.next = 2.5 + ((i * 7 + Math.floor(t)) % 5) * 0.6;
    }
    let lift = 0;
    let face = "normal";
    if (h.t >= 0) {
      h.t += dt;
      lift = Math.round(Math.sin(Math.min(1, h.t / 0.45) * Math.PI) * 5);
      face = "happy";
      if (h.t > 0.45) h.t = -1;
    }
    if (h.blink <= 0) {
      face = "blink";
      if (h.blink < -0.15) h.blink = 2 + ((i * 3) % 4);
    }
    // soft shadow that shrinks when they jump
    px(c, p.x + 4 + Math.min(2, lift / 2), 79, 12 - Math.min(4, lift), 1, "#2a1e16");
    drawPal(c, p.skin, p.x, 63 - lift, face, i % 2 === 1);
  });

  // fireflies
  for (const f of titleScene.flies) {
    f.x += f.speed * dt * 8;
    if (f.x > TITLE_W + 2) f.x = -2;
    const fy = f.y + Math.sin(t * 1.3 + f.phase) * 4;
    const on = Math.sin(t * 3 + f.phase) > -0.2;
    if (!on) continue;
    c.fillStyle = "rgba(240, 220, 120, 0.25)";
    c.fillRect(Math.round(f.x) - 1, Math.round(fy) - 1, 3, 3);
    px(c, f.x, fy, 1, 1, "#f6e08a");
  }

  // title on top of everything
  const title = drawTitleText(c, "POCKET PALS", TITLE_W / 2, 12, 2);
  const sparkleOn = Math.floor(t * 2) % 2 === 0;
  drawTwinkle(c, title.left - 7, 17, sparkleOn ? 2 : 1, "#f6e08a");
  drawTwinkle(c, title.right + 6, 23, sparkleOn ? 1 : 2, "#f6e08a");
  drawTwinkle(c, title.right - 4, 8, 1, sparkleOn ? "#efe4d0" : "#9a8466");

  requestAnimationFrame(drawTitleScene);
}

// a dark shape peeking over the bush, only the plain body, no antlers or anything that gives it away
function drawTitleSecret(c, x, y, t) {
  const peek = Math.round(Math.max(0, Math.sin(t * 0.7)) * 2);
  const top = y - peek;
  drawGrid(c, BODY, x, top, { o: "#120c0a", b: "#1a1210", l: "#1a1210" });
  // shiny eyes in the dark, they blink too
  if (Math.sin(t * 1.1) > -0.9) {
    px(c, x + 5, top + 6, 2, 1, "#e8c860");
    px(c, x + 13, top + 6, 2, 1, "#e8c860");
  }
  const bob = Math.floor(t * 2) % 2;
  const qx = x + 8;
  const qy = top - 12 - bob;
  const q = [".111.", "1...1", "...1.", "..1..", ".....", "..1.."];
  for (let r = 0; r < q.length; r++) {
    for (let col = 0; col < q[r].length; col++) {
      if (q[r][col] !== "1") continue;
      px(c, qx + col - 1, qy + r - 1, 3, 3, "#3a1e10");
    }
  }
  for (let r = 0; r < q.length; r++) {
    for (let col = 0; col < q[r].length; col++) {
      if (q[r][col] === "1") px(c, qx + col, qy + r, 1, 1, "#e8c860");
    }
  }
}

setupTitleScene();
