// Minigame: treats fall from the sky, catch them, dodge the burnt toast.

const TREATS = [
  { icon: "apple",  points: 10,  chance: 40 },
  { icon: "cookie", points: 15,  chance: 30 },
  { icon: "candy",  points: 30,  chance: 10 },
  { icon: "toast",  points: -15, chance: 20 },
];

// from level 3 on there is more burnt toast
function pickTreat(level) {
  const extraToast = level >= 3 ? (level - 2) * 6 : 0;
  let roll = Math.random() * (100 + extraToast);
  for (const t of TREATS) {
    roll -= t.chance + (t.points < 0 ? extraToast : 0);
    if (roll < 0) return t;
  }
  return TREATS[0];
}

class SnackCatch {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.fast = GAME_LEVELS.speed[level - 1];
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.timeLeft = RULES.minigame.seconds;
    this.palX = 54;
    this.palY = 46;
    this.facingLeft = false;
    this.treats = [];
    this.pops = [];
    this.spawnTimer = 0;
    this.stunned = 0;
    this.happy = 0;
    this.keys = {};
    this.pointerX = null;
    this.over = false;
  }

  keyDown(key) { this.keys[key] = true; }
  keyUp(key) { this.keys[key] = false; }
  pointer(x) { this.pointerX = x; }

  update(dt) {
    if (this.over) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.over = true;
      this.onEnd(this.score);
      return;
    }

    const played = RULES.minigame.seconds - this.timeLeft;
    const speed = 70 * Math.sqrt(this.fast);
    let move = 0;
    if (this.keys.ArrowLeft || this.keys.a) move = -1;
    if (this.keys.ArrowRight || this.keys.d) move = 1;
    if (this.pointerX !== null) {
      const middle = this.palX + 10;
      if (this.pointerX < middle - 2) move = -1;
      else if (this.pointerX > middle + 2) move = 1;
    }
    if (this.stunned > 0) {
      move = 0;
      this.stunned -= dt;
    }
    if (move !== 0) this.facingLeft = move < 0;
    this.palX = clamp(this.palX + move * speed * dt, -2, 110);

    // more treats and faster the longer you play
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.45, 0.9 - played * 0.012) / this.fast;
      const treat = pickTreat(this.level);
      this.treats.push({ ...treat, points: levelPoints(treat.points, this.level), x: 2 + Math.random() * 119, y: -6,
        speed: (25 + played * 0.6 + Math.random() * 8) * this.fast });
    }

    for (const t of this.treats) {
      t.y += t.speed * dt;
      const caught = t.x + 5 > this.palX + 2 && t.x < this.palX + 18 && t.y + 5 > this.palY + 2 && t.y < this.palY + 10;
      if (caught) {
        t.gone = true;
        this.score = Math.max(0, this.score + t.points);
        music.blip(t.points > 0);
        if (t.points < 0) {
          this.stunned = 0.6;
          this.pops.push({ icon: "stink", x: this.palX + 8, y: this.palY - 6, life: 0.8 });
        } else {
          this.happy = 0.3;
          this.pops.push({ icon: "heart", x: t.x, y: t.y - 4, life: 0.8 });
        }
      }
      if (t.y > 72) t.gone = true;
    }
    this.treats = this.treats.filter(t => !t.gone);

    for (const p of this.pops) {
      p.y -= 12 * dt;
      p.life -= dt;
    }
    this.pops = this.pops.filter(p => p.life > 0);
    if (this.happy > 0) this.happy -= dt;
  }

  draw(ctx) {
    px(ctx, 0, 0, 128, 72, "#7e7a7c");
    px(ctx, 0, 20, 128, 42, "#948a82");
    px(ctx, 14, 10, 14, 4, "#b8aea0");
    px(ctx, 18, 8, 6, 2, "#b8aea0");
    px(ctx, 84, 16, 18, 4, "#b8aea0");
    px(ctx, 88, 14, 8, 2, "#b8aea0");
    px(ctx, 0, 62, 128, 10, "#5a5a34");
    px(ctx, 0, 62, 128, 1, "#3a3a22");

    for (const t of this.treats) drawIcon(ctx, t.icon, t.x, t.y);

    let face = "normal";
    if (this.stunned > 0) face = "sad";
    else if (this.happy > 0) face = "eat";
    drawPal(ctx, this.skin, this.palX, this.palY, face, this.facingLeft, this.outfit, activeDye());

    for (const p of this.pops) drawIcon(ctx, p.icon, p.x, p.y);
  }

  hudText() {
    return "Lv " + this.level + "  Score " + this.score + "   Time " + Math.ceil(Math.max(0, this.timeLeft));
  }
}
