// Snowman Contest at the Christmas market (Lantern lane, the contest sign next to the snowman).
// Sprig the reindeer judges: his card shows the snowman he wants. Hold to roll each snowball to the
// right size, then dress it with the right hat, nose, scarf and arms from the tray.
// Same id in sql/041_snowman_contest.sql and GAME_LEVELS in js/milestones.js

const SNOW_GROUND = 50;
const SNOW_ROLL_X = 38;
const SNOW_STACK_X = 66;
const SNOW_TRAY_Y = 58;
const SNOW_TRAY_SLOTS = 8;

const SNOW_PIECES = {
  hat:   ["tophat", "bobble", "bucket"],
  nose:  ["carrot", "pinecone"],
  scarf: ["#9a3a30", "#4e6a7a", "#4e6a44", "#c9a85a"],
  arms:  ["twigs", "mittens"],
};

// big, middle and small ball, a little different every time
const SNOW_SIZES = [[7, 9], [5, 6], [3, 4]];

function snowRand(lo, hi) {
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function snowBall(ctx, cx, cy, r, light = "#f8f8f8") {
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.6));
    px(ctx, cx - w, cy + dy, w * 2 + 1, 1, dy > r / 3 ? "#d4dae4" : light);
    // a bit of blue shade on the lower right and a soft edge so it stands out on the snow
    if (r > 2 && dy > -r / 3 && w > 1) px(ctx, cx + w - Math.ceil(w / 3), cy + dy, Math.ceil(w / 3), 1, "#c4ccda");
    if (r > 2) {
      px(ctx, cx - w, cy + dy, 1, 1, "#b8c0d0");
      px(ctx, cx + w, cy + dy, 1, 1, "#a8b0c4");
    }
  }
  if (r > 2) {
    px(ctx, cx - Math.round(r / 2), cy - Math.round(r / 2), 2, 1, "#ffffff");
    px(ctx, cx - Math.round(r / 2), cy - Math.round(r / 2) + 1, 1, 1, "#ffffff");
  }
}

function snowShadow(ctx, cx, y, w) {
  px(ctx, cx - w, y, w * 2 + 1, 1, "rgba(70,80,120,0.28)");
  px(ctx, cx - w + 2, y + 1, w * 2 - 3, 1, "rgba(70,80,120,0.18)");
}

// night sky with a moon, far snowy hills and little pines
function snowBackdrop(ctx, t) {
  px(ctx, 0, 0, 128, 44, "#2a2638");
  px(ctx, 0, 14, 128, 14, "#302b42");
  px(ctx, 0, 28, 128, 16, "#3a3450");
  for (const [x, y] of [[8, 6], [22, 14], [40, 5], [56, 18], [30, 22], [92, 40]]) {
    const on = Math.floor(t * 1.3 + x) % 5 !== 0;
    px(ctx, x, y, 1, 1, on ? "#e4e0ec" : "#8a84a0");
  }
  // moon
  px(ctx, 75, 15, 5, 7, "#ece4cc");
  px(ctx, 74, 16, 7, 5, "#ece4cc");
  px(ctx, 76, 17, 2, 2, "#d4ccb0");
  px(ctx, 78, 19, 1, 1, "#d4ccb0");
  // far hills with snowy tops
  for (let x = 0; x < 128; x++) {
    const h = Math.round(5 + 3 * Math.sin(x / 11) + 2 * Math.sin(x / 5 + 1));
    px(ctx, x, 44 - h, 1, h, "#4a4462");
    px(ctx, x, 44 - h, 1, 1, "#8a88a4");
  }
}

function snowPine(ctx, x, y, h) {
  px(ctx, x - 1, y, 2, 3, "#4a3220");
  for (let i = 0; i < h; i++) {
    const w = 1 + Math.floor(i * 0.55);
    px(ctx, x - w, y - h + i, w * 2, 1, "#2e4a3a");
    if (i % 3 === 0) px(ctx, x - w, y - h + i, w * 2, 1, "#e4e8ee");
  }
}

