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
  }
  if (r > 2) px(ctx, cx - Math.round(r / 2), cy - Math.round(r / 2), 2, 1, "#ffffff");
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
    const x = 88, y = 2, w = 38;
    const kinds = Object.keys(this.card.want);
    px(ctx, x - 1, y - 1, w + 2, 34, "#3e2a1a");
    px(ctx, x, y, w, 32, "#f4ead8");
    // the balls he wants, small
    let by = y + 30;
    this.card.sizes.forEach((r, i) => {
      const rr = Math.max(1, Math.round(r / 2));
      const done = i < this.ball;
      snowRing(ctx, x + 7, by - rr, rr + 1, done ? "#6e8a4a" : "#8a8f98");
      snowBall(ctx, x + 7, by - rr, rr, "#ffffff");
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
    xmasSky(ctx);
    xmasHouses(ctx, [[6, "#7a4a3a"], [36, "#6a5a48"]]);
    xmasGround(ctx);
    xmasGarland(ctx, t, 1, 3);
    // contest flags
    for (let i = 0; i < 9; i++) {
      const fx = 4 + i * 9;
      px(ctx, fx, 9, 5, 1, "#2a2420");
      px(ctx, fx + 1, 10, 3, 2, XMAS_BULBS[i % 4]);
      px(ctx, fx + 2, 12, 1, 1, XMAS_BULBS[i % 4]);
    }
    // Sprig the judge with his card
    drawReindeer(ctx, 104, 34);
    this.drawCard(ctx);
    // the snowball you roll and the ring it should fill
    if (this.phase === "roll") {
      const want = this.target();
      snowRing(ctx, SNOW_ROLL_X, SNOW_GROUND - want, want, Math.floor(t * 4) % 2 ? "#4e6a7a" : "#7a9ab0");
      if (this.rolling) {
        const r = Math.round(this.r);
        const wobble = Math.floor(t * 12) % 2;
        snowBall(ctx, SNOW_ROLL_X, SNOW_GROUND - r, r);
        px(ctx, SNOW_ROLL_X - r + 1 + wobble * Math.max(1, r - 1), SNOW_GROUND - r, 1, 1, "#c4c8d0");
      }
      if (this.crack > 0) {
        for (let i = 0; i < 6; i++) px(ctx, SNOW_ROLL_X - 8 + i * 3, SNOW_GROUND - 2 - (i % 2) * 2, 2, 2, "#f0f0f0");
      }
      drawPal(ctx, this.skin, SNOW_ROLL_X - 20 - (this.rolling ? Math.round(this.r) : 3), SNOW_GROUND - 16,
        this.crack > 0 ? "sad" : "happy", false, this.outfit);
    } else {
      drawPal(ctx, this.skin, 22, SNOW_GROUND - 16, "happy", false, this.outfit);
    }
    this.drawSnowman(ctx);
    for (const f of this.flakes) px(ctx, f.x, f.y, 1, 1, "#f4f4f4");
    // the tray of things to dress it with
    const dressing = this.phase === "dress" && this.judging <= 0;
    this.tray.forEach((p, i) => {
      const x = this.slotX(i);
      tgSlot(ctx, x, SNOW_TRAY_Y, false);
      drawSnowPiece(ctx, p.kind, p.what, x, SNOW_TRAY_Y);
      if (!dressing) px(ctx, x, SNOW_TRAY_Y, 11, 11, "rgba(60,50,60,0.45)");
    });
    this.drawPops(ctx);
  }
}

GAMES.snowman = {
  name: "Snowman Contest", place: "xmas",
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
