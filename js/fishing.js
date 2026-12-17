// Minigame: tap the water to cast near a fish shadow. When the float dips and the ! shows up,
// tap to hook it. Then hold your finger or the mouse (or space) to reel it in, but let go when the line
// gets too tight or it snaps.

const FISH = {
  little:   { name: "a little fish", points: 10, size: 5,  speed: 14, pull: 0.6, colors: { f: "#8aa0b0", e: "#241a18" } },
  big:      { name: "a big fish",    points: 25, size: 8,  speed: 9,  pull: 1.1, colors: { f: "#c0703a", e: "#241a18" } },
  golden:   { name: "a golden fish", points: 50, size: 5,  speed: 22, pull: 1.6, colors: { f: "#d8b060", e: "#241a18" } },
  boot:     { name: "an old boot",   points: 2,  size: 5,  speed: 4,  pull: 0.2 },
  treasure: { name: "a treasure chest!", points: 80, size: 6, speed: 3, pull: 1.3 },
};

// how often each one swims around
const FISH_MIX = ["little", "little", "little", "little", "big", "big", "big", "golden", "boot", "treasure"];

const FISH_SHAPE = [
  "..ff...",
  ".fffff.f",
  "ffefffff",
  ".fffff.f",
  "..ff....",
].map(r => r.padEnd(8, "."));

const BOOT_SHAPE = [
  "bbb...",
  "bbb...",
  "bbbbbb",
  "bbbbbb",
];

const CHEST_SHAPE = [
  ".bbbbbb.",
  "bggggggb",
  "bbbyybbb",
  "bggggggb",
  "bbbbbbbb",
];

const WATER_TOP = 32;
const ROD_TIP = { x: 40, y: 21 };

class FishingPond {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.fast = GAME_LEVELS.speed[level - 1];
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.timeLeft = RULES.minigame.seconds;
    this.over = false;
    this.message = "Tap the water near a fish shadow to cast";
    this.streak = 0;