function snowGround(ctx, t) {
  px(ctx, 0, 44, 128, 28, "#d8dce2");
  for (let x = 0; x < 128; x++) {
    const bump = Math.round(1 + Math.sin(x / 7) + Math.sin(x / 3.1) * 0.6);
    px(ctx, x, 44 - bump, 1, bump + 1, "#e8ecf0");
  }
  // soft drifts and a few twinkles
  for (const [x, y, w] of [[2, 50, 14], [44, 47, 10], [90, 49, 12], [18, 53, 8], [74, 53, 9]]) {
    px(ctx, x, y, w, 1, "#c8ced8");
    px(ctx, x + 2, y - 1, w - 4, 1, "#eef0f4");
  }
  for (const [x, y] of [[12, 47], [52, 51], [83, 46], [30, 52], [118, 47]]) {
    if (Math.floor(t * 2 + x) % 4 === 0) px(ctx, x, y, 1, 1, "#ffffff");
  }
}

// little triangle flags on a sagging string
function snowBunting(ctx, t) {
  for (let x = 2; x < 84; x++) {
    const y = 9 + Math.round(2 * Math.sin(Math.PI * ((x - 2) % 41) / 41));
    px(ctx, x, y, 1, 1, "#1e1a18");
    if ((x - 2) % 7 === 2) {
      const c = XMAS_BULBS[((x - 2) / 7 | 0) % 4];
      const sway = Math.floor(t * 2 + x) % 6 === 0 ? 1 : 0;
      px(ctx, x - 1, y + 1, 4, 1, c);
      px(ctx, x - 1 + sway, y + 2, 3, 1, c);
      px(ctx, x + sway, y + 3, 2, 1, c);
      px(ctx, x + sway, y + 4, 1, 1, c);
    }
  }
}

// falling snow in front of the far things, it never runs out so no list to keep
function snowFall(ctx, t) {
  for (let i = 0; i < 22; i++) {
    const speed = 4 + (i % 4) * 1.5;
    const y = (i * 23 + t * speed) % 60;
    const x = (i * 41 + Math.sin(t * 0.8 + i) * 3 + t * 1.5) % 128;
    px(ctx, x, y, 1, 1, i % 3 ? "#e8ecf4" : "#b8bccc");
  }
}

// dashed ring for how big the ball should be
function snowRing(ctx, cx, cy, r, color) {
  const steps = Math.max(12, r * 6);
  for (let i = 0; i < steps; i += 2) {
    const a = (i / steps) * Math.PI * 2;
    px(ctx, cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r), 1, 1, color);
  }
}

function drawSnowHat(ctx, kind, cx, top) {
  if (kind === "tophat") {
    px(ctx, cx - 4, top - 1, 9, 1, "#2a2420");
    px(ctx, cx - 3, top - 6, 7, 5, "#2a2420");
    px(ctx, cx - 3, top - 2, 7, 1, "#9a3a30");
  } else if (kind === "bobble") {
    px(ctx, cx - 4, top - 2, 9, 2, "#ece4d8");
    px(ctx, cx - 3, top - 5, 7, 3, "#9a3a30");
    px(ctx, cx - 2, top - 6, 5, 1, "#9a3a30");
    px(ctx, cx - 1, top - 8, 3, 2, "#ece4d8");
  } else {
    px(ctx, cx - 3, top - 5, 7, 5, "#8a8f98");
    px(ctx, cx - 4, top - 1, 9, 1, "#6a6e78");
    px(ctx, cx - 2, top - 4, 1, 3, "#b4b8c0");
    px(ctx, cx + 4, top - 4, 1, 2, "#6a6e78");
  }
}

function drawSnowNose(ctx, kind, cx, cy) {
  if (kind === "carrot") {
    px(ctx, cx, cy, 4, 1, "#d8783a");
    px(ctx, cx, cy + 1, 2, 1, "#b8582a");
  } else {
    px(ctx, cx, cy - 1, 2, 3, "#6e4a30");
    px(ctx, cx + 2, cy, 1, 1, "#6e4a30");
    px(ctx, cx, cy, 1, 1, "#8a6040");
  }
}

function drawSnowScarf(ctx, color, cx, y, r) {
  px(ctx, cx - r, y, r * 2 + 1, 2, color);
  px(ctx, cx + r - 2, y + 2, 2, 4, color);
  px(ctx, cx + r - 2, y + 5, 2, 1, "#ece4d8");
}

function drawSnowArms(ctx, kind, cx, cy, r) {
  for (const side of [-1, 1]) {
    const x0 = cx + side * (r + 1);
    for (let i = 0; i < 6; i++) px(ctx, x0 + side * i, cy - Math.floor(i / 2), 1, 1, "#5a3a24");
    if (kind === "twigs") {
      px(ctx, x0 + side * 4, cy - 4, 1, 2, "#5a3a24");
    } else {
      px(ctx, x0 + side * 6 - (side < 0 ? 2 : 0), cy - 4, 3, 3, "#9a3a30");
      px(ctx, x0 + side * 6 - (side < 0 ? 2 : 0), cy - 2, 3, 1, "#ece4d8");
    }
  }
}

