// Minigame: drop treats into a big jar. They tumble and stack, and two of the same that touch
// squash together into the next bigger treat. The game ends when the pile spills over the top

// smallest to biggest, r is the radius in canvas pixels
const JAR_TREATS = [
  { name: "Kibble",  r: 2,  edge: "#4e3020" },
  { name: "Biscuit", r: 3,  edge: "#7e5a2a" },
  { name: "Bone",    r: 4,  edge: "#5e4a3a" },
  { name: "Cookie",  r: 5,  edge: "#6e4a2a" },
  { name: "Cupcake", r: 6,  edge: "#5e3a2a" },
  { name: "Donut",   r: 7,  edge: "#6e4a2a" },
  { name: "Pie",     r: 8,  edge: "#6e4a2a" },
  { name: "Pudding", r: 9,  edge: "#5e3a2a" },
  { name: "Giant cake", r: 11, edge: "#5e3a2a" },
];

// points for making each treat, by its place in the list. two giant cakes make a big bonus
const JAR_POINTS = [0, 1, 2, 3, 5, 8, 11, 15, 20];
const JAR_CAKE_BONUS = 60;

// the inside of the jar
const JAR = { left: 43, right: 87, top: 15, floor: 67 };

// a few spots for sprinkles and chips that look random but stay the same
function jarSpeck(dx, dy, seed) {
  return ((dx * 7 + dy * 13 + seed * 5) % 11 + 11) % 11 === 0;
}

// is this pixel part of the treat? most are round, the donut has a hole
function jarInside(tier, dx, dy) {
  const r = JAR_TREATS[tier].r;
  const d = dx * dx + dy * dy;
  if (tier === 5 && d <= 3) return false;
  return d <= (r + 0.4) ** 2;
}

// colour of a pixel inside the treat (not the outline)
function jarColor(tier, dx, dy) {
  const r = JAR_TREATS[tier].r;
  const d = Math.sqrt(dx * dx + dy * dy);
  const shine = dx === -Math.round(r * 0.5) && dy === -Math.round(r * 0.5);
  switch (tier) {
    case 0:
      return dx === -1 && dy === -1 ? "#b07a50" : "#8a5a3a";
    case 1:
      if (shine) return "#ecc890";
      return (dx === -1 && dy === -1) || (dx === 1 && dy === 0) || (dx === -1 && dy === 1) || (dx === 1 && dy === 2) ? "#8a6a3a" : "#d0a060";
    case 3:
      if (shine) return "#e8b878";
      return jarSpeck(dx, dy, 1) ? "#3e2818" : "#c08a4a";
    case 4:
      if (dx === 0 && dy <= -r + 2) return "#a8443a";
      if (dy >= 1) return Math.abs(dx) % 2 === 0 ? "#a8443a" : "#8a3a30";
      if (dy === 0 && Math.abs(dx) % 3 === 1) return "#c98a7e";
      return shine ? "#fffaf0" : "#ece4d8";
    case 5:
      if (d > r - 1.6 && dy > -1) return "#c08a4a";
      if (jarSpeck(dx, dy, 2)) return ["#e8c860", "#8aa0b0", "#f4ead8"][(dx + 9) % 3];
      return shine ? "#e4b0a4" : "#c98a7e";
    case 6:
      if (d > r - 1.5) return "#d8a050";
      if (Math.abs(dx) % 3 === 1 || Math.abs(dy) % 3 === 1) return "#e8c070";
      return "#8a3a40";
    case 7:
      if (dy < -3 || (dy === -3 && Math.abs(dx) % 3 !== 0) || (dy === -2 && Math.abs(dx) % 3 === 1)) {
        if (dx === 0 && dy <= -r + 2) return "#a8443a";
        return "#7e4a2a";
      }
      return shine || (dx === -5 && dy === 0) ? "#ecd090" : "#d8b060";
    case 8:
      if (dy <= -r + 2 && Math.abs(dx) <= 1) return "#a8443a";
      if (dy < -5) return "#ece4d8";
      if (dy === -5 && Math.abs(dx) % 3 !== 2) return "#ece4d8";
      if (Math.floor((dy + 11) / 3) % 2 === 0) return "#c98a7e";
      return jarSpeck(dx, dy, 3) ? "#a8443a" : "#ece4d8";
  }
}