    // "ready", "waiting" (float in the water), "bite", "reel", "show"
    this.mode = "ready";
    this.float = null;
    this.hooked = null;
    this.holding = false;
    this.tension = 0;
    this.progress = 0;
    this.showTime = 0;
    this.splashes = [];
    this.fish = [];
    for (let i = 0; i < 5; i++) this.addFish();
  }

  addFish() {
    const kind = FISH_MIX[Math.floor(Math.random() * FISH_MIX.length)];
    this.fish.push({
      kind,
      x: 45 + Math.random() * 75,
      y: WATER_TOP + 8 + Math.random() * 28,
      dir: Math.random() < 0.5 ? -1 : 1,
      turn: 1 + Math.random() * 3,
    });
  }

  keyDown(key) {
    if (key === " " || key === "Enter") {
      if (this.mode === "reel") this.holding = true;
      else if (this.mode === "bite" || this.mode === "waiting") this.tap(0, 0);
      else if (this.mode === "ready") this.cast(80, 50);
    }
  }

  keyUp(key) {
    if (key === " " || key === "Enter") this.holding = false;
  }

  pointer(x) {
    this.holding = x !== null && this.mode === "reel";
  }

  tap(x, y) {
    if (this.over) return;
    if (this.mode === "ready" && y > WATER_TOP && x > 38) {
      this.cast(x, y);
    } else if (this.mode === "waiting" && !this.hooked) {
      this.message = "Cast again near a fish shadow";
      this.scare();
    } else if (this.mode === "waiting") {
      this.message = "Too early! The fish got scared";
      this.scare();
      music.blip(false);
    } else if (this.mode === "bite") {
      this.mode = "reel";
      this.tension = 30;
      this.progress = 0;
      this.holding = true;
      this.message = "Hooked! Hold to reel, let go if the line gets red";
      music.blip(true);
    }
  }

  cast(x, y) {
    this.float = { x: Math.round(x), y: Math.round(Math.max(WATER_TOP + 3, y)) };
    this.castX = this.float.x;
    this.mode = "waiting";
    this.wait = 0.3 + Math.random() * 0.6;
    this.nibbles = Math.floor(Math.random() * 3);
    this.splashes.push({ x: this.float.x, y: this.float.y, life: 0.5 });
    // the nearest fish comes to look
    let best = null;
    for (const f of this.fish) {
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < 26 && (!best || d < best.d)) best = { f, d };
    }
    this.hooked = best ? best.f : null;
    this.message = this.hooked ? "Something is coming..." : "No fish there. Tap to pull the line back";
  }

  scare() {
    if (this.hooked) {
      this.hooked.dir = this.hooked.x < this.float.x ? -1 : 1;
      this.hooked.scared = 1.5;
    }
    this.hooked = null;
    this.float = null;
    this.mode = "ready";
    this.streak = 0;
  }

  catchIt() {
    const kind = FISH[this.hooked.kind];
    const junk = this.hooked.kind === "boot";
    const bonus = junk ? 0 : this.streak * 5;
    this.score += levelPoints(kind.points + bonus, this.level);
    this.streak = junk ? 0 : this.streak + 1;
    this.message = "You caught " + kind.name + (bonus ? " +" + bonus + " streak bonus" : "");
    this.shown = this.hooked.kind;
    this.fish = this.fish.filter(f => f !== this.hooked);
    this.addFish();
    this.hooked = null;
    this.mode = "show";
    this.showTime = 1;
    music.blip(kind.points > 5);
  }

  update(dt) {
    if (this.over) return;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.over = true;
      this.onEnd(this.score);
      return;
    }
    for (const s of this.splashes) s.life -= dt;
    this.splashes = this.splashes.filter(s => s.life > 0);

    // fish swim around, except the one at the float
    for (const f of this.fish) {
      if (f === this.hooked && this.mode !== "ready") continue;
      const kind = FISH[f.kind];
      const fast = f.scared > 0 ? 3 : 1;
      if (f.scared > 0) f.scared -= dt;
      f.x += f.dir * kind.speed * fast * this.fast * dt;
      f.turn -= dt;
      if (f.x < 42 || f.x > 124 || f.turn <= 0) {
        f.dir *= -1;
        f.turn = 1 + Math.random() * 3;
        f.x = clamp(f.x, 42, 124);
      }
    }

    if (this.mode === "waiting" && this.hooked) {
      // swim up to the float, nibble a few times, then bite for real
      const f = this.hooked;
      const dx = this.float.x - f.x;
      const dy = this.float.y + 3 - f.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        f.x += (dx / d) * 20 * dt;
        f.y += (dy / d) * 20 * dt;
        f.dir = dx < 0 ? -1 : 1;
      } else {
        this.wait -= dt;
        if (this.wait <= 0) {
          if (this.nibbles > 0) {
            this.nibbles--;
            this.nibble = 0.15;
            this.wait = 0.3 + Math.random() * 0.5;
          } else {
            this.mode = "bite";
            // less time to react the longer you play
            this.bite = Math.max(0.35, 0.9 - (RULES.minigame.seconds - this.timeLeft) * 0.01) / Math.sqrt(this.fast);
            this.message = "Now!";
          }
        }
      }
    } else if (this.mode === "waiting") {
      this.wait -= dt;
    } else if (this.mode === "bite") {
      this.bite -= dt;
      if (this.bite <= 0) {
        this.message = "Too slow, it swam away";
        this.scare();
      }
    } else if (this.mode === "reel") {
      const kind = FISH[this.hooked.kind];
      // the fish tugs now and then
      const tug = Math.random() < dt * 2 ? 10 * kind.pull : 0;
      if (this.holding) {
        this.progress += (42 - kind.pull * 10) * dt;
        this.tension += ((18 * kind.pull + 6) * dt + tug) * this.fast;
      } else {
        this.tension -= 40 * dt;
        this.progress -= 3 * dt;
        this.tension += tug * 0.5;
      }
      this.tension = clamp(this.tension, 0, 100);
      this.progress = Math.max(0, this.progress);
      this.slack = this.tension <= 0 && !this.holding ? (this.slack || 0) + dt : 0;
      if (this.tension >= 100) {
        this.message = "Snap! The line broke";
        music.blip(false);
        this.scare();
      } else if (this.slack > 1.5) {
        this.message = "The line went slack and it got away";
        this.scare();
      } else if (this.progress >= 100) {
        this.catchIt();
      }
      // the float gets pulled toward the dock
      if (this.float) this.float.x = Math.round(ROD_TIP.x + 10 + (1 - this.progress / 100) * (this.castX - ROD_TIP.x - 10));
    } else if (this.mode === "show") {
      this.showTime -= dt;
      if (this.showTime <= 0) {
        this.mode = "ready";
        this.float = null;
      }
    }
    if (this.nibble > 0) this.nibble -= dt;
  }

  drawFish(ctx, kind, x, y, shadow) {
    const colors = shadow ? { f: "#2e3e4a", e: "#2e3e4a", b: "#2e3e4a", g: "#2e3e4a", y: "#2e3e4a" } : null;
    if (kind === "boot") drawGrid(ctx, BOOT_SHAPE, x, y, colors || { b: "#4a3220" });
    else if (kind === "treasure") drawGrid(ctx, CHEST_SHAPE, x, y, colors || { b: "#3e2818", g: "#8a6e4e", y: "#e8c860" });
    else if (FISH[kind].size > 6 && shadow) {
      drawGrid(ctx, FISH_SHAPE, x, y, colors);
      drawGrid(ctx, FISH_SHAPE, x + 3, y + 1, colors);
    } else drawGrid(ctx, FISH_SHAPE, x, y, colors || FISH[kind].colors);
  }

  draw(ctx) {
    px(ctx, 0, 0, 128, WATER_TOP, "#7e8a8e");
    px(ctx, 0, WATER_TOP - 8, 128, 8, "#5e6a4a");
    px(ctx, 0, WATER_TOP, 128, 72 - WATER_TOP, "#4a6070");
    const t = performance.now() / 1000;
    for (let y = WATER_TOP + 4; y < 72; y += 6)
      for (let x = ((y % 12) * 2 + Math.floor(t * 4)) % 24 - 24; x < 128; x += 24) px(ctx, x, y, 8, 1, "#5a7080");
    // reeds
    for (const rx of [118, 121, 124]) px(ctx, rx, WATER_TOP - 10 + (rx % 3), 1, 12, "#5e6a38");

    for (const f of this.fish) {
      if (f === this.hooked && this.mode === "reel") continue;
      const glint = f.kind === "golden" && Math.floor(t * 4) % 3 === 0;
      this.drawFish(ctx, f.kind, Math.round(f.x) - 4, Math.round(f.y) - 2, true);
      if (glint) px(ctx, Math.round(f.x), Math.round(f.y) - 1, 1, 1, "#e8c860");
    }

    // dock
    px(ctx, 0, 40, 36, 4, "#6e4a30");
    px(ctx, 0, 44, 36, 1, "#3e2818");
    px(ctx, 6, 44, 3, 14, "#3e2818");
    px(ctx, 26, 44, 3, 14, "#3e2818");
    // a bucket that fills up
    px(ctx, 28, 34, 7, 6, "#5a5448");
    px(ctx, 29, 34, 5, Math.min(4, this.streak + (this.score > 0 ? 1 : 0)), "#8aa0b0");

    drawPal(ctx, this.skin, 6, 24, this.mode === "bite" || this.mode === "reel" ? "happy" : "normal", false, this.outfit, activeDye());

    // rod
    const bend = this.mode === "reel" ? Math.round(this.tension / 30) : 0;
    for (let i = 0; i < 14; i++) px(ctx, 24 + i, 28 - Math.floor(i / 2) + Math.floor(i * bend / 14), 1, 1, "#3e2818");
    const tipY = ROD_TIP.y + bend;

    if (this.float) {
      const dip = this.mode === "bite" ? 3 : this.nibble > 0 ? 1 : 0;
      const fx = this.float.x;
      const fy = this.float.y + dip;
      const tight = this.mode === "reel" && this.tension > 75;
      for (let i = 0; i <= 24; i++) {
        const k = i / 24;
        const sag = this.mode === "reel" ? 0 : Math.sin(k * Math.PI) * 5;
        px(ctx, Math.round(ROD_TIP.x + (fx - ROD_TIP.x) * k), Math.round(tipY + (fy - tipY) * k + sag), 1, 1, tight ? "#c0603a" : "#c8beae");
      }
      if (this.mode === "reel") {
        this.drawFish(ctx, this.hooked.kind, fx - 2, fy, false);
      } else {
        px(ctx, fx - 1, fy - 1, 3, 2, "#a8443a");
        px(ctx, fx - 1, fy + 1, 3, 1, "#ece4d8");
      }
      if (this.mode === "bite") {
        px(ctx, fx - 4, fy + 2, 9, 1, "#8aa0b0");
        px(ctx, fx - 1, fy - 10, 2, 5, "#e8c860");
        px(ctx, fx - 1, fy - 4, 2, 1, "#e8c860");
      }
    }
    for (const s of this.splashes) {
      const r = Math.round((0.5 - s.life) * 12);
      px(ctx, s.x - r, s.y, r * 2 + 1, 1, "#a8bccc");
    }

    // tension and reel bars while reeling
    if (this.mode === "reel") {
      px(ctx, 44, 2, 80, 5, "#241a18");
      const hot = this.tension > 75 ? "#c0603a" : this.tension > 45 ? "#d8b060" : "#7a8a5e";
      px(ctx, 45, 3, Math.round(78 * this.tension / 100), 3, hot);
      px(ctx, 44, 9, 80, 4, "#241a18");
      px(ctx, 45, 10, Math.round(78 * Math.min(100, this.progress) / 100), 2, "#a8bccc");
    }

    if (this.mode === "show" && this.shown) {
      const y = WATER_TOP - 4 - Math.round((1 - this.showTime) * 12);
      this.drawFish(ctx, this.shown, 36, y, false);
    }
  }

  hudText() {
    const streak = this.streak > 1 ? "   Streak x" + this.streak : "";
    return "Lv " + this.level + "  Score " + this.score + "   Time " + Math.ceil(Math.max(0, this.timeLeft)) + streak + "   " + this.message;
  }
}
