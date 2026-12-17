// Minigame: Lantern Pairs. Paper lanterns hang in rows, each hides a picture.
// Tap two to light them up. Same picture = a pair, and they stay lit.
// Clear the whole board for a bonus and a new one comes. Pairs in a row give more points.

const PAIR_ICONS = ["apple", "cookie", "candy", "fish", "carrot", "bread", "cheese", "berries",
  "milk", "pancake", "yogurt", "heart", "acorn", "snowflake", "banana", "drop"];

// higher levels get more lanterns, never faster flips. Every board starts with a peek
// so you can always see the pictures, bigger boards get a slightly longer one
const PAIR_BOARDS = [
  { cols: 6, rows: 3, peek: 2.5 },
  { cols: 6, rows: 4, peek: 2.5 },
  { cols: 8, rows: 3, peek: 2.5 },
  { cols: 7, rows: 4, peek: 3 },
  { cols: 8, rows: 4, peek: 3 },
];

// how long a wrong pair stays lit, same on every level
const PAIR_LOOK = 1;

class LanternPairs {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.timeLeft = RULES.minigame.seconds;
    this.over = false;
    this.streak = 0;
    this.boards = 0;
    this.happy = 0;
    this.sad = 0;
    this.deal();
  }

  deal() {
    const board = PAIR_BOARDS[this.level - 1];
    this.cols = board.cols;
    this.rows = board.rows;
    const pairs = (this.cols * this.rows) / 2;
    const icons = [...PAIR_ICONS].sort(() => Math.random() - 0.5).slice(0, pairs);
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
    // the board fits next to the Pal on the left
    const areaX = 24, areaY = 9, areaW = 102, areaH = 61;
    this.w = Math.floor(areaW / this.cols) - 2;
    this.h = Math.floor(areaH / this.rows) - 2;
    this.cards = deck.map((icon, i) => ({
      icon,
      x: areaX + (i % this.cols) * (this.w + 2),
      y: areaY + Math.floor(i / this.cols) * (this.h + 2),
      open: false,
      done: false,
      glow: 0,
    }));
    this.picked = [];
    this.wait = 0;
    this.peek = board.peek;
  }

  keyDown() {}
  keyUp() {}
  pointer() {}

  tap(x, y) {
    if (this.over || this.peek > 0 || this.wait > 0) return;
    const reach = hitSlop() / 2;
    const card = this.cards.find(c => !c.done && !c.open &&
      x >= c.x - reach && x < c.x + this.w + reach && y >= c.y - reach && y < c.y + this.h + reach);
    if (!card) return;
    card.open = true;
    this.picked.push(card);
    music.sfx("tick");
    if (this.picked.length < 2) return;

    const [a, b] = this.picked;
    if (a.icon === b.icon) {
      a.done = b.done = true;
      a.glow = b.glow = 0.5;
      this.streak++;
      this.score += levelPoints(20 + (this.streak - 1) * 5, this.level);
      this.picked = [];
      this.happy = 0.4;
      music.blip(true);
      if (this.cards.every(c => c.done)) {
        this.boards++;
        this.score += levelPoints(50, this.level);
        this.wait = 0.8;
        this.redeal = true;
      }
    } else {
      this.streak = 0;
      this.sad = 0.4;
      this.wait = PAIR_LOOK;
      music.blip(false);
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
    if (this.peek > 0) this.peek -= dt;
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) {
        if (this.redeal) {
          this.redeal = false;
          this.deal();
        } else {
          for (const c of this.picked) c.open = false;
          this.picked = [];
        }
      }
    }
    for (const c of this.cards) if (c.glow > 0) c.glow -= dt;
    if (this.happy > 0) this.happy -= dt;
    if (this.sad > 0) this.sad -= dt;
  }

  draw(ctx) {
    // a dusky garden at night
    px(ctx, 0, 0, 128, 72, "#2a2436");
    px(ctx, 0, 56, 128, 16, "#2e3a26");
    px(ctx, 0, 6, 128, 1, "#4a3a2a");
    for (const [sx, sy] of [[6, 3], [40, 2], [90, 4], [118, 2], [70, 1]]) px(ctx, sx, sy, 1, 1, "#d8cfc4");

    for (const c of this.cards) {
      const lit = c.open || c.done || this.peek > 0;
      // string
      px(ctx, c.x + Math.floor(this.w / 2), c.y - 2, 1, 2, "#4a3a2a");
      // lantern
      px(ctx, c.x, c.y, this.w, this.h, "#3e2818");
      px(ctx, c.x + 1, c.y + 1, this.w - 2, this.h - 2, lit ? (c.done ? "#e8c860" : "#d8a858") : "#8a3a30");
      if (!lit) {
        px(ctx, c.x + 1, c.y + Math.floor(this.h / 3), this.w - 2, 1, "#6e2a22");
        px(ctx, c.x + 1, c.y + Math.floor((this.h * 2) / 3), this.w - 2, 1, "#6e2a22");
      } else {
        drawIcon(ctx, c.icon, c.x + Math.floor((this.w - 5) / 2), c.y + Math.floor((this.h - 5) / 2));
      }
      if (c.glow > 0) {
        px(ctx, c.x - 1, c.y - 1, this.w + 2, 1, "#f4e4a0");
        px(ctx, c.x - 1, c.y + this.h, this.w + 2, 1, "#f4e4a0");
      }
    }

    let face = "normal";
    if (this.happy > 0) face = "happy";
    if (this.sad > 0) face = "sad";
    drawPal(ctx, this.skin, 1, 52, face, false, this.outfit, activeDye());
  }

  hudText() {
    const streak = this.streak > 1 ? "   " + this.streak + " in a row!" : "";
    const peek = this.peek > 0 ? "   Remember them!" : "";
    return "Lv " + this.level + "  Score " + this.score + "   Time " + Math.ceil(Math.max(0, this.timeLeft)) + streak + peek;
  }
}
