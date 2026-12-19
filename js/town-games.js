// Little minigames you play right inside the town buildings, drawn on top of the building itself
// (like Fishing at the pond). Ids are in the games table too, see sql/021_short_waits.sql

function tgPick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function tgShuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// a tappable square button with something drawn in it
function tgSlot(ctx, x, y, on) {
  px(ctx, x - 1, y - 1, 13, 13, on ? "#e8c860" : "#3e2a1a");
  px(ctx, x, y, 11, 11, on ? "#f4ead8" : "#c8beae");
}

// a spot inside the Pal's body, in Pal pixels. Used for mud, tangles and sore spots
function tgBodySpot() {
  for (;;) {
    const x = 3 + Math.floor(Math.random() * 14);
    const y = 2 + Math.floor(Math.random() * 12);
    const ch = BODY[y][x];
    if (ch === "b" || ch === "l") return { x, y };
  }
}

class TownGame {
  constructor(skin, outfit, onEnd, level = 1) {
    this.skin = skin;
    this.outfit = outfit;
    this.onEnd = onEnd;
    this.level = level;
    this.fast = GAME_LEVELS.speed[level - 1];
    this.score = 0;
    this.streak = 0;
    this.timeLeft = RULES.minigame.seconds;
    this.pops = [];
    this.over = false;
  }

  keyDown(key) {}
  keyUp(key) {}
  pointer(x) {}

  // false once the game is over
  tick(dt) {
    if (this.over) return false;
    this.timeLeft -= dt;
    for (const p of this.pops) {
      p.y -= 12 * dt;
      p.life -= dt;
    }
    this.pops = this.pops.filter(p => p.life > 0);
    if (this.timeLeft <= 0) {
      this.over = true;
      this.onEnd(this.score);
      return false;
    }
    return true;
  }

  played() {
    return RULES.minigame.seconds - this.timeLeft;
  }

  // things in a row give a little more each time
  good(points, x, y) {
    this.streak++;
    const most = Math.round(RULES.minigame.maxScore * GAME_LEVELS.points[this.level - 1]);
    this.score = Math.min(most, this.score + levelPoints(points + Math.min(5, this.streak - 1), this.level));
    music.blip(true);
    this.pops.push({ icon: "heart", x, y, life: 0.8 });
  }

  bad(points, x, y) {
    this.streak = 0;
    this.score = Math.max(0, this.score - points);
    music.blip(false);
    this.pops.push({ icon: "stink", x, y, life: 0.8 });
  }

  dim(ctx) {
    px(ctx, 0, 0, 128, 72, "rgba(30,20,14,0.3)");
  }

  drawPops(ctx) {
    for (const p of this.pops) drawIcon(ctx, p.icon, p.x, p.y);
  }

  hudText() {
    return "Lv " + this.level + "  Score " + this.score + (this.streak > 1 ? "  x" + this.streak : "") +
      "   Time " + Math.ceil(Math.max(0, this.timeLeft));
  }
}

// ---------- Crumb Café: serve the orders ----------

const CAFE_MENU = ["cupcake", "cocoa", "cookie", "croissant"];
const CAFE_SEATS = [4, 30, 56];
const CAFE_TRAY_Y = 60;

class CafeRush extends TownGame {
  constructor(...args) {
    super(...args);
    this.menu = CAFE_MENU.slice(0, this.level >= 3 ? 4 : 3);
    this.holding = null;
    this.seats = CAFE_SEATS.map((x, i) => ({ x, guest: null, wait: i === 0 ? 0 : 0.8 + i * 0.9 }));
  }

  trayX(i) {
    return 64 + i * 15;
  }

  newGuest() {
    const patience = (11 - Math.min(4, this.played() / 12)) / this.fast;
    return { skin: tgPick(Object.keys(SKINS)), want: tgPick(this.menu), patience, max: patience, leave: 0, happy: false };
  }

  keyDown(key) {
    const i = Number(key) - 1;
    if (i >= 0 && i < this.menu.length) this.holding = this.menu[i];
  }

  tap(x, y) {
    if (this.over) return;
    for (let i = 0; i < this.menu.length; i++) {
      if (inBox(x, y, { x: this.trayX(i) - 2, y: CAFE_TRAY_Y - 2, w: 15, h: 13 })) {
        this.holding = this.menu[i];
        music.sfx("pop");
        return;
      }
    }
    for (const seat of this.seats) {
      const g = seat.guest;
      if (!g || g.leave > 0 || !inBox(x, y, { x: seat.x - 1, y: 26, w: 22, h: 36 })) continue;
      if (!this.holding) return;
      if (this.holding === g.want) {
        this.good(10 + Math.round((g.patience / g.max) * 6), seat.x + 8, 24);
        g.happy = true;
        g.leave = 0.5;
        this.holding = null;
      } else {
        this.bad(5, seat.x + 8, 24);
        g.patience -= 2 / this.fast;
      }
      return;
    }
  }

  update(dt) {
    if (!this.tick(dt)) return;
    for (const seat of this.seats) {
      const g = seat.guest;
      if (!g) {
        seat.wait -= dt;
        if (seat.wait <= 0) seat.guest = this.newGuest();
        continue;
      }
      if (g.leave > 0) {
        g.leave -= dt;
        if (g.leave <= 0) {
          seat.guest = null;
          seat.wait = (0.5 + Math.random()) / this.fast;
        }
        continue;
      }
      g.patience -= dt;
      if (g.patience <= 0) {
        this.bad(5, seat.x + 8, 24);
        g.leave = 0.5;
      }
    }
  }

