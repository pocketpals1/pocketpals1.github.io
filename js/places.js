// Places outside the house you travel to with the Map: the play park and the supermarket.
// Each one has its own music and things to do with your Pal.
// The numbers in OUTSIDE and the food deals are in sql/012_outside.sql too, change both!

const PLACES = {
  park:   { name: "Play park",   tune: "park",   outdoor: true,
            hint: "Tap the swings, the slide, the sandbox, the bench, the ducks or the ice cream cart. Use the Map to go home." },
  market: { name: "Supermarket", tune: "market",
            hint: "Tap the shelves to shop, today's deals are half price. Tap the trolley, the gumball machine or the cashier. Use the Map to go home." },
};

ROOMS.park = { name: PLACES.park.name, hint: PLACES.park.hint };
ROOMS.market = { name: PLACES.market.name, hint: PLACES.market.hint };
ROOM_START.park = { x: 40, y: 48 };
ROOM_START.market = { x: 26, y: 46 };

// what each thing does. wait: seconds before your Pal can do the same thing again
const OUTSIDE = {
  swing:    { name: "Swings",       fun: 15, energy: -4, xp: 3, wait: 45 },
  slide:    { name: "Slide",        fun: 20, energy: -6, clean: -3, xp: 3, wait: 45 },
  sandbox:  { name: "Sandbox",      fun: 12, clean: -12, xp: 3, wait: 45 },
  bench:    { name: "Bench",        energy: 10, xp: 1, wait: 120 },
  ducks:    { name: "Ducks",        fun: 6, xp: 1, wait: 30 },
  icecream: { name: "Ice cream",    price: 6, hunger: 15, fun: 15, xp: 2, wait: 60 },
  trolley:  { name: "Trolley ride", fun: 10, energy: -3, xp: 2, wait: 45 },
  gumball:  { name: "Gumball",      price: 2, fun: 5, candy: 1, wait: 20 },
};

// two foods are half price every day, the same for everyone. Only foods that cost 2 or more
function dealsOn(day) {
  const foods = Object.keys(RULES.foods).filter(f => RULES.foods[f].price >= 2).sort();
  const a = (day * 7 + 3) % foods.length;
  let b = (day * 13 + 5) % foods.length;
  if (b === a) b = (b + 1) % foods.length;
  return [foods[a], foods[b]];
}

function todaysDeals() {
  return dealsOn(Math.floor(Date.now() / 86400000));
}

function marketPrice(food) {
  const price = RULES.foods[food].price;
  return todaysDeals().includes(food) ? Math.floor(price / 2) : price;
}

// ---------- the play park ----------

const PARK = {
  swing:    { x: 4,  y: 12, w: 28, h: 34 },
  slide:    { x: 36, y: 14, w: 28, h: 36 },
  icecream: { x: 68, y: 26, w: 20, h: 24 },
  bench:    { x: 96, y: 36, w: 28, h: 14 },
  sandbox:  { x: 4,  y: 56, w: 30, h: 14 },
  ducks:    { x: 92, y: 54, w: 36, h: 18 },
};

const MARKET = {
  shelves:  { x: 4,  y: 6,  w: 84, h: 38 },
  cashier:  { x: 96, y: 14, w: 30, h: 36 },
  trolley:  { x: 56, y: 50, w: 22, h: 14 },
  gumball:  { x: 2,  y: 46, w: 12, h: 22 },
};

const CASHIER_LINES = [
  "Hello! Lovely day for shopping.",
  "Did you see today's deals? Half the shop is talking about them.",
  "Your Pal is very polite. Most customers try to eat the samples.",
  "We get fresh berries every morning. Well, most mornings.",
  "No running with the trolley! Okay, maybe a little bit.",
  "Have a nice day, and say hi to the ducks in the park for me.",
];

// what your Pal is doing right now outside: { kind, t, length }
let outsideAct = null;
let ducks = [{ x: 100, y: 60, vx: 4 }, { x: 116, y: 64, vx: -3 }, { x: 108, y: 58, vx: 2 }];
let sandBits = [];
let gumballs = [];
let cartX = 0;

const ACT_LENGTH = { swing: 4, slide: 3.2, sandbox: 3, bench: 4, ducks: 3, icecream: 2.5, trolley: 3.5, gumball: 1.6 };