// the bone isn't round, so it has its own picture
const JAR_BONE = [
  ".........",
  ".oo...oo.",
  "ohhooohho",
  "owwhhhhwo",
  ".owwwwwo.",
  "owwwwwwwo",
  "owwooowwo",
  ".oo...oo.",
  ".........",
];

// every treat is drawn once into a little picture and copied after that
const JAR_PICTURES = [];
function jarPicture(tier) {
  if (JAR_PICTURES[tier]) return JAR_PICTURES[tier];
  const r = JAR_TREATS[tier].r;
  const size = r * 2 + 1;
  const pic = document.createElement("canvas");
  pic.width = size;
  pic.height = size;
  const c = pic.getContext("2d");
  if (tier === 2) {
    drawGrid(c, JAR_BONE, 0, 0, { o: JAR_TREATS[2].edge, w: "#e4d8c4", h: "#f4ead8" });
    JAR_PICTURES[tier] = pic;
    return pic;
  }
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (!jarInside(tier, dx, dy)) continue;
      const edge = !jarInside(tier, dx + 1, dy) || !jarInside(tier, dx - 1, dy) ||
        !jarInside(tier, dx, dy + 1) || !jarInside(tier, dx, dy - 1);
      px(c, dx + r, dy + r, 1, 1, edge ? JAR_TREATS[tier].edge : jarColor(tier, dx, dy));
    }
  }
  JAR_PICTURES[tier] = pic;
  return pic;
}

function drawJarTreat(ctx, tier, x, y) {
  const r = JAR_TREATS[tier].r;
  ctx.drawImage(jarPicture(tier), Math.round(x) - r, Math.round(y) - r);
}

class TreatJar {
  constructor(skinId, outfit, onEnd, level = 1) {
    this.level = level;
    this.gravity = 150 * GAME_LEVELS.speed[level - 1];
    // higher levels hand you bigger treats, that fills the jar faster
    this.pool = [3, 3, 4, 4, 5][level - 1];
    this.skin = skinId;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.score = 0;
    this.treats = [];
    this.pops = [];
    this.aim = (JAR.left + JAR.right) / 2;
    this.held = this.pick();
    this.next = this.pick();
    this.wait = 0;
    this.holding = false;
    this.keys = {};
    this.danger = 0;
    this.spill = 0;
    this.biggest = 0;
    this.happy = 0;
    this.over = false;
  }

  pick() {
    // small treats come more often
    const roll = Math.random();
    return Math.min(this.pool - 1, Math.floor(roll * roll * this.pool));
  }

  keyDown(key) {
    this.keys[key] = true;
    if (key === " " || key === "ArrowDown" || key === "s" || key === "Enter") this.drop();
  }

  keyUp(key) {
    this.keys[key] = false;
  }

  // touch and slide to aim, let go to drop
  pointer(x) {
    if (x === null) {
      if (this.holding) this.drop();
      this.holding = false;
      return;
    }
    this.holding = true;
    this.aim = x;
  }

  drop() {
    if (this.wait > 0 || this.spill > 0 || this.over) return;
    const r = JAR_TREATS[this.held].r;
    this.aim = clamp(this.aim, JAR.left + r + 0.5, JAR.right - r - 0.5);
    this.treats.push({ tier: this.held, x: this.aim, y: 9 - r * 0.3, vx: (Math.random() - 0.5) * 0.4, vy: 0, age: 0 });
    this.held = this.next;
    this.next = this.pick();
    this.wait = 0.45;
    music.sfx("tick");
  }

  // round size for bumping, a tiny bit bigger than the picture so they look like they touch
  size(t) {
    return JAR_TREATS[t.tier].r + 0.5;
  }