  draw(ctx) {
    drawCafe(ctx);
    this.dim(ctx);
    for (const seat of this.seats) {
      const g = seat.guest;
      if (!g) continue;
      const face = g.happy ? "happy" : g.leave > 0 ? "sad" : g.patience < g.max / 3 ? "sad" : "normal";
      const y = 44 - (g.happy ? Math.round(Math.sin((0.5 - g.leave) * 12) * 2) : 0);
      drawPal(ctx, g.skin, seat.x, y, face, seat.x > 40, {});
      if (g.leave > 0) continue;
      px(ctx, seat.x + 4, 29, 13, 11, "#3e2a1a");
      px(ctx, seat.x + 5, 30, 11, 9, "#f4ead8");
      px(ctx, seat.x + 9, 39, 3, 2, "#f4ead8");
      drawIcon(ctx, g.want, seat.x + 8, 32);
      const left = g.patience / g.max;
      px(ctx, seat.x + 3, 26, 15, 2, "#3e2a1a");
      px(ctx, seat.x + 3, 26, Math.ceil(15 * left), 2, left > 0.33 ? "#7aa060" : "#c0504a");
    }
    // you, behind the tray, holding the order
    drawPal(ctx, this.skin, 104, 38, "happy", true, this.outfit);
    if (this.holding) drawIcon(ctx, this.holding, 102, 46);
    px(ctx, 60, CAFE_TRAY_Y - 3, 68, 15, "#5e4430");
    px(ctx, 60, CAFE_TRAY_Y - 3, 68, 1, "#8a6e4e");
    this.menu.forEach((food, i) => {
      const x = this.trayX(i);
      tgSlot(ctx, x, CAFE_TRAY_Y, this.holding === food);
      drawIcon(ctx, food, x + 3, CAFE_TRAY_Y + 3);
    });
    this.drawPops(ctx);
  }
}

// ---------- Fluff & Puff salon: clean up the customer ----------

const SALON_MESS = {
  mud:    { tool: "sponge" },
  tangle: { tool: "brush" },
  wet:    { tool: "dryer" },
};
const SALON_TOOLS = ["sponge", "brush", "dryer"];
const SALON_AT = { x: 38, y: 14 };
const SALON_TRAY_Y = 58;

function drawSalonTool(ctx, tool, x, y) {
  if (tool === "sponge") {
    px(ctx, x, y + 1, 7, 5, "#e8c860");
    px(ctx, x + 1, y + 2, 1, 1, "#b08a3a");
    px(ctx, x + 4, y + 3, 1, 1, "#b08a3a");
    px(ctx, x + 2, y + 4, 1, 1, "#b08a3a");
  } else if (tool === "brush") {
    px(ctx, x, y + 1, 7, 3, "#8a5a3a");
    px(ctx, x, y + 4, 7, 1, "#ece4d8");
    px(ctx, x + 2, y + 5, 1, 1, "#ece4d8");
    px(ctx, x + 4, y + 5, 1, 1, "#ece4d8");
  } else {
    px(ctx, x, y + 1, 6, 4, "#8e8478");
    px(ctx, x + 6, y + 2, 1, 2, "#3e3a36");
    px(ctx, x + 1, y + 5, 2, 2, "#6e6458");
    px(ctx, x + 1, y + 2, 2, 1, "#c8c0b4");
  }
}

function drawMess(ctx, kind, x, y) {
  if (kind === "mud") {
    px(ctx, x - 2, y - 1, 5, 3, "#5a3a1e");
    px(ctx, x - 1, y - 2, 3, 5, "#5a3a1e");
    px(ctx, x - 1, y - 1, 1, 1, "#7a5430");
  } else if (kind === "tangle") {
    for (let i = 0; i < 5; i++) px(ctx, x - 2 + i, y - 1 + (i % 2) * 2, 1, 1, "#3e2a1a");
    for (let i = 0; i < 4; i++) px(ctx, x - 1 + i, y + (i % 2 ? -2 : 2), 1, 1, "#3e2a1a");
  } else {
    drawIcon(ctx, "drop", x - 1, y - 2);
  }
}

class SalonStyle extends TownGame {
  constructor(...args) {
    super(...args);
    this.tool = null;
    this.mess = [];
    this.spawn = 0.3;
    this.cleaned = 0;
    this.guest = tgPick(Object.keys(SKINS));
    this.done = 0;
  }

  trayX(i) {
    return 44 + i * 15;
  }

  keyDown(key) {
    const i = Number(key) - 1;
    if (i >= 0 && i < SALON_TOOLS.length) this.tool = SALON_TOOLS[i];
  }

