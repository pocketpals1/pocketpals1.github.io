// Minigame: Garden Dash. Your Pal runs along the garden path by itself.
// Tap (or space) to jump over logs and stones, tap again in the air for a second jump.
// Grab berries and stars on the way. Bumping into something makes your Pal trip.
// Little clocks give a few extra seconds, so a good run lasts longer than 45 seconds

const DASH_GROUND = 58;

const DASH_THINGS = {
  log:     { w: 8, h: 5, bad: true },
  stone:   { w: 5, h: 4, bad: true },
  bush:    { w: 9, h: 8, bad: true },
  berries: { w: 5, h: 5, points: 15 },
  candy:   { w: 5, h: 5, points: 40 },
  clock:   { w: 5, h: 5, points: 0, seconds: 4 },
};

// a run can't get more than this many extra seconds from clocks
const DASH_MAX_BONUS = 30;

class GardenDash {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.fast = GAME_LEVELS.speed[level - 1];
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.timeLeft = RULES.minigame.seconds;
    this.over = false;
    this.palY = DASH_GROUND - 16;
    this.vy = 0;
    this.jumps = 0;
    this.trip = 0;
    this.happy = 0;
    this.things = [];
    this.pops = [];
    this.spawn = 1;
    this.scroll = 0;
    this.runPoints = 0;
    this.played = 0;
    this.bonus = 0;
  }

  get onGround() {
    return this.palY >= DASH_GROUND - 16;
  }

  jump() {
    if (this.over || this.trip > 0) return;
    if (this.onGround) this.jumps = 0;
    if (this.jumps >= 2) return;
    this.vy = this.jumps === 0 ? -95 : -80;
    this.jumps++;
    music.sfx("tick");
  }

  keyDown(key) {
    if (key === " " || key === "ArrowUp" || key === "w" || key === "Enter") this.jump();
  }
  keyUp() {}
  pointer() {}
  tap() { this.jump(); }

  update(dt) {
    if (this.over) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.over = true;
      // the server won't take more than this, even after a very long run
      this.score = Math.min(this.score, Math.round(RULES.minigame.maxScore * GAME_LEVELS.points[this.level - 1]));
      this.onEnd(this.score);
      return;
    }
    this.played += dt;
    const played = Math.min(this.played, 60);
    // the path gets faster the longer you run
    const speed = (this.trip > 0 ? 15 : 38 + played * 0.7) * this.fast;
    this.scroll += speed * dt;

    // points for every bit of running
    this.runPoints += dt * (this.trip > 0 ? 0 : 4);
    while (this.runPoints >= 1) {
      this.runPoints -= 1;
      this.score += levelPoints(1, this.level);
    }

    this.vy += 260 * dt;
    this.palY = Math.min(DASH_GROUND - 16, this.palY + this.vy * dt);
    if (this.onGround) this.vy = 0;
    if (this.trip > 0) this.trip -= dt;
    if (this.happy > 0) this.happy -= dt;

    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = (1.1 + Math.random() * 0.9) / Math.sqrt(this.fast) - Math.min(0.4, played * 0.008);
      const roll = Math.random();
      let kind = roll < 0.35 ? "log" : roll < 0.55 ? "stone" : roll < 0.65 ? "bush" : roll < 0.86 ? "berries" : roll < 0.92 ? "candy" : "clock";
      if (kind === "bush" && this.level < 3) kind = "log";
      if (kind === "clock" && this.bonus >= DASH_MAX_BONUS) kind = "berries";
      const t = DASH_THINGS[kind];
      const high = !t.bad && Math.random() < 0.5;
      this.things.push({ kind, x: 130, y: t.bad ? DASH_GROUND - t.h : DASH_GROUND - (high ? 26 : 8) });
    }

    const palBox = { x: 14, y: this.palY + 4, w: 14, h: 11 };
    for (const t of this.things) {
      t.x -= speed * dt;
      const k = DASH_THINGS[t.kind];
      const hit = t.x < palBox.x + palBox.w && t.x + k.w > palBox.x && t.y < palBox.y + palBox.h && t.y + k.h > palBox.y;
      if (hit && !t.gone) {
        t.gone = true;
        if (k.bad) {
          this.trip = 0.8;
          this.score = Math.max(0, this.score - 10 * this.level);
          this.pops.push({ icon: "stink", x: 20, y: this.palY - 6, life: 0.8 });
          music.blip(false);
        } else if (k.seconds) {
          const extra = Math.min(k.seconds, DASH_MAX_BONUS - this.bonus);
          this.bonus += extra;
          this.timeLeft += extra;
          this.happy = 0.3;
          this.pops.push({ icon: "clock", x: t.x, y: t.y - 5, life: 0.6, plus: extra });
          music.blip(true);
        } else {
          this.score += levelPoints(k.points, this.level);
          this.happy = 0.3;
          this.pops.push({ icon: "heart", x: t.x, y: t.y - 5, life: 0.6 });
          music.blip(true);
        }
      }
      if (t.x < -12) t.gone = true;
    }
    this.things = this.things.filter(t => !t.gone);
    for (const p of this.pops) {
      p.y -= 12 * dt;
      p.life -= dt;
    }
    this.pops = this.pops.filter(p => p.life > 0);
  }

  draw(ctx) {
    px(ctx, 0, 0, 128, 72, "#8a8a7a");
    // hills far away move slowly
    const far = Math.floor(this.scroll * 0.2) % 64;
    for (let i = -1; i < 3; i++) {
      px(ctx, i * 64 - far + 4, 34, 40, 10, "#6e7a5a");
      px(ctx, i * 64 - far + 12, 30, 24, 4, "#6e7a5a");
    }
    px(ctx, 0, 44, 128, 14, "#5e6a48");
    // fence posts
    const near = Math.floor(this.scroll * 0.6) % 16;
    for (let x = -near; x < 128; x += 16) px(ctx, x, 46, 2, 12, "#5e4430");
    px(ctx, 0, 49, 128, 1, "#5e4430");
    // the path
    px(ctx, 0, DASH_GROUND, 128, 14, "#7a6448");
    const dots = Math.floor(this.scroll) % 12;
    for (let x = -dots; x < 128; x += 12) px(ctx, x, DASH_GROUND + 5, 3, 1, "#5e4a34");

    for (const t of this.things) {
      const x = Math.round(t.x);
      if (t.kind === "log") {
        px(ctx, x, t.y, 8, 5, "#5e3a24");
        px(ctx, x + 6, t.y + 1, 2, 3, "#c8a070");
      } else if (t.kind === "stone") {
        px(ctx, x + 1, t.y, 3, 1, "#8a8478");
        px(ctx, x, t.y + 1, 5, 3, "#6e6a60");
      } else if (t.kind === "bush") {
        px(ctx, x + 1, t.y, 7, 3, "#4e5a30");
        px(ctx, x, t.y + 3, 9, 5, "#3e4a26");
      } else {
        drawIcon(ctx, t.kind, x, t.y);
      }
    }

    let face = "normal";
    if (this.trip > 0) face = "sad";
    else if (this.happy > 0) face = "happy";
    const bob = this.onGround && this.trip <= 0 ? Math.floor(this.scroll / 6) % 2 : 0;
    drawPal(ctx, this.skin, 10, Math.round(this.palY) - bob, face, false, this.outfit, activeDye());
    for (const p of this.pops) {
      drawIcon(ctx, p.icon, p.x, p.y);
      if (p.plus) {
        px(ctx, p.x + 7, p.y + 2, 3, 1, "#efe4d0");
        px(ctx, p.x + 8, p.y + 1, 1, 3, "#efe4d0");
        drawNumber(ctx, p.plus, p.x + 11, p.y, "#efe4d0");
      }
    }
  }

  hudText() {
    return "Lv " + this.level + "  Score " + this.score + "   Time " + Math.ceil(Math.max(0, this.timeLeft));
  }
}
