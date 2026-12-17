// Minigame: soap bubbles float up. Pop the ones that match the colour at the top.

const BUBBLE_COLORS = {
  rose:  { name: "pink",   fill: "#c98a7e", edge: "#7e4a44" },
  sky:   { name: "blue",   fill: "#8aa0b0", edge: "#4a6070" },
  moss:  { name: "green",  fill: "#8a9a52", edge: "#4e5a30" },
  honey: { name: "yellow", fill: "#d8b060", edge: "#8a6a2a" },
};

const BUBBLE_SHAPE = [
  "..ooo..",
  ".offfo.",
  "owffffo",
  "offfffo",
  "offfffo",
  ".offfo.",
  "..ooo..",
];

class BubblePop {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.fast = GAME_LEVELS.speed[level - 1];
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.timeLeft = 45;
    this.bubbles = [];
    this.pops = [];
    this.spawnTimer = 0;
    this.targetTimer = 0;
    this.target = "rose";
    this.happy = 0;
    this.sad = 0;
    this.over = false;
  }

  keyDown() {}
  keyUp() {}
  pointer() {}

  // a tap or click, in canvas pixels
  tap(x, y) {
    const reach = 5 + hitSlop();
    for (const b of this.bubbles) {
      if (Math.abs(x - (b.x + 3)) < reach && Math.abs(y - (b.y + 3)) < reach && !b.gone) {
        b.gone = true;
        const good = b.color === this.target;
        this.score = Math.max(0, this.score + (good ? levelPoints(10, this.level) : -5 * this.level));
        this.pops.push({ x: b.x, y: b.y, life: 0.3 });
        if (good) this.happy = 0.3;
        else this.sad = 0.4;
        music.blip(good);
        return;
      }
    }
  }

  update(dt) {
    if (this.over) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.over = true;
      this.onEnd(this.score);
      return;
    }
    const played = 45 - this.timeLeft;

    // new colour to look for every 8 seconds
    this.targetTimer -= dt;
    if (this.targetTimer <= 0) {
      // the colour changes faster on higher levels
      this.targetTimer = Math.max(4, 8 - (this.level - 1));
      const colors = Object.keys(BUBBLE_COLORS).filter(c => c !== this.target);
      this.target = colors[Math.floor(Math.random() * colors.length)];
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Math.max(0.3, 0.6 - played * 0.006) / this.fast;
      const colors = Object.keys(BUBBLE_COLORS);
      this.bubbles.push({
        x: 4 + Math.random() * 114,
        y: 72,
        speed: (12 + played * 0.3 + Math.random() * 8) * this.fast,
        wobble: Math.random() * 6,
        color: Math.random() < 0.4 ? this.target : colors[Math.floor(Math.random() * colors.length)],
      });
    }

    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      b.wobble += dt * 3;
      if (b.y < 8) b.gone = true;
    }
    this.bubbles = this.bubbles.filter(b => !b.gone);
    for (const p of this.pops) p.life -= dt;
    this.pops = this.pops.filter(p => p.life > 0);
    if (this.happy > 0) this.happy -= dt;
    if (this.sad > 0) this.sad -= dt;
  }

  draw(ctx) {
    drawTiles(ctx, "#5e7270", "#4e605e", 8, 72);

    // the colour to pop
    const t = BUBBLE_COLORS[this.target];
    px(ctx, 54, 1, 20, 7, "#241a18");
    px(ctx, 55, 2, 18, 5, t.fill);

    for (const b of this.bubbles) {
      const c = BUBBLE_COLORS[b.color];
      drawGrid(ctx, BUBBLE_SHAPE, b.x + Math.round(Math.sin(b.wobble)), b.y, { o: c.edge, f: c.fill, w: "#f4ead8" });
    }
    for (const p of this.pops) {
      px(ctx, p.x, p.y + 3, 1, 1, "#f4ead8");
      px(ctx, p.x + 6, p.y + 3, 1, 1, "#f4ead8");
      px(ctx, p.x + 3, p.y, 1, 1, "#f4ead8");
      px(ctx, p.x + 3, p.y + 6, 1, 1, "#f4ead8");
    }

    let face = "normal";
    if (this.happy > 0) face = "happy";
    if (this.sad > 0) face = "sad";
    drawPal(ctx, this.skin, 2, 52, face, false, this.outfit, activeDye());
  }

  hudText() {
    return "Lv " + this.level + "  Pop " + BUBBLE_COLORS[this.target].name + "!   Score " + this.score + "   Time " + Math.ceil(Math.max(0, this.timeLeft));
  }
}