  tap(x, y) {
    if (this.over || this.done > 0) return;
    for (let i = 0; i < SALON_TOOLS.length; i++) {
      if (inBox(x, y, { x: this.trayX(i) - 2, y: SALON_TRAY_Y - 2, w: 15, h: 13 })) {
        this.tool = SALON_TOOLS[i];
        music.sfx("pop");
        return;
      }
    }
    // the closest mess near the tap, fingers are fat so be generous
    let best = null;
    let bestD = 7;
    for (const m of this.mess) {
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < bestD) {
        best = m;
        bestD = d;
      }
    }
    if (!best || !this.tool) return;
    if (SALON_MESS[best.kind].tool === this.tool) {
      this.mess = this.mess.filter(m => m !== best);
      this.good(10, best.x - 2, best.y - 6);
      this.cleaned++;
      if (this.cleaned >= 8) {
        this.cleaned = 0;
        this.done = 1;
        this.mess = [];
        this.good(15, SALON_AT.x + 18, SALON_AT.y - 6);
      }
    } else {
      this.bad(3, best.x - 2, best.y - 6);
    }
  }

  update(dt) {
    if (!this.tick(dt)) return;
    if (this.done > 0) {
      this.done -= dt;
      if (this.done <= 0) {
        this.guest = tgPick(Object.keys(SKINS));
        this.spawn = 0.4;
      }
      return;
    }
    this.spawn -= dt;
    if (this.spawn <= 0 && this.mess.length < 5) {
      this.spawn = Math.max(0.5, 1.2 - this.played() * 0.012) / this.fast;
      let spot = tgBodySpot();
      for (let tries = 0; tries < 8 && this.mess.some(m => Math.hypot(m.x - (SALON_AT.x + spot.x * 2), m.y - (SALON_AT.y + spot.y * 2)) < 6); tries++) spot = tgBodySpot();
      const life = 7 / this.fast;
      this.mess.push({ kind: tgPick(Object.keys(SALON_MESS)), x: SALON_AT.x + spot.x * 2, y: SALON_AT.y + spot.y * 2, life });
    }
    for (const m of this.mess) {
      m.life -= dt;
      if (m.life <= 0) this.bad(5, m.x - 2, m.y - 6);
    }
    this.mess = this.mess.filter(m => m.life > 0);
  }

  draw(ctx) {
    drawSalon(ctx);
    this.dim(ctx);
    // the customer in the chair, twice as big
    ctx.save();
    ctx.translate(SALON_AT.x, SALON_AT.y);
    ctx.scale(2, 2);
    const face = this.done > 0 ? "happy" : this.mess.length >= 4 ? "sad" : "normal";
    drawPal(ctx, this.guest, 0, this.done > 0 ? -Math.round(Math.abs(Math.sin(this.done * 9)) * 2) : 0, face, false, {});
    ctx.restore();
    for (const m of this.mess) {
      if (m.life < 1.5 && Math.floor(m.life * 6) % 2) continue;
      drawMess(ctx, m.kind, m.x, m.y);
    }
    if (this.done > 0) {
      for (let i = 0; i < 6; i++) {
        const a = this.done * 6 + i;
        px(ctx, SALON_AT.x + 20 + Math.cos(a) * 24, SALON_AT.y + 16 + Math.sin(a) * 18, 1, 1, "#f4e8a0");
      }
    }
    // you, the stylist
    drawPal(ctx, this.skin, 98, 44, "happy", true, this.outfit);
    if (this.tool) drawSalonTool(ctx, this.tool, 94, 50);
    px(ctx, 40, SALON_TRAY_Y - 3, 48, 15, "#5e4430");
    px(ctx, 40, SALON_TRAY_Y - 3, 48, 1, "#8a6e4e");
    SALON_TOOLS.forEach((tool, i) => {
      const x = this.trayX(i);
      tgSlot(ctx, x, SALON_TRAY_Y, this.tool === tool);
      drawSalonTool(ctx, tool, x + 2, SALON_TRAY_Y + 2);
      // a little dot that shows which mess this tool is for
      const kind = Object.keys(SALON_MESS).find(k => SALON_MESS[k].tool === tool);
      px(ctx, x + 9, SALON_TRAY_Y + 9, 2, 2, { mud: "#5a3a1e", tangle: "#3e2a1a", wet: "#8aa0a8" }[kind]);
    });
    this.drawPops(ctx);
  }
}

// ---------- Library: quiet shelves ----------
// Books ride the return belt. Tap a book and it flies into a gap of its colour on the shelves.
// Fill a whole shelf for a bonus. A cheeky mouse runs off with books, tap it to make it drop them

const SHELF_COLORS = ["#a8443a", "#6e8a4a", "#4a6070", "#e8c860", "#8a5a9a"];
const SHELF_SLOTS = 8;
const BELT_Y = 56;
const GOLD_BOOK = -1;

function drawShelfBook(ctx, color, x, y) {
  if (color === GOLD_BOOK) {
    px(ctx, x, y, 7, 10, "#e8c860");
    px(ctx, x, y, 1, 10, "#b08a3a");
    px(ctx, x + 2, y + 2, 3, 3, "#f4ead8");
    return;
  }
  px(ctx, x, y, 7, 10, SHELF_COLORS[color]);
  px(ctx, x, y, 1, 10, "rgba(30,20,14,0.5)");
  px(ctx, x + 2, y + 2, 3, 1, "#f4ead8");
  px(ctx, x + 2, y + 7, 3, 1, "#f4ead8");
}

class QuietShelves extends TownGame {
  constructor(...args) {
    super(...args);
    this.colors = this.level >= 5 ? 5 : this.level >= 3 ? 4 : 3;
    this.gapsPerRow = this.level >= 4 ? 4 : 3;
    this.rows = [0, 1, 2, 3].map(() => this.newRow());
    this.belt = [];
    this.spawn = 0;
    this.flying = [];
    this.sparks = [];
    this.mouse = null;
    this.mouseIn = 4 / this.fast;
  }

  newRow() {
    const slots = Array.from({ length: SHELF_SLOTS }, () => ({ color: Math.floor(Math.random() * this.colors), open: false }));
    for (const i of tgShuffle([...Array(SHELF_SLOTS).keys()]).slice(0, this.gapsPerRow)) slots[i].open = true;
    return { slots, done: 0 };
  }

  slotX(i) {
    return 5 + i * 9;
  }

  rowY(r) {
    return 1 + r * 11;
  }

  // shelves fill from left to right, so each shelf takes only its first open gap (the blinking one).
  // A gap a book is already flying to doesn't count, the next one along takes over
  openGaps() {
    const out = [];
    this.rows.forEach((row, r) => {
      if (row.done > 0) return;
      const i = row.slots.findIndex((s, i) => s.open && !this.flying.some(f => f.r === r && f.i === i));
      if (i >= 0) out.push({ r, i, color: row.slots[i].color });
    });
    return out;
  }

  // mostly books someone needs, so there's always something to do
  // higher levels send more books nobody needs yet, so you have to look before you tap
  nextColor() {
    if (Math.random() < 0.04) return GOLD_BOOK;
    const gaps = this.openGaps();
    if (gaps.length && Math.random() < 0.6 - (this.level - 1) * 0.05) return tgPick(gaps).color;
    const others = [...Array(this.colors).keys()].filter(c => !gaps.some(g => g.color === c));
    return others.length ? tgPick(others) : Math.floor(Math.random() * this.colors);
  }

  tap(x, y) {
    if (this.over) return;
    const m = this.mouse;
    if (m && m.book !== null && Math.abs(m.x + 4 - x) < 9 && Math.abs(BELT_Y + 6 - y) < 10) {
      this.belt.push({ color: m.book, x: m.x, wiggle: 0 });
      this.good(8, m.x, BELT_Y - 8);
      m.book = null;
      m.scared = true;
      return;
    }
    const book = this.belt.find(b => x >= b.x - 2 && x <= b.x + 9 && y >= BELT_Y - 4 && y <= BELT_Y + 14);
    if (!book) return;
    const gaps = this.openGaps();
    const gap = book.color === GOLD_BOOK ? gaps[0] : gaps.find(g => g.color === book.color);
    if (!gap) {
      book.wiggle = 0.4;
      this.bad(3, book.x, BELT_Y - 8);
      return;
    }
    this.belt = this.belt.filter(b => b !== book);
    this.flying.push({ color: book.color, gold: book.color === GOLD_BOOK, r: gap.r, i: gap.i, fromX: book.x, fromY: BELT_Y, t: 0 });
    music.sfx("pop");
  }