function startOutsideAct(kind) {
  outsideAct = { kind, t: 0, length: ACT_LENGTH[kind] };
  pal.idleTime = 0;
  if (kind === "ducks") for (const d of ducks) d.vx = (pal.x + 10 - d.x) > 0 ? 8 : -8;
}

function outsideBusy() {
  return outsideAct !== null;
}

// where the swing seat is right now
function swingSeat() {
  const s = PARK.swing;
  const a = outsideAct && outsideAct.kind === "swing" ? outsideAct : null;
  const angle = a ? Math.sin(a.t * 3.2) * 0.38 * Math.sin(Math.min(1, a.t / a.length) * Math.PI) : 0;
  return { px: s.x + 14, py: s.y + 2, x: s.x + 14 + Math.sin(angle) * 24, y: s.y + 2 + Math.cos(angle) * 24 };
}

// moves your Pal along with what it is doing
function updatePlace(dt) {
  for (const d of ducks) {
    d.x += d.vx * dt;
    if (d.x < 96 || d.x > 122) d.vx *= -1;
    d.x = clamp(d.x, 96, 122);
  }
  sandBits = sandBits.filter(s => (s.life -= dt) > 0);
  for (const s of sandBits) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 60 * dt;
  }
  gumballs = gumballs.filter(g => (g.life -= dt) > 0);
  for (const g of gumballs) g.y = Math.min(g.y + 30 * dt, 64);

  const a = outsideAct;
  if (!a) return;
  a.t += dt;
  const k = Math.min(1, a.t / a.length);
  const start = ROOM_START[room];
  if (a.kind === "swing") {
    const seat = swingSeat();
    pal.x = seat.x - 10;
    pal.y = seat.y - 16;
    pal.facingLeft = Math.cos(a.t * 3.2) < 0;
  } else if (a.kind === "slide") {
    // up the ladder, then down the slide
    if (k < 0.45) {
      pal.x = 30;
      pal.y = 48 - (k / 0.45) * 46;
    } else {
      const s = (k - 0.45) / 0.55;
      pal.x = 35 + s * 18;
      pal.y = 2 + s * 29;
      pal.facingLeft = false;
    }
  } else if (a.kind === "sandbox") {
    pal.x = 9;
    pal.y = 44;
    if (Math.random() < dt * 14) {
      sandBits.push({ x: 18 + Math.random() * 8, y: 60, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 20, life: 0.8 });
    }
  } else if (a.kind === "bench") {
    pal.x = 100;
    pal.y = 24;
    if (Math.random() < dt * 1.2) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  } else if (a.kind === "ducks") {
    pal.x = 82;
    pal.y = 46;
    pal.facingLeft = false;
    if (Math.random() < dt * 4) sandBits.push({ x: 102 + Math.random() * 16, y: 56, vx: 0, vy: 10, life: 0.4, crumb: true });
  } else if (a.kind === "icecream") {
    pal.x = 52;
    pal.y = 46;
    pal.facingLeft = false;
  } else if (a.kind === "trolley") {
    cartX = Math.sin(k * Math.PI) * -46;
    pal.x = 58 + cartX;
    pal.y = 36;
    pal.facingLeft = k < 0.5;
  } else if (a.kind === "gumball") {
    pal.x = 14;
    pal.y = 46;
    pal.facingLeft = true;
  }
  if (a.t >= a.length) {
    outsideAct = null;
    cartX = 0;
    pal.x = start.x;
    pal.y = start.y;
    pal.hop = 0.4;
  }
}