  physics(h) {
    const list = this.treats;
    for (const t of list) {
      t.vy += this.gravity * h;
      t.vx *= 1 - 0.8 * h;
      t.vy *= 1 - 0.3 * h;
      t.x += t.vx * h;
      t.y += t.vy * h;
    }
    const merges = [];
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const ra = this.size(a);
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          const rb = this.size(b);
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          const reach = ra + rb;
          const d2 = dx * dx + dy * dy;
          if (d2 >= reach * reach) continue;
          if (a.tier === b.tier && round === 0) merges.push([a, b]);
          let d = Math.sqrt(d2);
          if (d < 0.001) {
            dx = Math.random() - 0.5;
            dy = -1;
            d = Math.hypot(dx, dy);
          }
          const nx = dx / d;
          const ny = dy / d;
          const ma = ra * ra;
          const mb = rb * rb;
          const push = (reach - d) * 0.8;
          a.x -= nx * push * mb / (ma + mb);
          a.y -= ny * push * mb / (ma + mb);
          b.x += nx * push * ma / (ma + mb);
          b.y += ny * push * ma / (ma + mb);
          if (round > 0) continue;
          const along = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (along < 0) {
            const k = -1.1 * along / (1 / ma + 1 / mb);
            a.vx -= k * nx / ma;
            a.vy -= k * ny / ma;
            b.vx += k * nx / mb;
            b.vy += k * ny / mb;
          }
          // a little rubbing so piles don't slide forever
          const side = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx;
          const f = -side * 0.08 / (1 / ma + 1 / mb);
          a.vx -= f * -ny / ma;
          a.vy -= f * nx / ma;
          b.vx += f * -ny / mb;
          b.vy += f * nx / mb;
        }
      }
      for (const t of list) this.walls(t);
    }
    this.merge(merges);
  }

  walls(t) {
    const r = this.size(t);
    if (t.x - r < JAR.left) {
      t.x = JAR.left + r;
      if (t.vx < 0) t.vx *= -0.2;
    }
    if (t.x + r > JAR.right) {
      t.x = JAR.right - r;
      if (t.vx > 0) t.vx *= -0.2;
    }
    if (t.y + r > JAR.floor) {
      t.y = JAR.floor - r;
      if (t.vy > 0) t.vy *= -0.15;
      t.vx *= 0.96;
    }
  }

  merge(pairs) {
    const used = new Set();
    for (const [a, b] of pairs) {
      if (used.has(a) || used.has(b)) continue;
      used.add(a);
      used.add(b);
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const last = a.tier === JAR_TREATS.length - 1;
      if (last) {
        this.score += levelPoints(JAR_CAKE_BONUS, this.level);
        this.burst(x, y, 16, "#e8c860");
      } else {
        const tier = a.tier + 1;
        this.treats.push({ tier, x, y, vx: (a.vx + b.vx) / 2, vy: Math.min(a.vy, b.vy) - 10, age: 0.5 });
        this.score += levelPoints(JAR_POINTS[tier], this.level);
        this.biggest = Math.max(this.biggest, tier);
        this.burst(x, y, 4 + tier, "#f4ead8");
      }
      this.happy = 0.4;
      music.sfx("pop");
    }
    if (used.size) this.treats = this.treats.filter(t => !used.has(t));
  }

  burst(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = 20 + Math.random() * 20;
      this.pops.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.35, color });
    }
  }

  update(dt) {
    if (this.over) return;
    dt = Math.min(dt, 0.05);
    if (this.happy > 0) this.happy -= dt;
    for (const p of this.pops) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.pops = this.pops.filter(p => p.life > 0);

    // the pile spilled over: let it tumble a moment, then the game ends
    if (this.spill > 0) {
      this.spill -= dt;
      for (const t of this.treats) {
        t.vy += 60 * dt;
        t.y += t.vy * dt * 0.3;
      }
      if (this.spill <= 0) {
        this.over = true;
        const top = Math.round(RULES.minigame.maxScore * GAME_LEVELS.points[this.level - 1]);
        this.onEnd(Math.min(this.score, top));
      }
      return;
    }

    if (this.wait > 0) this.wait -= dt;
    const move = 45 * dt;
    if (this.keys.ArrowLeft || this.keys.a) this.aim -= move;
    if (this.keys.ArrowRight || this.keys.d) this.aim += move;
    const r = JAR_TREATS[this.held].r;
    this.aim = clamp(this.aim, JAR.left + r + 0.5, JAR.right - r - 0.5);

    const steps = 6;
    for (let i = 0; i < steps; i++) this.physics(dt / steps);
    for (const t of this.treats) t.age += dt;

    // a treat that has settled above the rim for a while means the jar is too full
    const tooHigh = this.treats.some(t => t.age > 1.5 && t.y - this.size(t) < JAR.top && Math.abs(t.vy) < 25);
    if (tooHigh) this.danger += dt;
    else this.danger = Math.max(0, this.danger - dt * 2);
    if (this.danger > 2) {
      this.spill = 1.2;
      this.burst((JAR.left + JAR.right) / 2, JAR.top, 12, "#c98a7e");
      music.blip(false);
    }
  }

  draw(ctx) {
    drawTiles(ctx, "#6e6450", "#5e5444", 6, 64);
    px(ctx, 0, 64, 128, 8, "#5a3e2a");
    px(ctx, 0, 64, 128, 1, "#7e5a3a");

    // the glass jar
    ctx.fillStyle = "rgba(200, 220, 230, 0.12)";
    ctx.fillRect(JAR.left, JAR.top - 2, JAR.right - JAR.left, JAR.floor - JAR.top + 2);
    px(ctx, JAR.left - 2, JAR.top - 1, 2, JAR.floor - JAR.top + 3, "#a8b8c0");
    px(ctx, JAR.right, JAR.top - 1, 2, JAR.floor - JAR.top + 3, "#a8b8c0");
    px(ctx, JAR.left - 2, JAR.floor, JAR.right - JAR.left + 4, 2, "#a8b8c0");
    px(ctx, JAR.left - 3, JAR.top - 3, 4, 2, "#c8d4d8");
    px(ctx, JAR.right - 1, JAR.top - 3, 4, 2, "#c8d4d8");
    px(ctx, JAR.left + 2, JAR.top + 4, 1, 14, "rgba(244, 244, 244, 0.35)");

    // the rim line goes red and blinks when the pile is too high
    const blink = this.danger > 0 && Math.floor(this.danger * 6) % 2 === 0;
    for (let x = JAR.left; x < JAR.right; x += 3) px(ctx, x, JAR.top, 2, 1, blink ? "#c04a3a" : "rgba(244, 234, 216, 0.25)");

    for (const t of this.treats) drawJarTreat(ctx, t.tier, t.x, t.y);

    // the treat you're holding, with a little line to show where it falls
    if (this.spill <= 0) {
      const ready = this.wait <= 0;
      if (ready) {
        for (let y = 14; y < JAR.floor; y += 4) px(ctx, this.aim, y, 1, 2, "rgba(244, 234, 216, 0.18)");
      }
      ctx.globalAlpha = ready ? 1 : 0.4;
      drawJarTreat(ctx, this.held, this.aim, 8 - JAR_TREATS[this.held].r * 0.3);
      ctx.globalAlpha = 1;
    }

    // what comes next
    px(ctx, 100, 6, 25, 25, "#2e201a");
    px(ctx, 101, 7, 23, 23, "#8a7a68");
    drawJarTreat(ctx, this.next, 112, 18);

    for (const p of this.pops) px(ctx, p.x, p.y, 1, 1, p.color);

    let face = "normal";
    if (this.happy > 0) face = "happy";
    if (this.danger > 0.5 || this.spill > 0) face = "sad";
    drawPal(ctx, this.skin, 12, 44, face, false, this.outfit, activeDye());
  }

  hudText() {
    if (this.spill > 0) return "Oops, the jar spilled over!   Score " + this.score;
    return "Lv " + this.level + "  Next: " + JAR_TREATS[this.next].name + "   Score " + this.score +
      (this.biggest ? "   Biggest: " + JAR_TREATS[this.biggest].name : "");
  }
}

GAMES.jar = {
  name: "Treat Jar",
  tutorial: "Drop treats into the big jar. Slide your finger (or the mouse) to aim and let go to drop, or use the arrow keys and space. " +
    "When two of the same treat touch they squash into a bigger one: kibble, biscuit, bone, cookie, cupcake, donut, pie, pudding and the giant cake! " +
    "Bigger treats give more points and two giant cakes give a 60 point bonus. If the pile stays above the top of the jar, it spills and the game ends.",
  make: (skin, outfit, onEnd, level) => new TreatJar(skin, outfit, onEnd, level),
  guide: [
    { title: "Treat Jar", text: "Your treat waits above the jar. Slide your finger (or the mouse) to aim, let go to drop it. The box on the right shows the next one.", box: { x: 40, y: 0, w: 86, h: 32 } },
    { title: "Squash them", text: "Two of the same treat that touch squash into a bigger one. Kibble, biscuit, bone, cookie, cupcake, donut, pie, pudding, giant cake!", box: { x: 41, y: 14, w: 48, h: 56 } },
    { title: "Don't spill", text: "If the pile stays above the dashed line at the top it blinks red. Stay up there too long and the jar spills, game over!", box: { x: 40, y: 11, w: 50, h: 7 } },
  ],
};