  land(f) {
    const row = this.rows[f.r];
    const slot = row.slots[f.i];
    slot.open = false;
    const x = this.slotX(f.i);
    const y = this.rowY(f.r);
    for (let k = 0; k < 6; k++) this.sparks.push({ x: x + 3, y: y + 5, vx: (Math.random() - 0.5) * 40, vy: -10 - Math.random() * 25, life: 0.5 });
    this.good(f.gold ? 20 : 10, x, y);
    if (row.slots.every(s => !s.open)) {
      row.done = 0.8;
      this.good(20, 34, y);
      for (let k = 0; k < 14; k++) this.sparks.push({ x: 6 + Math.random() * 70, y: y + 5, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 20, life: 0.8 });
    }
  }

  update(dt) {
    if (!this.tick(dt)) return;
    const speed = (12 + Math.min(10, this.played() * 0.25)) * this.fast;
    this.spawn -= dt;
    const last = this.belt[this.belt.length - 1];
    if (this.spawn <= 0 && (!last || last.x < 118)) {
      this.spawn = (0.75 + Math.random() * 0.4) / this.fast;
      this.belt.push({ color: this.nextColor(), x: 128, wiggle: 0 });
    }
    for (const b of this.belt) {
      b.x -= speed * dt;
      if (b.wiggle > 0) b.wiggle -= dt;
    }
    // a book that falls off the end breaks your streak
    const fell = this.belt.filter(b => b.x < -8);
    if (fell.length) {
      this.streak = 0;
      this.pops.push({ icon: "stink", x: 2, y: BELT_Y - 8, life: 0.6 });
    }
    this.belt = this.belt.filter(b => b.x >= -8);

    for (const f of this.flying) {
      f.t += dt * 3.5;
      if (f.t >= 1) this.land(f);
    }
    this.flying = this.flying.filter(f => f.t < 1);
    this.rows.forEach((row, r) => {
      if (row.done > 0) {
        row.done -= dt;
        if (row.done <= 0) this.rows[r] = this.newRow();
      }
    });
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 60 * dt;
      s.life -= dt;
    }
    this.sparks = this.sparks.filter(s => s.life > 0);

    // the cheeky mouse runs along the belt and grabs the first book it reaches
    if (!this.mouse) {
      this.mouseIn -= dt;
      if (this.mouseIn <= 0) this.mouse = { x: -10, book: null, scared: false };
    } else {
      const m = this.mouse;
      m.x += (m.scared ? 60 : m.book !== null ? 34 + speed + this.level * 4 : 28 + speed) * dt;
      if (m.book === null && !m.scared) {
        const grab = this.belt.find(b => Math.abs(b.x - m.x - 4) < 4);
        if (grab) {
          m.book = grab.color;
          this.belt = this.belt.filter(b => b !== grab);
        }
      }
      if (m.x > 132) {
        if (m.book !== null) {
          this.streak = 0;
          this.pops.push({ icon: "stink", x: 120, y: BELT_Y - 8, life: 0.6 });
        }
        this.mouse = null;
        this.mouseIn = (3.5 + Math.random() * 3) / this.fast;
      }
    }
  }

  draw(ctx) {
    drawLibrary(ctx);
    this.dim(ctx);
    // the shelves with their gaps
    const active = this.openGaps();
    this.rows.forEach((row, r) => {
      const y = this.rowY(r);
      px(ctx, 3, y, 74, 11, "#3e2a1a");
      px(ctx, 3, y + 10, 74, 1, "#6e5438");
      row.slots.forEach((s, i) => {
        const x = this.slotX(i);
        if (!s.open) {
          drawShelfBook(ctx, s.color, x, y);
          return;
        }
        const next = active.some(g => g.r === r && g.i === i);
        px(ctx, x, y, 7, 10, "#1e1410");
        if (next) {
          px(ctx, x, y + 8, 7, 2, SHELF_COLORS[s.color]);
          if (Math.floor(performance.now() / 300) % 2) px(ctx, x + 2, y + 3, 3, 3, SHELF_COLORS[s.color]);
        } else px(ctx, x + 1, y + 9, 5, 1, SHELF_COLORS[s.color]);
      });
      if (row.done > 0 && Math.floor(row.done * 10) % 2) px(ctx, 3, y, 74, 10, "rgba(244,232,160,0.45)");
    });
    // the return belt
    px(ctx, 0, BELT_Y + 10, 128, 4, "#5e4430");
    px(ctx, 0, BELT_Y + 10, 128, 1, "#8a6e4e");
    const roll = Math.floor(performance.now() / 120) % 6;
    for (let x = -roll; x < 128; x += 6) px(ctx, x, BELT_Y + 12, 2, 1, "#3e2a1a");
    px(ctx, 0, BELT_Y + 14, 128, 2, "#3e2a1a");
    for (const b of this.belt) {
      const wx = b.wiggle > 0 ? Math.round(Math.sin(b.wiggle * 40)) : 0;
      drawShelfBook(ctx, b.color, b.x + wx, BELT_Y);
    }
    for (const f of this.flying) {
      const tx = this.slotX(f.i);
      const ty = this.rowY(f.r);
      const k = f.t;
      drawShelfBook(ctx, f.color, f.fromX + (tx - f.fromX) * k, f.fromY + (ty - f.fromY) * k - Math.sin(k * Math.PI) * 12);
    }
    if (this.mouse) {
      const m = this.mouse;
      const y = BELT_Y + 6;
      const hop = Math.floor(m.x / 3) % 2;
      px(ctx, m.x, y - hop, 7, 4, "#8e8478");
      px(ctx, m.x + 6, y + 1 - hop, 2, 2, "#8e8478");
      px(ctx, m.x + 5, y - 2 - hop, 2, 2, "#c98a7e");
      px(ctx, m.x + 6, y + 1 - hop, 1, 1, "#1e1a18");
      px(ctx, m.x - 3, y + 2, 3, 1, "#8e8478");
      if (m.book !== null) drawShelfBook(ctx, m.book, m.x, y - 11 - hop);
    }
    for (const s of this.sparks) px(ctx, s.x, s.y, 1, 1, "#f4e8a0");
    drawPal(ctx, this.skin, 100, 36, this.streak > 2 ? "happy" : "normal", true, this.outfit);
    this.drawPops(ctx);
  }
}