// a piece in a little tray square or on the judge's card
function drawSnowPiece(ctx, kind, what, x, y) {
  if (kind === "hat") drawSnowHat(ctx, what, x + 5, y + 9);
  else if (kind === "nose") drawSnowNose(ctx, what, x + 3, y + 5);
  else if (kind === "scarf") {
    px(ctx, x + 1, y + 3, 9, 2, what);
    px(ctx, x + 2, y + 5, 2, 3, what);
    px(ctx, x + 7, y + 5, 2, 4, what);
    px(ctx, x + 2, y + 8, 2, 1, "#ece4d8");
    px(ctx, x + 7, y + 9, 2, 1, "#ece4d8");
  } else {
    for (let i = 0; i < 6; i++) px(ctx, x + 1 + i, y + 8 - Math.floor(i / 2) - (i > 2 ? 1 : 0), 1, 1, "#5a3a24");
    if (what === "twigs") px(ctx, x + 5, y + 3, 1, 2, "#5a3a24");
    else {
      px(ctx, x + 6, y + 2, 3, 3, "#9a3a30");
      px(ctx, x + 6, y + 4, 3, 1, "#ece4d8");
    }
  }
}

class SnowmanContest extends TownGame {
  constructor(...args) {
    super(...args);
    this.rolling = false;
    this.crack = 0;
    this.flakes = [];
    this.newCard();
  }

  newCard() {
    const lv = this.level;
    const balls = lv >= 3 || Math.random() < 0.5 ? 3 : 2;
    const sizes = SNOW_SIZES.slice(3 - balls).map(([lo, hi]) => snowRand(lo, hi));
    if (balls === 2) sizes[0] = snowRand(7, 9);
    const kinds = ["hat", "nose", "scarf", "arms"].slice(0, lv >= 3 ? 4 : lv === 2 ? 3 : 2);
    const want = {};
    for (const k of kinds) want[k] = tgPick(SNOW_PIECES[k]);
    this.card = { sizes, want };
    this.stack = [];
    this.dressed = {};
    this.ball = 0;
    this.phase = "roll";
    this.started = this.played();
    this.judging = 0;
    // every right piece is on the tray, the rest are look-alikes
    const right = kinds.map(k => ({ kind: k, what: want[k] }));
    const others = [];
    for (const k of kinds) for (const w of SNOW_PIECES[k]) if (w !== want[k]) others.push({ kind: k, what: w });
    this.tray = tgShuffle([...right, ...tgShuffle(others).slice(0, SNOW_TRAY_SLOTS - right.length)]);
  }

  target() {
    return this.card.sizes[this.ball];
  }

  startRoll() {
    if (this.over || this.phase !== "roll" || this.rolling) return;
    this.rolling = true;
    this.r = 1;
  }

  // let go: how close to the ring was it
  stopRoll() {
    if (!this.rolling) return;
    this.rolling = false;
    const r = Math.round(this.r);
    const off = r - this.target();
    if (off <= -3) {
      this.bad(3, SNOW_ROLL_X, 30);
      this.say = { text: "Too small!", life: 1 };
      return;
    }
    const near = Math.abs(off);
    this.good(near === 0 ? 12 : near === 1 ? 7 : 2, SNOW_STACK_X, 20);
    this.say = { text: near === 0 ? "Perfect!" : near === 1 ? "Close!" : "Hmm...", life: 1 };
    this.stack.push(r);
    this.ball++;
    if (this.ball >= this.card.sizes.length) this.phase = "dress";
    music.sfx("pop");
  }

  tap(x, y) {
    if (this.over || this.judging > 0) return;
    if (this.phase === "roll") {
      if (y < SNOW_TRAY_Y - 2) this.startRoll();
      return;
    }
    for (let i = 0; i < this.tray.length; i++) {
      if (inBox(x, y, { x: this.slotX(i) - 2, y: SNOW_TRAY_Y - 2, w: 15, h: 14 })) return this.pickPiece(i);
    }
  }

  pointer(x) {
    if (x === null) this.stopRoll();
  }