function drawPark(ctx) {
  // sky and trees far away
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 10, "#6e7a80");
  px(ctx, 20, 6, 14, 3, "#a8aea8");
  px(ctx, 84, 10, 18, 3, "#a8aea8");
  for (let x = 0; x < 128; x += 16) {
    px(ctx, x, 26 + (x % 3) * 2, 14, 14, "#4e5a30");
    px(ctx, x + 3, 22 + (x % 3) * 2, 8, 4, "#56603f");
  }
  // grass and a sandy path
  px(ctx, 0, 38, 128, 34, "#5a6a38");
  px(ctx, 0, 38, 128, 1, "#4a5a2e");
  px(ctx, 36, 52, 56, 6, "#8a7a5a");
  for (let x = 2; x < 128; x += 9) px(ctx, x, 44 + (x % 4) * 6, 1, 2, "#6e7e44");

  // swings
  const s = PARK.swing;
  px(ctx, s.x + 2, s.y, 2, 34, "#5e4430");
  px(ctx, s.x + 25, s.y, 2, 34, "#5e4430");
  px(ctx, s.x + 2, s.y, 25, 2, "#6e5438");
  // two ropes from the top bar to the seat
  const seat = swingSeat();
  for (const off of [-5, 5]) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      px(ctx, Math.round(seat.px + off + (seat.x - seat.px) * t), Math.round(seat.py + (seat.y - seat.py) * t), 1, 1, "#8a7a64");
    }
  }

  // slide with a ladder
  const l = PARK.slide;
  px(ctx, l.x, l.y + 6, 2, 30, "#6e5438");
  px(ctx, l.x + 6, l.y + 6, 2, 30, "#6e5438");
  for (let y = l.y + 9; y < l.y + 36; y += 5) px(ctx, l.x, y, 8, 1, "#6e5438");
  px(ctx, l.x, l.y + 4, 10, 3, "#a8443a");
  for (let i = 0; i < 18; i++) px(ctx, l.x + 9 + i, l.y + 6 + Math.round(i * 1.6), 2, 2, "#c98a3a");

  // ice cream cart with an umbrella
  const c = PARK.icecream;
  px(ctx, c.x + 9, c.y + 3, 1, 10, "#5e4430");
  px(ctx, c.x, c.y, 20, 3, "#c0504a");
  px(ctx, c.x + 4, c.y, 4, 3, "#ece4d8");
  px(ctx, c.x + 12, c.y, 4, 3, "#ece4d8");
  px(ctx, c.x + 2, c.y + 13, 16, 9, "#d8cfc4");
  px(ctx, c.x + 2, c.y + 13, 16, 2, "#8ab0b8");
  px(ctx, c.x + 4, c.y + 22, 3, 3, "#3e2a1a");
  px(ctx, c.x + 13, c.y + 22, 3, 3, "#3e2a1a");
  px(ctx, c.x + 8, c.y + 17, 4, 4, "#c98a7e");

  // bench
  const b = PARK.bench;
  px(ctx, b.x, b.y + 6, 28, 2, "#6e5438");
  px(ctx, b.x, b.y, 28, 2, "#6e5438");
  px(ctx, b.x + 2, b.y + 8, 2, 6, "#3e2a1a");
  px(ctx, b.x + 24, b.y + 8, 2, 6, "#3e2a1a");

  // sandbox
  const sb = PARK.sandbox;
  px(ctx, sb.x, sb.y, sb.w, sb.h, "#6e5438");
  px(ctx, sb.x + 2, sb.y + 2, sb.w - 4, sb.h - 4, "#d8c090");
  px(ctx, sb.x + 6, sb.y + 5, 5, 3, "#c8a870");
  px(ctx, sb.x + 20, sb.y + 4, 3, 4, "#a8443a");

  // pond with ducks
  const d = PARK.ducks;
  px(ctx, d.x + 2, d.y + 2, d.w - 4, d.h - 4, "#4e6a7a");
  px(ctx, d.x + 4, d.y, d.w - 8, d.h, "#4e6a7a");
  px(ctx, d.x + 6, d.y + 4, 8, 1, "#6e8a9a");
  for (const duck of ducks) {
    const x = Math.round(duck.x);
    const y = Math.round(duck.y);
    px(ctx, x, y, 5, 3, "#ece4d8");
    px(ctx, duck.vx < 0 ? x : x + 3, y - 2, 2, 2, "#ece4d8");
    px(ctx, duck.vx < 0 ? x - 1 : x + 5, y - 1, 1, 1, "#e8a040");
  }
  for (const s2 of sandBits) px(ctx, Math.round(s2.x), Math.round(s2.y), 1, 1, s2.crumb ? "#c8904a" : "#d8c090");
}

// in front of the Pal
function drawParkFront(ctx) {
  const a = outsideAct;
  const seat = swingSeat();
  px(ctx, Math.round(seat.x) - 7, Math.round(seat.y), 14, 2, "#a8443a");
  if (a && a.kind === "icecream" && a.t > 0.6) {
    px(ctx, pal.x + 13, pal.y + 8, 3, 4, "#c8904a");
    px(ctx, pal.x + 12, pal.y + 5, 5, 3, "#c98a7e");
  }
  drawWeather(ctx, { x: 0, y: 0, w: 128, h: 72 });
}