// ---------- Moth & Velvet boutique: dress the customer ----------

const OUTFIT_COLORS = ["#a8443a", "#4a6070", "#e8c860", "#6e8a4a", "#c98a7e", "#5a3a52"];
const GARMENTS = ["hat", "top", "scarf", "glasses"];

function drawGarment(ctx, kind, color, x, y) {
  if (kind === "hat") {
    px(ctx, x + 1, y + 1, 5, 3, color);
    px(ctx, x, y + 4, 7, 1, color);
  } else if (kind === "top") {
    px(ctx, x, y, 2, 2, color);
    px(ctx, x + 5, y, 2, 2, color);
    px(ctx, x, y + 1, 7, 1, color);
    px(ctx, x + 1, y + 2, 5, 3, color);
  } else if (kind === "scarf") {
    px(ctx, x, y + 1, 7, 2, color);
    px(ctx, x + 4, y + 3, 2, 3, color);
  } else {
    px(ctx, x, y + 2, 3, 2, color);
    px(ctx, x + 4, y + 2, 3, 2, color);
    px(ctx, x + 3, y + 2, 1, 1, color);
  }
}

// garments on a Pal standing at x, y
function wearGarment(ctx, kind, color, x, y) {
  if (kind === "hat") {
    px(ctx, x + 5, y - 3, 10, 3, color);
    px(ctx, x + 3, y, 14, 1, color);
  } else if (kind === "top") {
    px(ctx, x + 3, y + 10, 14, 3, color);
    px(ctx, x + 4, y + 13, 12, 1, color);
  } else if (kind === "scarf") {
    px(ctx, x + 3, y + 8, 14, 2, color);
    px(ctx, x + 13, y + 10, 2, 3, color);
  } else {
    px(ctx, x + 4, y + 5, 4, 2, color);
    px(ctx, x + 12, y + 5, 4, 2, color);
    px(ctx, x + 8, y + 5, 4, 1, color);
  }
}

const RACK_CELLS = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) RACK_CELLS.push({ x: 4 + c * 14, y: 15 + r * 14 });
const SHOPPER = { x: 58, y: 46 };

class OutfitMatch extends TownGame {
  constructor(...args) {
    super(...args);
    this.wear = this.level >= 5 ? 4 : this.level >= 3 ? 3 : 2;
    this.colors = OUTFIT_COLORS.slice(0, this.level >= 4 ? 6 : 4);
    this.twirl = 0;
    this.newShopper();
  }

  newShopper() {
    const all = GARMENTS.slice(0, Math.max(3, this.wear));
    const kinds = tgShuffle(all).slice(0, this.wear);
    this.guest = tgPick(Object.keys(SKINS));
    this.wish = kinds.map(kind => ({ kind, color: tgPick(this.colors), done: false }));
    const same = (a, b) => a.kind === b.kind && a.color === b.color;
    const decoys = [];
    while (decoys.length < RACK_CELLS.length - this.wish.length) {
      const d = { kind: tgPick(all), color: tgPick(this.colors) };
      if (!this.wish.some(w => same(w, d)) && !decoys.some(o => same(o, d))) decoys.push(d);
    }
    this.rack = tgShuffle([...this.wish.map(w => ({ ...w, wanted: true })), ...decoys]);
    this.patience = (14 + this.wear * 2) / this.fast;
    this.max = this.patience;
  }

  tap(x, y) {
    if (this.over || this.twirl > 0) return;
    RACK_CELLS.forEach((cell, i) => {
      const g = this.rack[i];
      if (!g || !inBox(x, y, { x: cell.x - 1, y: cell.y - 1, w: 13, h: 13 })) return;
      const want = this.wish.find(w => !w.done && w.kind === g.kind && w.color === g.color);
      if (want) {
        want.done = true;
        this.rack[i] = null;
        this.good(5, cell.x + 3, cell.y - 4);
        if (this.wish.every(w => w.done)) {
          this.good(5 + Math.round((this.patience / this.max) * 8), SHOPPER.x + 8, SHOPPER.y - 14);
          this.twirl = 1.2;
        }
      } else {
        this.bad(4, cell.x + 3, cell.y - 4);
        g.shake = 0.4;
      }
    });
  }

  update(dt) {
    if (!this.tick(dt)) return;
    for (const g of this.rack) if (g && g.shake > 0) g.shake -= dt;
    if (this.twirl > 0) {
      this.twirl -= dt;
      if (this.twirl <= 0) this.newShopper();
      return;
    }
    this.patience -= dt;
    if (this.patience <= 0) {
      this.bad(5, SHOPPER.x + 8, SHOPPER.y - 14);
      this.newShopper();
    }
  }