  keyDown(key) {
    if (key === " ") return this.startRoll();
    const i = Number(key) - 1;
    if (this.phase === "dress" && this.judging <= 0 && i >= 0 && i < this.tray.length) this.pickPiece(i);
  }

  keyUp(key) {
    if (key === " ") this.stopRoll();
  }

  pickPiece(i) {
    const p = this.tray[i];
    const top = this.topBall();
    if (this.card.want[p.kind] === p.what && !this.dressed[p.kind]) {
      this.dressed[p.kind] = p.what;
      this.good(10, this.slotX(i) + 5, SNOW_TRAY_Y - 6);
      music.sfx("pop");
      if (Object.keys(this.dressed).length === Object.keys(this.card.want).length) {
        const quick = this.played() - this.started;
        this.good(20 + (quick < 10 ? 10 : quick < 15 ? 5 : 0), SNOW_STACK_X, top.cy - top.r - 8);
        this.say = { text: pick(["Lovely snowman!", "First prize!", "What a snowman!", "Splendid!"]), life: 1.4 };
        this.judging = 1.4;
        for (let n = 0; n < 18; n++) {
          this.flakes.push({ x: SNOW_STACK_X, y: top.cy - top.r - 4, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 25,
            life: 0.8 + Math.random() * 0.5, color: XMAS_BULBS[n % 4] });
        }
        music.sfx("chime");
      }
    } else {
      this.bad(4, this.slotX(i) + 5, SNOW_TRAY_Y - 6);
      this.say = { text: "Not that one!", life: 1 };
    }
  }

  slotX(i) {
    return 4 + i * 15;
  }

  // where each ball of the stack sits, bottom first
  stackBalls() {
    const out = [];
    let bottom = SNOW_GROUND;
    for (const r of this.stack) {
      const cy = bottom - r;
      out.push({ cy, r });
      bottom = cy - r + 2;
    }
    return out;
  }

  topBall() {
    const balls = this.stackBalls();
    return balls[balls.length - 1] || { cy: SNOW_GROUND, r: 0 };
  }