// ---------- the supermarket ----------

function drawMarket(ctx) {
  px(ctx, 0, 0, 128, 46, "#8e8478");
  px(ctx, 0, 0, 128, 4, "#6e6458");
  for (let x = 0; x < 128; x += 16) px(ctx, x + 4, 1, 8, 2, "#e8e0c8");
  // floor tiles
  for (let y = 46; y < 72; y += 6) {
    for (let x = 0; x < 128; x += 6) px(ctx, x, y, 6, 6, (x + y) % 12 === 4 ? "#6e6458" : "#5e564c");
  }

  // shelves full of food
  const deals = todaysDeals();
  const foods = Object.keys(RULES.foods);
  for (const [sx, from] of [[6, 0], [48, 6]]) {
    px(ctx, sx, 8, 40, 36, "#5e4430");
    for (let row = 0; row < 3; row++) {
      px(ctx, sx + 1, 18 + row * 12, 38, 2, "#3e2a1a");
      for (let i = 0; i < 4; i++) {
        const food = foods[(from + row * 2 + i) % foods.length];
        drawIcon(ctx, food, sx + 3 + i * 9, 11 + row * 12);
        if (deals.includes(food)) px(ctx, sx + 3 + i * 9, 16 + row * 12, 3, 2, "#e8c860");
      }
    }
  }
  // the deals sign
  px(ctx, 36, 2, 20, 5, "#e8c860");
  px(ctx, 38, 3, 2, 3, "#a8443a");
  px(ctx, 42, 3, 2, 3, "#a8443a");
  px(ctx, 46, 3, 8, 1, "#a8443a");
  px(ctx, 46, 5, 8, 1, "#a8443a");

  // the cashier, a friendly badger behind the counter
  const c = MARKET.cashier;
  const bob = Math.floor(performance.now() / 700) % 2;
  px(ctx, c.x + 8, c.y + 4 + bob, 14, 12, "#5e5a56");
  px(ctx, c.x + 13, c.y + 4 + bob, 4, 12, "#e8e0d8");
  px(ctx, c.x + 10, c.y + 9 + bob, 2, 2, "#1e1a18");
  px(ctx, c.x + 18, c.y + 9 + bob, 2, 2, "#1e1a18");
  px(ctx, c.x + 14, c.y + 13 + bob, 2, 1, "#1e1a18");
  px(ctx, c.x + 6, c.y + 16, 18, 4, "#4a6070");
  px(ctx, c.x, c.y + 20, 30, 16, "#6e5438");
  px(ctx, c.x, c.y + 20, 30, 2, "#8a6e4e");
  px(ctx, c.x + 3, c.y + 16, 6, 4, "#3e3a36");
  px(ctx, c.x + 4, c.y + 17, 4, 1, "#8ab0b8");

  // gumball machine
  const g = MARKET.gumball;
  px(ctx, g.x + 1, g.y, 10, 10, "#c8d0d0");
  px(ctx, g.x + 2, g.y + 1, 8, 8, "#e8ecec");
  for (const [bx, by, col] of [[3, 3, "#c0504a"], [6, 2, "#e8c860"], [5, 5, "#6e8aa0"], [8, 5, "#7aa060"], [3, 6, "#c98a7e"]]) {
    px(ctx, g.x + bx, g.y + by, 2, 2, col);
  }
  px(ctx, g.x + 2, g.y + 10, 8, 10, "#a8443a");
  px(ctx, g.x + 5, g.y + 13, 2, 2, "#3e2a1a");
  px(ctx, g.x + 4, g.y + 20, 4, 2, "#6e2a22");
  for (const b of gumballs) px(ctx, Math.round(b.x), Math.round(b.y), 2, 2, b.color);
}