  draw(ctx) {
    drawBoutique(ctx);
    this.dim(ctx);
    // the rack of choices
    px(ctx, 1, 12, 44, 45, "rgba(62,42,26,0.8)");
    RACK_CELLS.forEach((cell, i) => {
      const g = this.rack[i];
      tgSlot(ctx, cell.x, cell.y, false);
      if (!g) return;
      const wx = g.shake > 0 ? Math.round(Math.sin(g.shake * 40)) : 0;
      drawGarment(ctx, g.kind, g.color, cell.x + 2 + wx, cell.y + 3);
    });
    // the shopper wearing what you picked so far
    const flip = this.twirl > 0 && Math.floor(this.twirl * 8) % 2 === 0;
    drawPal(ctx, this.guest, SHOPPER.x, SHOPPER.y, this.twirl > 0 ? "happy" : this.patience < this.max / 3 ? "sad" : "normal", flip, {});
    for (const kind of ["top", "scarf", "glasses", "hat"]) {
      const w = this.wish.find(o => o.kind === kind && o.done);
      if (w) wearGarment(ctx, kind, w.color, SHOPPER.x, SHOPPER.y);
    }
    // the wish bubble
    if (this.twirl <= 0) {
      const n = this.wish.length;
      const bw = n * 10 + 3;
      const bx = SHOPPER.x + 10 - Math.floor(bw / 2);
      px(ctx, bx - 1, 25, bw + 2, 13, "#3e2a1a");
      px(ctx, bx, 26, bw, 11, "#f4ead8");
      px(ctx, SHOPPER.x + 9, 37, 3, 3, "#f4ead8");
      this.wish.forEach((w, i) => {
        if (w.done) {
          px(ctx, bx + 3 + i * 10, 30, 2, 2, "#7aa060");
          px(ctx, bx + 5 + i * 10, 28, 2, 2, "#7aa060");
        } else drawGarment(ctx, w.kind, w.color, bx + 2 + i * 10, 28);
      });
      const left = this.patience / this.max;
      px(ctx, bx, 22, bw, 2, "#3e2a1a");
      px(ctx, bx, 22, Math.ceil(bw * left), 2, left > 0.33 ? "#7aa060" : "#c0504a");
    }
    drawPal(ctx, this.skin, 98, 50, "happy", true, this.outfit);
    this.drawPops(ctx);
  }
}

// ---------- Paw & Claw clinic: gentle checkup ----------
// Hearts slide to the green box. Plain hearts are a tap. Long hearts have a tail, you press when
// the heart is in the box and keep holding until the tail is gone. Wavy ones (from level 2) also
// have a little dot you slide up and down to stay on the line

const BEAT_RING = 18;
const BEAT_Y = 58;
const PATIENT = { x: 44, y: 20 };
const WAVE_HIGH = 4;
const DOT_ROOM = 5;

function waveAt(b, u) {
  return BEAT_Y + Math.sin(u * b.bend) * WAVE_HIGH;
}

class GentleCheckup extends TownGame {
  constructor(...args) {
    super(...args);
    this.patient = tgPick(Object.keys(SKINS));
    this.beats = [];
    this.next = 1;
    this.sore = null;
    this.soreIn = 4;
    this.pulse = 0;
    this.holding = null;
    this.dotY = BEAT_Y;
    this.fingerY = null;
    this.keys = { up: false, down: false };
  }

  keyDown(key) {
    if (key === "ArrowUp") this.keys.up = true;
    if (key === "ArrowDown") this.keys.down = true;
    // a held key repeats, that's not a new tap
    if ((key === " " || key === "Enter") && !this.holding) this.listen();
  }

  keyUp(key) {
    if (key === "ArrowUp") this.keys.up = false;
    if (key === "ArrowDown") this.keys.down = false;
    if (key === " " || key === "Enter") this.letGo();
  }

  pointer(x) {
    if (x === null) this.letGo();
  }

  drag(x, y) {
    if (!this.holding || this.fingerY === null) return;
    this.dotY = Math.max(BEAT_Y - DOT_ROOM, Math.min(BEAT_Y + DOT_ROOM, BEAT_Y + (y - this.fingerY)));
  }

  listen(y) {
    if (this.holding) return;
    let best = null;
    for (const b of this.beats) {
      if (b.lost) continue;
      if (!best || Math.abs(b.x - BEAT_RING) < Math.abs(best.x - BEAT_RING)) best = b;
    }
    const d = best ? Math.abs(best.x - BEAT_RING) : 99;
    if (d <= 2.5) this.good(12, BEAT_RING - 2, BEAT_Y - 10);
    else if (d <= 6) this.good(6, BEAT_RING - 2, BEAT_Y - 10);
    else {
      this.bad(3, BEAT_RING - 2, BEAT_Y - 10);
      return;
    }
    this.pulse = 0.3;
    if (best.len) {
      this.holding = best;
      best.held = true;
      best.tick = 0;
      best.off = 0;
      this.dotY = BEAT_Y;
      this.fingerY = y === undefined ? null : y;
      return;
    }
    this.beats = this.beats.filter(b => b !== best);
  }

  // finger up or space up. Right at the very end still counts
  letGo() {
    const b = this.holding;
    if (!b) return;
    this.holding = null;
    this.fingerY = null;
    if (b.x + b.len - BEAT_RING <= 4) this.finish(b);
    else this.drop(b);
  }

  finish(b) {
    this.holding = null;
    this.fingerY = null;
    this.beats = this.beats.filter(o => o !== b);
    this.good(b.wave ? 14 : 10, BEAT_RING - 2, BEAT_Y - 10);
    this.pulse = 0.4;
  }

  drop(b) {
    this.holding = null;
    this.fingerY = null;
    b.held = false;
    b.lost = true;
    this.bad(3, BEAT_RING - 2, BEAT_Y - 10);
  }

  // a little bit of score while you hold on, without all the heart pops
  trickle(points) {
    const most = Math.round(RULES.minigame.maxScore * GAME_LEVELS.points[this.level - 1]);
    this.score = Math.min(most, this.score + levelPoints(points, this.level));
  }

  tap(x, y) {
    if (this.over) return;
    if (this.sore && Math.hypot(this.sore.x - x, this.sore.y - y) < 7) {
      this.good(15, this.sore.x - 2, this.sore.y - 8);
      this.sore = null;
      this.soreIn = (4 + Math.random() * 3) / this.fast;
      return;
    }
    if (inBox(x, y, { x: PATIENT.x - 2, y: PATIENT.y - 2, w: 24, h: 20 })) return;
    this.listen(y);
  }