  update(dt) {
    if (!this.tick(dt)) return;
    if (this.say) {
      this.say.life -= dt;
      if (this.say.life <= 0) this.say = null;
    }
    if (this.crack > 0) this.crack -= dt;
    for (const f of this.flakes) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 60 * dt;
      f.life -= dt;
    }
    this.flakes = this.flakes.filter(f => f.life > 0);
    if (this.rolling) {
      this.r += 3.2 * this.fast * dt;
      if (Math.random() < 0.4) this.flakes.push({ x: SNOW_ROLL_X + this.r, y: SNOW_GROUND - 1, vx: 10 + Math.random() * 12, vy: -14, life: 0.4 });
      // rolled too far, it falls apart
      if (this.r > this.target() + 2.6) {
        this.rolling = false;
        this.crack = 0.6;
        this.bad(5, SNOW_ROLL_X, 30);
        this.say = { text: "Too big, it broke!", life: 1 };
      }
    }
    if (this.judging > 0) {
      this.judging -= dt;
      if (this.judging <= 0) this.newCard();
    }
  }

  drawCard(ctx) {
    const x = 88, y = 3, w = 38;
    const kinds = Object.keys(this.card.want);
    // Sprig's clipboard: wooden board, paper, a metal clip and a prize ribbon
    px(ctx, x - 2, y - 2, w + 4, 36, "#5a3a24");
    px(ctx, x - 1, y - 1, w + 2, 34, "#8a6040");
    px(ctx, x, y, w, 32, "#f4ead8");
    px(ctx, x, y + 31, w, 1, "#ddd0b8");
    px(ctx, x + 15, y - 3, 9, 3, "#8a8f98");
    px(ctx, x + 16, y - 3, 7, 1, "#b4b8c0");
    px(ctx, x + 12, y + 2, 1, 28, "#e4d8c0");
    px(ctx, x + w - 5, y - 2, 5, 5, "#9a3a30");
    px(ctx, x + w - 4, y - 1, 3, 3, "#c9a85a");
    px(ctx, x + w - 4, y + 3, 1, 3, "#9a3a30");
    px(ctx, x + w - 2, y + 3, 1, 3, "#9a3a30");
    // the balls he wants, small
    let by = y + 30;
    this.card.sizes.forEach((r, i) => {
      const rr = Math.max(1, Math.round(r / 2));
      const done = i < this.ball;
      snowRing(ctx, x + 6, by - rr, rr + 1, done ? "#6e8a4a" : "#8a8f98");
      snowBall(ctx, x + 6, by - rr, rr, "#ffffff");
      by -= rr * 2;
    });
    kinds.forEach((k, i) => {
      const cx = x + 15 + (i % 2) * 11;
      const cy = y + 2 + Math.floor(i / 2) * 14;
      drawSnowPiece(ctx, k, this.card.want[k], cx - 1, cy);
      if (this.dressed[k]) {
        px(ctx, cx + 6, cy + 9, 1, 1, "#6e8a4a");
        px(ctx, cx + 7, cy + 10, 1, 1, "#6e8a4a");
        px(ctx, cx + 8, cy + 7, 1, 3, "#6e8a4a");
      }
    });
  }

  // a wooden bench along the bottom that holds the tray
  drawBench(ctx) {
    px(ctx, 0, SNOW_TRAY_Y - 3, 128, 17, "#6e4a30");
    for (let x = 9; x < 128; x += 17) px(ctx, x, SNOW_TRAY_Y - 1, 1, 15, "#5a3a24");
    px(ctx, 0, SNOW_TRAY_Y - 3, 128, 1, "#8a6040");
    for (let x = 0; x < 128; x++) {
      if (Math.sin(x * 1.7) > 0.2) px(ctx, x, SNOW_TRAY_Y - 4, 1, 1, "#ece4d8");
    }
    px(ctx, 0, SNOW_TRAY_Y - 2, 128, 1, "#ece4d8");
  }

  // tray square with rounded corners
  drawSlot(ctx, x) {
    const y = SNOW_TRAY_Y;
    px(ctx, x - 1, y - 1, 13, 13, "#3e2a1a");
    px(ctx, x - 1, y - 1, 1, 1, "#6e4a30");
    px(ctx, x + 11, y - 1, 1, 1, "#6e4a30");
    px(ctx, x - 1, y + 11, 1, 1, "#6e4a30");
    px(ctx, x + 11, y + 11, 1, 1, "#6e4a30");
    px(ctx, x, y, 11, 11, "#f4ead8");
    px(ctx, x, y + 9, 11, 2, "#e4d8c0");
  }

  drawSnowman(ctx) {
    const balls = this.stackBalls();
    balls.forEach(b => snowBall(ctx, SNOW_STACK_X, b.cy, b.r));
    if (!balls.length) return;
    const head = balls[balls.length - 1];
    const body = balls.length > 1 ? balls[balls.length - 2] : head;
    const full = this.phase !== "roll";
    if (full) {
      px(ctx, SNOW_STACK_X - 2, head.cy - 1, 1, 1, "#2a1e18");
      px(ctx, SNOW_STACK_X + 1, head.cy - 1, 1, 1, "#2a1e18");
      for (let i = 0; i < 2; i++) px(ctx, SNOW_STACK_X, body.cy - 2 + i * 3, 1, 1, "#2a1e18");
    }
    const d = this.dressed;
    if (d.arms) drawSnowArms(ctx, d.arms, SNOW_STACK_X, body.cy, body.r);
    if (d.scarf) drawSnowScarf(ctx, d.scarf, SNOW_STACK_X, head.cy + head.r - 1, Math.max(3, head.r - 1));
    if (d.nose) drawSnowNose(ctx, d.nose, SNOW_STACK_X + 1, head.cy + 1);
    if (d.hat) drawSnowHat(ctx, d.hat, SNOW_STACK_X, head.cy - head.r + 1);
    if (this.judging > 0) {
      const top = head.cy - head.r - 10;
      px(ctx, SNOW_STACK_X + head.r + 2, top + 6, 5, 5, "#c9a85a");
      px(ctx, SNOW_STACK_X + head.r + 3, top + 7, 3, 3, "#e8c860");
      px(ctx, SNOW_STACK_X + head.r + 3, top + 11, 1, 3, "#9a3a30");
      px(ctx, SNOW_STACK_X + head.r + 5, top + 11, 1, 3, "#9a3a30");
    }
  }

  hudText() {
    return super.hudText() + (this.say ? "  " + this.say.text : this.phase === "roll" && !this.rolling && this.ball === 0 ? "  Hold to roll!" : "");
  }

  draw(ctx) {
    const t = now();
    snowBackdrop(ctx, t);
    xmasHouses(ctx, [[6, "#7a4a3a"], [36, "#6a5a48"]]);
    snowPine(ctx, 3, 41, 12);
    snowPine(ctx, 32, 42, 9);
    snowPine(ctx, 84, 41, 11);
    snowGround(ctx, t);
    xmasGarland(ctx, t, 1, 3);
    snowBunting(ctx, t);
    snowFall(ctx, t);
    // Sprig the judge with his card
    snowShadow(ctx, 111, SNOW_TRAY_Y - 5, 8);
    drawReindeer(ctx, 104, 34);
    this.drawCard(ctx);
    // the snowball you roll and the ring it should fill
    const palX = this.phase === "roll" ? SNOW_ROLL_X - 20 - (this.rolling ? Math.round(this.r) : 3) : 22;
    snowShadow(ctx, palX + 10, SNOW_GROUND, 8);
    if (this.stack.length) snowShadow(ctx, SNOW_STACK_X, SNOW_GROUND, this.stack[0] + 1);
    if (this.phase === "roll") {
      const want = this.target();
      snowRing(ctx, SNOW_ROLL_X, SNOW_GROUND - want, want, Math.floor(t * 4) % 2 ? "#4e6a7a" : "#7a9ab0");
      if (this.rolling) {
        const r = Math.round(this.r);
        const wobble = Math.floor(t * 12) % 2;
        // the flat track it leaves behind
        px(ctx, palX + 14, SNOW_GROUND, SNOW_ROLL_X - palX - 14, 1, "#c4cad6");
        snowShadow(ctx, SNOW_ROLL_X, SNOW_GROUND, r);
        snowBall(ctx, SNOW_ROLL_X, SNOW_GROUND - r, r);
        px(ctx, SNOW_ROLL_X - r + 1 + wobble * Math.max(1, r - 1), SNOW_GROUND - r, 1, 1, "#c4c8d0");
      }
      if (this.crack > 0) {
        for (let i = 0; i < 6; i++) px(ctx, SNOW_ROLL_X - 8 + i * 3, SNOW_GROUND - 2 - (i % 2) * 2, 2, 2, "#f0f0f0");
      }
      drawPal(ctx, this.skin, palX, SNOW_GROUND - 16, this.crack > 0 ? "sad" : "happy", false, this.outfit);
    } else {
      drawPal(ctx, this.skin, palX, SNOW_GROUND - 16, "happy", false, this.outfit);
    }
    this.drawSnowman(ctx);
    for (const f of this.flakes) px(ctx, f.x, f.y, 1, 1, f.color || "#f4f4f4");
    // the tray of things to dress it with
    this.drawBench(ctx);
    const dressing = this.phase === "dress" && this.judging <= 0;
    this.tray.forEach((p, i) => {
      const x = this.slotX(i);
      this.drawSlot(ctx, x);
      drawSnowPiece(ctx, p.kind, p.what, x, SNOW_TRAY_Y);
      if (!dressing) px(ctx, x, SNOW_TRAY_Y, 11, 11, "rgba(60,44,40,0.4)");
    });
    this.drawPops(ctx);
  }
}