function drawMarketFront(ctx) {
  // the trolley is in front so your Pal sits inside it
  const t = MARKET.trolley;
  const x = t.x + Math.round(cartX);
  px(ctx, x, t.y, 22, 1, "#a8b0b8");
  for (let i = 0; i < 9; i++) px(ctx, x + 1 + Math.floor(i / 3), t.y + 1 + i, 20 - Math.floor(i / 3) * 2, 1, i % 3 === 0 ? "#a8b0b8" : "rgba(168, 176, 184, 0.35)");
  for (let i = 0; i < 22; i += 4) px(ctx, x + i, t.y, 1, 6, "#a8b0b8");
  px(ctx, x + 21, t.y - 4, 1, 5, "#a8b0b8");
  px(ctx, x + 19, t.y - 4, 4, 1, "#c0504a");
  px(ctx, x + 4, t.y + 11, 2, 2, "#2e2a26");
  px(ctx, x + 16, t.y + 11, 2, 2, "#2e2a26");
}

// ---------- the map ----------

function drawMapPicture(ctx) {
  px(ctx, 0, 0, 128, 72, "#5a6a38");
  for (let i = 0; i < 40; i++) px(ctx, (i * 37) % 128, (i * 23) % 72, 1, 1, "#6e7e44");
  // roads
  px(ctx, 0, 44, 128, 6, "#8a7a5a");
  px(ctx, 60, 20, 6, 26, "#8a7a5a");
  for (let x = 2; x < 128; x += 8) px(ctx, x, 46, 4, 1, "#c8b890");
  // home
  px(ctx, 12, 26, 22, 16, "#8a6e4e");
  for (let i = 0; i < 12; i++) px(ctx, 10 + i, 26 - i, 26 - i * 2, 1, "#6e3a30");
  px(ctx, 20, 34, 6, 8, "#4a3220");
  px(ctx, 14, 29, 4, 4, "#e8c860");
  px(ctx, 28, 29, 4, 4, "#e8c860");
  // supermarket
  px(ctx, 46, 4, 34, 16, "#a8a094");
  px(ctx, 46, 4, 34, 3, "#c0504a");
  px(ctx, 50, 10, 10, 6, "#8ab0b8");
  px(ctx, 66, 10, 10, 6, "#8ab0b8");
  px(ctx, 60, 12, 6, 8, "#4a6070");
  // park
  px(ctx, 88, 52, 36, 18, "#4e6a3a");
  for (const [tx, ty] of [[92, 50], [116, 52], [104, 60]]) {
    px(ctx, tx + 2, ty + 4, 2, 5, "#4a3220");
    px(ctx, tx, ty, 6, 5, "#3e5a2a");
  }
  px(ctx, 96, 60, 6, 1, "#a8443a");
  px(ctx, 96, 60, 1, 6, "#5e4430");
  px(ctx, 101, 60, 1, 6, "#5e4430");
  px(ctx, 110, 62, 10, 6, "#4e6a7a");
  px(ctx, 112, 63, 3, 2, "#ece4d8");
  // where you are now
  const here = room === "park" ? [104, 50] : room === "market" ? [62, 24] : [22, 18];
  if (Math.floor(performance.now() / 400) % 2) {
    px(ctx, here[0] - 2, here[1] - 6, 5, 5, "#e8c860");
    px(ctx, here[0], here[1] - 1, 1, 2, "#e8c860");
  }
}

const MAP_SPOTS = {
  home:   { x: 8,  y: 12, w: 30, h: 32 },
  market: { x: 44, y: 2,  w: 38, h: 20 },
  park:   { x: 86, y: 48, w: 40, h: 24 },
};

// ---------- the music for each place ----------

TUNES.park = {
  beat: 0.24, lead: "triangle", volume: 0.1, bass: [48, 55, 53, 55],
  notes: [
    [72, 1], [76, 1], [79, 2], [76, 1], [72, 1], [74, 2],
    [77, 1], [76, 1], [74, 1], [72, 1], [71, 2], [0, 2],
    [72, 1], [76, 1], [79, 1], [81, 1], [79, 2], [76, 2],
    [74, 1], [76, 1], [72, 2], [0, 4],
  ],
};

TUNES.market = {
  beat: 0.32, lead: "square", volume: 0.035, bass: [41, 43, 45, 43],
  notes: [
    [65, 1], [69, 1], [72, 1], [76, 2], [74, 1], [72, 2],
    [70, 1], [69, 1], [67, 1], [65, 3], [0, 2],
    [67, 1], [70, 1], [74, 1], [77, 2], [76, 1], [74, 2],
    [72, 1], [69, 1], [67, 1], [65, 3], [0, 2],
  ],
};

function placeTune() {
  if (minigame) return "game";
  return PLACES[room] ? PLACES[room].tune : "home";
}