  newBeat(speed) {
    const r = Math.random();
    const holds = [0.2, 0.25, 0.3, 0.3, 0.35][this.level - 1];
    if (r < holds) {
      const wave = this.level >= 2 && Math.random() < 0.45;
      const len = Math.round((wave ? 36 : 22) + Math.random() * (wave ? 24 : 26));
      this.beats.push({ x: 128, len, wave, bend: 0.1 + Math.random() * 0.06 });
      // nothing new until the tail is past, you only have one finger on it
      this.next = len / speed + 0.7 / this.fast;
      return;
    }
    // a steady beat, from level 3 sometimes a quick extra one
    const quick = this.level >= 3 && Math.random() < 0.25;
    this.next = (quick ? 0.45 : 0.9 + Math.random() * 0.3) / this.fast;
    this.beats.push({ x: 128, len: 0 });
  }

  update(dt) {
    if (!this.tick(dt)) return;
    const speed = 34 * this.fast;
    this.next -= dt;
    if (this.next <= 0) this.newBeat(speed);
    for (const b of this.beats) {
      b.x -= speed * dt;
      if (!b.held && !b.lost && b.x < BEAT_RING - 8) {
        this.streak = 0;
        this.pops.push({ icon: "stink", x: 4, y: BEAT_Y - 8, life: 0.5 });
        if (b.len) b.lost = true;
        else b.gone = true;
      }
      if (b.x + b.len < -4) b.gone = true;
    }
    this.beats = this.beats.filter(b => !b.gone);

    const h = this.holding;
    if (h) {
      if (h.wave) {
        if (this.keys.up) this.dotY = Math.max(BEAT_Y - DOT_ROOM, this.dotY - 18 * dt);
        if (this.keys.down) this.dotY = Math.min(BEAT_Y + DOT_ROOM, this.dotY + 18 * dt);
        const off = Math.abs(this.dotY - waveAt(h, BEAT_RING - h.x)) > 2;
        h.off = off ? h.off + dt : 0;
      }
      if (h.wave && h.off > 0.25) this.drop(h);
      else if (h.x + h.len <= BEAT_RING) this.finish(h);
      else {
        h.tick += dt;
        if (h.tick >= 0.25) {
          h.tick -= 0.25;
          this.trickle(h.off ? 0 : 1);
        }
        this.pulse = Math.max(this.pulse, 0.1);
      }
    }

    if (this.pulse > 0) this.pulse -= dt;
    if (this.sore) {
      this.sore.life -= dt;
      if (this.sore.life <= 0) {
        this.sore = null;
        this.streak = 0;
        this.soreIn = (4 + Math.random() * 3) / this.fast;
      }
    } else {
      this.soreIn -= dt;
      if (this.soreIn <= 0) {
        const s = tgBodySpot();
        this.sore = { x: PATIENT.x + s.x, y: PATIENT.y + s.y, life: 3 / this.fast };
      }
    }
  }

  drawTail(ctx, b) {
    // the part already through the box is eaten up while you hold
    const from = b.held ? Math.max(b.x, BEAT_RING) : b.x;
    const end = Math.min(124, b.x + b.len);
    const glow = b.held && Math.floor(this.played() * 8) % 2;
    const main = b.lost ? "#6a5a5a" : b.held ? (glow ? "#f0a0a8" : "#e0828e") : "#c45a6a";
    const edge = b.lost ? "#4a4040" : "#8a3a48";
    if (!b.wave) {
      if (end > from) {
        px(ctx, from, BEAT_Y - 2, end - from, 5, edge);
        px(ctx, from, BEAT_Y - 1, end - from, 3, main);
        px(ctx, end - 2, BEAT_Y - 2, 2, 5, edge);
      }
      return;
    }
    for (let x = Math.floor(from); x < end; x++) {
      const y = Math.round(waveAt(b, x - b.x));
      px(ctx, x, y - 2, 1, 4, edge);
      px(ctx, x, y - 1, 1, 2, main);
    }
  }

  draw(ctx) {
    drawVet(ctx);
    this.dim(ctx);
    drawPal(ctx, this.patient, PATIENT.x, PATIENT.y, this.pulse > 0 ? "happy" : "normal", false, {});
    if (this.sore) {
      const blink = Math.floor(this.sore.life * 6) % 2;
      px(ctx, this.sore.x - 2, this.sore.y - 1, 5, 3, blink ? "#e8c860" : "#c0504a");
      px(ctx, this.sore.x - 1, this.sore.y - 2, 3, 5, blink ? "#e8c860" : "#c0504a");
    }
    // you, the helper, with a stethoscope
    drawPal(ctx, this.skin, 76, 26, "happy", true, this.outfit);
    px(ctx, 78, 36, 1, 6, "#3e3a36");
    px(ctx, 77, 42, 3, 2, "#a8b0b8");
    // the heart monitor
    px(ctx, 2, BEAT_Y - 7, 124, 15, "#3e3a36");
    px(ctx, 3, BEAT_Y - 6, 122, 13, "#2e3a2e");
    for (let x = 4; x < 124; x += 2) {
      const near = this.pulse > 0 && Math.abs(x - BEAT_RING) < 8;
      const up = near ? Math.round(Math.sin(x) * 4) : 0;
      px(ctx, x, BEAT_Y + up, 2, 1, "#4e7a4e");
    }
    for (const b of this.beats) if (b.len) this.drawTail(ctx, b);
    const ring = this.holding ? "#f4ead8" : "#8ae890";
    px(ctx, BEAT_RING - 6, BEAT_Y - 6, 13, 1, ring);
    px(ctx, BEAT_RING - 6, BEAT_Y + 6, 13, 1, ring);
    px(ctx, BEAT_RING - 6, BEAT_Y - 6, 1, 13, ring);
    px(ctx, BEAT_RING + 6, BEAT_Y - 6, 1, 13, ring);
    for (const b of this.beats) {
      if (b.held) continue;
      if (b.lost) px(ctx, b.x - 2, BEAT_Y - 1, 5, 3, "#6a5a5a");
      else drawIcon(ctx, "heart", b.x - 2, BEAT_Y - 2);
    }
    const h = this.holding;
    if (h) {
      if (h.wave) {
        const off = h.off > 0;
        const y = Math.round(this.dotY);
        px(ctx, BEAT_RING - 2, y - 2, 5, 5, off ? "#c0504a" : "#3e2a1a");
        px(ctx, BEAT_RING - 1, y - 1, 3, 3, off ? "#f4ead8" : "#e8c860");
      } else drawIcon(ctx, "heart", BEAT_RING - 2, BEAT_Y - 2);
    }
    this.drawPops(ctx);
  }
}