GAMES.snowman = {
  name: "Snowman Contest", place: "xmas",
  hudLeft: true,
  tutorial: "Sprig is judging the snowman contest and his card shows the snowman he wants. Hold your finger (or the mouse, or space) to roll a snowball and let go when it fills the blue ring. " +
    "Right on the ring is 12 points, one off is 7. Roll too long and it breaks! When all the balls are stacked, tap the hat, nose, scarf and arms from his card on the tray (or press 1 to 8). " +
    "A wrong piece takes 4 points. A finished snowman wins a ribbon and a bonus, more if you're quick.",
  make: (skin, outfit, onEnd, level) => new SnowmanContest(skin, outfit, onEnd, level),
  guide: [
    { title: "Snowman Contest", text: "Sprig's card shows the snowman he wants: the balls on the left, the hat, nose, scarf and arms on the right.", box: { x: 86, y: 0, w: 42, h: 36 } },
    { title: "Rolling", text: "Hold your finger on the snow (or space) and the ball grows. Let go when it fills the blue ring. Too long and it breaks!", box: { x: 4, y: 24, w: 52, h: 28 } },
    { title: "Dressing", text: "When the snowman is stacked, tap the pieces from Sprig's card on the tray. The wrong one takes a few points.", box: { x: 2, y: 56, w: 122, h: 15 } },
  ],
};