Object.assign(GAMES, {
  cafe: {
    name: "Café Rush", place: "cafe",
    tutorial: "Hungry guests sit down at Crumb Café and a bubble shows what they want. Tap the treat on the tray (or press 1 to 4), then tap the guest to serve it. " +
      "Quick serving gives more points and serving in a row gives a bonus. The wrong treat takes 5 points, and a guest who waits too long leaves grumpy.",
    make: (skin, outfit, onEnd, level) => new CafeRush(skin, outfit, onEnd, level),
    guide: [
      { title: "Café Rush", text: "Guests sit here. The bubble shows what they'd like, the bar shows how long they'll wait.", box: { x: 2, y: 24, w: 78, h: 38 } },
      { title: "Serving", text: "Tap a treat on the tray to pick it up, then tap the guest who wants it.", box: { x: 60, y: 57, w: 68, h: 15 } },
      { title: "Be quick", text: "Fast serving and serving in a row give more points. The wrong treat or a grumpy guest takes some away." },
    ],
  },
  salon: {
    name: "Fluff & Puff", place: "salon",
    tutorial: "A customer sits in the salon chair and gets messy: mud, tangles and water drops. Pick the right tool (sponge for mud, brush for tangles, dryer for drops) and tap the mess. " +
      "Clean 8 messes and the customer leaves happy for a bonus. The wrong tool takes 3 points and mess left too long takes 5.",
    make: (skin, outfit, onEnd, level) => new SalonStyle(skin, outfit, onEnd, level),
    guide: [
      { title: "Fluff & Puff", text: "Mud, tangles and water drops show up on the customer. Clean them before they've been there too long!", box: { x: 36, y: 12, w: 44, h: 36 } },
      { title: "Tools", text: "Sponge for mud, brush for tangles, dryer for drops. Tap a tool (or press 1, 2, 3), then tap the mess.", box: { x: 40, y: 55, w: 48, h: 15 } },
      { title: "Happy customer", text: "Clean 8 messes for a bonus and a new customer. The right tool in a row gives extra points." },
    ],
  },
  library: {
    name: "Quiet Shelves", place: "library",
    tutorial: "Returned books ride along the belt at the bottom. Each shelf fills from left to right: only its blinking gap takes a book, and it has to be the same colour. Tap a book and it flies there. " +
      "Tapping a book nobody needs costs 3 points. Fill every gap on a shelf for a big bonus. Golden books fit any gap. A cheeky mouse runs off with books, tap it to make it drop them. Books that fall off the end break your streak.",
    make: (skin, outfit, onEnd, level) => new QuietShelves(skin, outfit, onEnd, level),
    guide: [
      { title: "Quiet Shelves", text: "Returned books ride along this belt. Tap one before it falls off the end!", box: { x: 0, y: 52, w: 128, h: 20 } },
      { title: "Fill the gaps", text: "Shelves fill from left to right. Only the blinking gap on each shelf takes a book of its colour. Fill a whole shelf for a big bonus.", box: { x: 2, y: 0, w: 76, h: 46 } },
      { title: "Watch out", text: "Golden books fit any gap. A cheeky mouse grabs books, tap it to make it drop one. Quick books in a row give extra points." },
    ],
  },
  boutique: {
    name: "Outfit Match", place: "boutique",
    tutorial: "A shopper's bubble shows the outfit they dream of. Find each piece on the rack (the same kind and the same colour) and tap it. " +
      "A finished outfit gives a bonus, more if you're quick. The wrong piece takes 4 points. Higher levels want more pieces and more colours.",
    make: (skin, outfit, onEnd, level) => new OutfitMatch(skin, outfit, onEnd, level),
    guide: [
      { title: "Outfit Match", text: "The bubble shows what the shopper wants to wear. The bar above it is how long they'll wait.", box: { x: 44, y: 20, w: 46, h: 20 } },
      { title: "The rack", text: "Tap the pieces from the bubble: same kind, same colour. Watch out, some look very alike!", box: { x: 1, y: 12, w: 44, h: 45 } },
      { title: "Finished!", text: "When the outfit is done the shopper twirls and you get a bonus. Then the next shopper comes in." },
    ],
  },
  vet: {
    name: "Gentle Checkup", place: "vet",
    tutorial: "Listen to the patient's heart. Hearts slide along the monitor, tap anywhere (or press space) when a heart is inside the green box. Right in the middle gives the most points. " +
      "A heart with a long tail is a hold: press when it's in the box and keep holding until the tail is gone. From level 2 some tails are wavy, slide your finger up and down (or use the arrow keys) to keep the yellow dot on the line. " +
      "Sometimes a sore spot blinks on the patient, tap it gently for 15 points. Tapping when no heart is in the box or letting go too soon takes 3 points.",
    make: (skin, outfit, onEnd, level) => new GentleCheckup(skin, outfit, onEnd, level),
    guide: [
      { title: "Gentle Checkup", text: "Hearts slide to the green box. Tap anywhere (or press space) when one is inside it.", box: { x: 2, y: 50, w: 124, h: 16 } },
      { title: "Right on time", text: "Right in the middle is best. Too early or too late takes a few points, so listen to the rhythm." },
      { title: "Hold on", text: "A heart with a long tail? Press when it's in the box and keep holding until the whole tail has gone through." },
      { title: "Wavy tails", text: "From level 2 some tails wiggle. Keep holding and slide up and down (or use the arrow keys) so the yellow dot stays on the line." },
      { title: "Sore spots", text: "Sometimes a spot blinks on the patient. Tap it gently for 15 points before it fades.", box: { x: 42, y: 18, w: 24, h: 20 } },
    ],
  },
});

