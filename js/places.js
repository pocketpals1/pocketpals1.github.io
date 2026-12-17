// Places outside the house you travel to with the Map: the play park and the supermarket.
// Each place has a few screens you walk through with the arrows, its own music and things to do with your Pal.
// The numbers in OUTSIDE, the food deals and the supermarket-only things are in sql/012_outside.sql
// and sql/018_bigger_town.sql too, change both!
// More places are in js/town.js

const PLACES = {
  park:          { group: "park", name: "Play park",       tune: "park", outdoor: true,
                   hint: "Tap the swings, the slide, the sandbox, the bench, the ducks or the ice cream cart. Walk right for the lake and the meadow. Use the Map to go home." },
  park_lake:     { group: "park", name: "Park lake",       tune: "park", outdoor: true,
                   hint: "Tap the rowboat, the wishing fountain, the stepping stones or the picnic blanket." },
  park_meadow:   { group: "park", name: "Meadow",          tune: "park", outdoor: true,
                   hint: "Tap the kite, the seesaw, the roundabout or the hopscotch squares." },
  market:        { group: "market", name: "Supermarket",   tune: "market",
                   hint: "Tap the shelves to shop, today's deals are half price. Tap the trolley, the gumball machine or Mrs. Burrow the cashier to chat. Walk right for the bakery and the gift corner." },
  market_bakery: { group: "market", name: "Bakery",        tune: "market",
                   hint: "Tap the counter for treats you can only get here, or Juniper the baker to chat. Try a free sample, or put your Pal on the big scale. The fruit crates have the normal food." },
  market_gifts:  { group: "market", name: "Gift corner",   tune: "market",
                   hint: "Tap the clothes rack for clothes only sold here. Tap the photo booth or the duck ride." },
};

// walk left and right through each place in this order
const PLACE_ORDER = {
  park: ["park", "park_lake", "park_meadow"],
  market: ["market", "market_bakery", "market_gifts"],
};

function roomOrder(id) {
  return PLACES[id] ? PLACE_ORDER[PLACES[id].group] : homeOrder();
}

for (const [id, place] of Object.entries(PLACES)) ROOMS[id] = { name: place.name, hint: place.hint };
Object.assign(ROOM_START, {
  park: { x: 40, y: 48 },
  park_lake: { x: 36, y: 40 },
  park_meadow: { x: 63, y: 42 },
  market: { x: 26, y: 46 },
  market_bakery: { x: 48, y: 46 },
  market_gifts: { x: 30, y: 48 },
});

// what each thing does. wait: seconds before your Pal can do the same thing again.
// Only the first perDay times a day (OUTSIDE_PER_DAY if not set) give stats, xp, Sparkles and candy,
// after that it's just for fun. Same as rewards_per_day in sql/021_short_waits.sql
const OUTSIDE_PER_DAY = 5;
const OUTSIDE = {
  swing:      { name: "Swings",           fun: 15, energy: -4, xp: 3, wait: 10 },
  slide:      { name: "Slide",            fun: 20, energy: -6, clean: -3, xp: 3, wait: 10 },
  sandbox:    { name: "Sandbox",          fun: 12, clean: -12, xp: 3, wait: 10 },
  bench:      { name: "Bench",            energy: 10, xp: 1, wait: 10 },
  ducks:      { name: "Ducks",            fun: 6, xp: 1, wait: 10 },
  icecream:   { name: "Ice cream",        price: 6, hunger: 15, fun: 15, xp: 2, wait: 10 },
  trolley:    { name: "Trolley ride",     fun: 10, energy: -3, xp: 2, wait: 10 },
  gumball:    { name: "Gumball",          price: 2, fun: 5, candy: 1, wait: 10 },
  // the lake
  boat:       { name: "Rowboat",          fun: 18, energy: -5, xp: 3, wait: 10 },
  fountain:   { name: "Wishing fountain", price: 1, fun: 8, xp: 1, wait: 10 },
  stones:     { name: "Stepping stones",  fun: 10, energy: -3, clean: -4, xp: 2, wait: 10 },
  picnic:     { name: "Picnic",           price: 4, hunger: 20, energy: 6, fun: 6, xp: 2, wait: 10 },
  // the meadow
  kite:       { name: "Kite",             fun: 14, energy: -3, xp: 3, wait: 10 },
  seesaw:     { name: "Seesaw",           fun: 15, energy: -4, xp: 3, wait: 10 },
  roundabout: { name: "Roundabout",       fun: 18, energy: -6, xp: 3, wait: 10 },
  hopscotch:  { name: "Hopscotch",        fun: 10, energy: -4, xp: 2, wait: 10 },
  // the bakery and the gift corner
  sample:     { name: "Free sample",      hunger: 6, fun: 4, xp: 1, wait: 10 },
  scale:      { name: "Big scale",        fun: 5, xp: 1, wait: 10 },
  photo:      { name: "Photo booth",      price: 3, fun: 12, xp: 2, wait: 10 },
  duckride:   { name: "Duck ride",        price: 2, fun: 15, energy: -2, xp: 2, wait: 10 },
};

// two foods are half price every day, the same for everyone. Only foods that cost 2 or more,
// and never the bakery treats
function dealsOn(day) {
  const foods = Object.keys(RULES.foods).filter(f => RULES.foods[f].price >= 2 && everydayFood(f)).sort();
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

const LAKE = {
  fountain: { x: 4,  y: 18, w: 24, h: 28 },
  picnic:   { x: 4,  y: 54, w: 28, h: 15 },
  stones:   { x: 38, y: 58, w: 26, h: 12 },
  boat:     { x: 84, y: 48, w: 26, h: 14 },
};
const STEPPING_STONES = [{ x: 40, y: 64 }, { x: 49, y: 61 }, { x: 58, y: 65 }];

const MEADOW = {
  kite:       { x: 4,  y: 48, w: 18, h: 18 },
  seesaw:     { x: 22, y: 42, w: 40, h: 16 },
  roundabout: { x: 86, y: 40, w: 36, h: 18 },
  hopscotch:  { x: 30, y: 62, w: 72, h: 9 },
};

const BAKERY = {
  baker:  { x: 4,  y: 10, w: 62, h: 38 },
  sample: { x: 70, y: 34, w: 18, h: 16 },
  scale:  { x: 98, y: 20, w: 24, h: 32 },
  crates: { x: 90, y: 56, w: 36, h: 14 },
};

const GIFTS = {
  rack:     { x: 4,  y: 10, w: 44, h: 38 },
  photo:    { x: 56, y: 6,  w: 26, h: 44 },
  duckride: { x: 90, y: 26, w: 32, h: 30 },
};

// what your Pal is doing right now outside: { kind, t, length }
let outsideAct = null;
let ducks = [{ x: 100, y: 60, vx: 4 }, { x: 116, y: 64, vx: -3 }, { x: 108, y: 58, vx: 2 }];
let sandBits = [];
let gumballs = [];
let cartX = 0;

let flash = 0;

const ACT_LENGTH = {
  swing: 4, slide: 3.2, sandbox: 3, bench: 4, ducks: 3, icecream: 2.5, trolley: 3.5, gumball: 1.6,
  boat: 5, fountain: 2, stones: 3.6, picnic: 4, kite: 5, seesaw: 4, roundabout: 4, hopscotch: 4,
  sample: 2, scale: 2.5, photo: 3.5, duckride: 4,
};

function startOutsideAct(kind) {
  outsideAct = { kind, t: 0, length: ACT_LENGTH[kind] };
  pal.idleTime = 0;
  if (kind === "ducks") for (const d of ducks) d.vx = (pal.x + 10 - d.x) > 0 ? 8 : -8;
}

function actNow(kind) {
  return outsideAct && outsideAct.kind === kind ? outsideAct : null;
}

// how far the rowboat is out on the lake
function boatSpot() {
  const a = actNow("boat");
  const off = a ? Math.round(Math.sin(a.t * Math.PI * 2 / a.length) * -22) : 0;
  return { x: LAKE.boat.x + off, y: LAKE.boat.y + (a ? Math.round(Math.sin(a.t * 3) * 0.6) : 0) };
}

// -1..1, 1 means your Pal's end is up
function seesawTilt() {
  const a = actNow("seesaw");
  return a ? Math.sin(a.t * 3) * Math.sin(Math.min(1, a.t / a.length) * Math.PI) : -0.6;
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
  updateTown(dt);
  for (const d of ducks) {
    d.x += d.vx * dt;
    if (d.x < 96 || d.x > 122) d.vx *= -1;
    d.x = clamp(d.x, 96, 122);
  }
  sandBits = sandBits.filter(s => (s.life -= dt) > 0);
  for (const s of sandBits) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (!s.sparkle) s.vy += 60 * dt;
  }
  if (flash > 0) flash -= dt;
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
  } else if (a.kind === "boat") {
    const b = boatSpot();
    pal.x = b.x + 3;
    pal.y = b.y - 11;
    pal.facingLeft = Math.cos(a.t * Math.PI * 2 / a.length) > 0;
  } else if (a.kind === "fountain") {
    pal.x = 26;
    pal.y = 32;
    pal.facingLeft = true;
    if (a.t > 0.5 && a.t - dt <= 0.5) {
      sandBits.push({ x: 26, y: 38, vx: -24, vy: -40, life: 0.6, coin: true });
    }
    if (a.t > 1.1 && Math.random() < dt * 10) sandBits.push({ x: 12 + Math.random() * 10, y: 26, vx: 0, vy: -12, life: 0.5, sparkle: true });
  } else if (a.kind === "stones") {
    // hop over the stones to the lily pad and back
    const path = [...STEPPING_STONES, ...STEPPING_STONES.slice(0, 2).reverse()];
    const f = k * path.length;
    const i = Math.min(path.length - 1, Math.floor(f));
    const from = i === 0 ? { x: ROOM_START.park_lake.x + 10, y: 56 } : path[i - 1];
    const to = path[i];
    const step = f - i;
    pal.x = Math.round(from.x + (to.x - from.x) * step) - 10;
    pal.y = Math.round(from.y + (to.y - from.y) * step - Math.sin(step * Math.PI) * 6) - 14;
    pal.facingLeft = to.x < from.x;
  } else if (a.kind === "picnic") {
    pal.x = 8;
    pal.y = 44;
    pal.facingLeft = false;
    if (Math.random() < dt * 1.5) pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  } else if (a.kind === "kite") {
    pal.x = 4 + Math.round(Math.sin(a.t * 1.3) * 3);
    pal.y = 46;
    pal.facingLeft = false;
  } else if (a.kind === "seesaw") {
    const tilt = seesawTilt();
    pal.x = MEADOW.seesaw.x - 4;
    pal.y = MEADOW.seesaw.y - 6 - Math.round(tilt * 8);
    pal.facingLeft = false;
  } else if (a.kind === "roundabout") {
    const r = MEADOW.roundabout;
    const angle = a.t * 4;
    pal.x = Math.round(r.x + r.w / 2 - 10 + Math.cos(angle) * 9);
    pal.y = Math.round(r.y - 6 + Math.sin(angle) * 2);
    pal.facingLeft = Math.sin(angle) > 0;
  } else if (a.kind === "hopscotch") {
    const h = MEADOW.hopscotch;
    const f = k * 8;
    const step = f - Math.floor(f);
    pal.x = Math.round(h.x - 6 + f * 8);
    pal.y = 46 - Math.round(Math.sin(step * Math.PI) * 6);
    pal.facingLeft = false;
  } else if (a.kind === "sample") {
    pal.x = 66;
    pal.y = 38;
    pal.facingLeft = false;
  } else if (a.kind === "scale") {
    pal.x = BAKERY.scale.x + 2;
    pal.y = BAKERY.scale.y + 18 - (k < 0.2 ? Math.round(Math.sin(k / 0.2 * Math.PI) * 8) : 0);
  } else if (a.kind === "photo") {
    pal.x = GIFTS.photo.x + 3;
    pal.y = GIFTS.photo.y + 22;
    for (const at of [1, 1.8, 2.6]) if (a.t > at && a.t - dt <= at) flash = 0.25;
  } else if (a.kind === "duckride") {
    const d = GIFTS.duckride;
    pal.x = d.x + 6;
    pal.y = d.y + 4 + Math.round(Math.sin(a.t * 6) * 2);
    pal.facingLeft = false;
  } else if (TOWN_POSES[a.kind]) {
    TOWN_POSES[a.kind](a, k);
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
  drawParkBackdrop(ctx);
  px(ctx, 36, 52, 56, 6, "#8a7a5a");
  for (let x = 2; x < 128; x += 9) px(ctx, x, 44 + (x % 4) * 6, 1, 2, "#6e7e44");
  drawParkThings(ctx);
}

// sky, trees far away and grass, the same in every part of the park
function drawParkBackdrop(ctx) {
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
}

function drawParkThings(ctx) {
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
  const foods = Object.keys(RULES.foods).filter(everydayFood);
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

// ---------- the park lake ----------

function drawLake(ctx) {
  drawParkBackdrop(ctx);
  const t = performance.now() / 1000;
  for (let x = 3; x < 56; x += 7) px(ctx, x, 42 + (x % 5) * 4, 1, 2, "#6e7e44");

  // the lake, with a little inlet for the stepping stones
  px(ctx, 62, 42, 66, 30, "#4e6a7a");
  px(ctx, 58, 46, 4, 26, "#4e6a7a");
  px(ctx, 34, 60, 28, 12, "#4e6a7a");
  px(ctx, 36, 59, 24, 1, "#4e6a7a");
  for (let i = 0; i < 5; i++) {
    const rx = 66 + ((i * 23 + Math.floor(t * 4)) % 56);
    px(ctx, rx, 50 + i * 4, 5, 1, "#6e8a9a");
  }
  // reeds
  for (const [rx, h] of [[60, 6], [62, 8], [64, 5], [124, 7], [126, 5]]) {
    px(ctx, rx, 42 - h, 1, h, "#6e7a3a");
    px(ctx, rx, 42 - h, 1, 2, "#6e4a30");
  }
  // the jetty
  px(ctx, 66, 45, 20, 3, "#6e5438");
  for (let x = 66; x < 86; x += 4) px(ctx, x, 45, 1, 3, "#5e4430");
  px(ctx, 68, 48, 2, 4, "#3e2a1a");
  px(ctx, 82, 48, 2, 4, "#3e2a1a");

  // inside of the rowboat, the side is drawn in front of your Pal
  const b = boatSpot();
  px(ctx, b.x + 2, b.y + 3, 22, 2, "#4a2e1a");

  // stepping stones and a frog on a lily pad
  for (const st of STEPPING_STONES) {
    px(ctx, st.x - 3, st.y, 7, 3, "#8a8478");
    px(ctx, st.x - 2, st.y - 1, 5, 1, "#a8a094");
  }
  px(ctx, 64, 66, 8, 3, "#5a7a3a");
  px(ctx, 65, 65, 6, 1, "#5a7a3a");
  const jump = actNow("stones") && actNow("stones").t > 1.6 && actNow("stones").t < 2.2 ? 3 : 0;
  px(ctx, 66, 63 - jump, 5, 3, "#6e8a4a");
  px(ctx, 66, 62 - jump, 2, 1, "#6e8a4a");
  px(ctx, 69, 62 - jump, 2, 1, "#6e8a4a");
  if (Math.floor(t * 2) % 7) {
    px(ctx, 66, 62 - jump, 1, 1, "#241a18");
    px(ctx, 70, 62 - jump, 1, 1, "#241a18");
  }

  // wishing fountain
  const f = LAKE.fountain;
  px(ctx, f.x, f.y + 20, 24, 8, "#8a8478");
  px(ctx, f.x - 1, f.y + 18, 26, 3, "#a8a094");
  px(ctx, f.x + 2, f.y + 19, 20, 1, "#6e8a9a");
  px(ctx, f.x + 10, f.y + 6, 4, 13, "#8a8478");
  px(ctx, f.x + 6, f.y + 4, 12, 3, "#a8a094");
  for (let i = 0; i < 3; i++) {
    const dy = (t * 12 + i * 5) % 14;
    px(ctx, f.x + 7 + i * 4, f.y + 6 + Math.round(dy), 1, 2, "#8ab0b8");
  }
  px(ctx, f.x + 11, f.y, 2, 4, "#8ab0b8");
  px(ctx, f.x + 5, f.y + 22, 2, 1, "#e8c860");
  px(ctx, f.x + 16, f.y + 23, 2, 1, "#e8c860");

  // picnic blanket and a basket
  const p = LAKE.picnic;
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 7; x++) px(ctx, p.x + x * 4, p.y + 2 + y * 4, 4, 4, (x + y) % 2 ? "#a8443a" : "#d8c8b0");
  }
  px(ctx, p.x + 20, p.y - 1, 8, 6, "#8a6e4e");
  px(ctx, p.x + 20, p.y - 1, 8, 1, "#6e5438");
  px(ctx, p.x + 21, p.y - 4, 1, 3, "#6e5438");
  px(ctx, p.x + 26, p.y - 4, 1, 3, "#6e5438");
  px(ctx, p.x + 21, p.y - 4, 6, 1, "#6e5438");
}

function drawLakeFront(ctx) {
  const b = boatSpot();
  px(ctx, b.x, b.y + 4, 26, 3, "#7e4a2c");
  px(ctx, b.x + 2, b.y + 7, 22, 2, "#6e3e24");
  px(ctx, b.x, b.y + 4, 26, 1, "#a86a3a");
  const a = actNow("boat");
  const oar = a ? Math.round(Math.sin(a.t * 5) * 3) : 0;
  px(ctx, b.x - 3 + oar, b.y + 6, 6, 1, "#8a6e4e");
  px(ctx, b.x + 23 - oar, b.y + 6, 6, 1, "#8a6e4e");
  if (actNow("picnic") && actNow("picnic").t > 0.8) drawIcon(ctx, "apple", pal.x + 14, pal.y + 10);
}

// ---------- the meadow ----------

function drawMeadow(ctx) {
  drawParkBackdrop(ctx);
  const t = performance.now() / 1000;
  // hills far away
  for (let x = 0; x < 128; x++) {
    const h = Math.round(4 + Math.sin(x / 11) * 3);
    px(ctx, x, 38 - h, 1, h, "#62723e");
  }
  // flowers
  for (let i = 0; i < 26; i++) {
    const fx = (i * 41) % 126;
    const fy = 40 + (i * 17) % 30;
    px(ctx, fx, fy, 1, 1, ["#c98a7e", "#e8c860", "#d8cfc4", "#8a7aa8"][i % 4]);
  }

  // the kite, lying on the grass or up in the sky
  const k = actNow("kite");
  if (k) {
    const kx = 34 + Math.round(Math.sin(k.t * 1.1) * 12);
    const ky = 6 + Math.round(Math.cos(k.t * 1.7) * 3);
    const hx = pal.x + 16;
    const hy = pal.y + 8;
    for (let i = 0; i <= 30; i++) {
      const s2 = i / 30;
      px(ctx, Math.round(hx + (kx + 4 - hx) * s2), Math.round(hy + (ky + 9 - hy) * s2 + Math.sin(s2 * Math.PI) * 4), 1, 1, "#d8cfc4");
    }
    drawKite(ctx, kx, ky, t);
  } else {
    drawKite(ctx, MEADOW.kite.x + 2, MEADOW.kite.y + 2, 0);
  }

  // hopscotch squares on a sandy path
  const h = MEADOW.hopscotch;
  px(ctx, h.x - 2, h.y - 1, h.w + 4, h.h + 1, "#8a7a5a");
  for (let i = 0; i < 9; i++) {
    const sx = h.x + i * 8;
    px(ctx, sx, h.y, 7, 1, "#d8cfc4");
    px(ctx, sx, h.y + 6, 7, 1, "#d8cfc4");
    px(ctx, sx, h.y, 1, 7, "#d8cfc4");
    px(ctx, sx + 6, h.y, 1, 7, "#d8cfc4");
    for (let d = 0; d <= i % 3; d++) px(ctx, sx + 2 + d, h.y + 3, 1, 1, "#d8cfc4");
  }

  // seesaw, a squirrel friend sits on the other end
  const sw = MEADOW.seesaw;
  const tilt = seesawTilt();
  const mid = sw.x + 20;
  px(ctx, mid - 3, sw.y + 10, 6, 6, "#5e4430");
  px(ctx, mid - 1, sw.y + 8, 2, 2, "#5e4430");
  for (let i = 0; i < 40; i++) {
    const y = Math.round(sw.y + 8 - tilt * 8 * (20 - i) / 20);
    px(ctx, sw.x + i, y, 1, 2, "#a8443a");
  }
  const leftY = Math.round(sw.y + 8 - tilt * 8);
  const rightY = Math.round(sw.y + 8 + tilt * 8);
  px(ctx, sw.x + 4, leftY - 4, 1, 4, "#5e4430");
  px(ctx, sw.x + 35, rightY - 4, 1, 4, "#5e4430");
  drawSquirrel(ctx, sw.x + 30, rightY - 7);

  // roundabout
  const r = MEADOW.roundabout;
  const spin = actNow("roundabout") ? Math.floor(actNow("roundabout").t * 12) : 0;
  px(ctx, r.x + 17, r.y - 2, 2, 12, "#8a8478");
  px(ctx, r.x + 4, r.y + 2, 28, 1, "#8a8478");
  px(ctx, r.x + 4, r.y + 2, 1, 8, "#8a8478");
  px(ctx, r.x + 31, r.y + 2, 1, 8, "#8a8478");
  px(ctx, r.x, r.y + 10, 36, 5, "#6e5438");
  for (let i = 0; i < 6; i++) {
    const sx = r.x + 1 + ((i * 6 + spin) % 34);
    px(ctx, sx, r.y + 10, 3, 2, i % 2 ? "#e8c860" : "#a8443a");
  }
  px(ctx, r.x + 2, r.y + 15, 32, 2, "#3e2a1a");
}

function drawKite(ctx, x, y, t) {
  for (let i = 0; i < 5; i++) {
    px(ctx, x + 4 - i, y + i, 1 + i * 2, 1, i < 3 ? "#a8443a" : "#e8c860");
    px(ctx, x + 4 - i, y + 9 - i, 1 + i * 2, 1, i < 3 ? "#e8c860" : "#a8443a");
  }
  px(ctx, x + 4, y, 1, 10, "#5e4430");
  for (let i = 0; i < 3; i++) {
    const wave = Math.round(Math.sin(t * 6 + i) * 1);
    px(ctx, x + 4 + wave, y + 11 + i * 3, 1, 2, "#d8cfc4");
    px(ctx, x + 3 + wave, y + 12 + i * 3, 3, 1, i % 2 ? "#4a6070" : "#a8443a");
  }
}

function drawSquirrel(ctx, x, y) {
  px(ctx, x + 1, y + 2, 5, 5, "#a8643a");
  px(ctx, x, y, 3, 3, "#a8643a");
  px(ctx, x + 1, y + 1, 1, 1, "#241a18");
  px(ctx, x + 5, y - 2, 3, 6, "#c8844a");
  px(ctx, x + 6, y - 3, 2, 1, "#c8844a");
}

function drawMeadowFront(ctx) {}

// ---------- the supermarket bakery ----------

function drawShopRoom(ctx, wall, stripe) {
  px(ctx, 0, 0, 128, 46, wall);
  px(ctx, 0, 0, 128, 4, "#6e6458");
  for (let x = 0; x < 128; x += 16) px(ctx, x + 4, 1, 8, 2, "#e8e0c8");
  for (let x = 6; x < 128; x += 12) px(ctx, x, 6, 1, 40, stripe);
  for (let y = 46; y < 72; y += 6) {
    for (let x = 0; x < 128; x += 6) px(ctx, x, y, 6, 6, (x + y) % 12 === 4 ? "#6e6458" : "#5e564c");
  }
}

function marketOnlyFoods() {
  return Object.keys(RULES.foods).filter(f => RULES.foods[f].marketOnly);
}

function drawBakery(ctx) {
  drawShopRoom(ctx, "#8e7a68", "#86725f");
  const bob = Math.floor(performance.now() / 700) % 2;

  // sign with a loaf of bread
  px(ctx, 16, 4, 38, 7, "#5e4430");
  px(ctx, 17, 5, 36, 5, "#e8c860");
  drawIcon(ctx, "bread", 18, 5);
  drawIcon(ctx, "croissant", 47, 5);
  for (let x = 25; x < 45; x += 4) px(ctx, x, 7, 2, 1, "#5e4430");

  // the baker, a rabbit with its ears poking out of a tall hat
  const bx = 28;
  const by = 14 + bob;
  px(ctx, bx + 2, by - 9, 3, 10, "#b8a890");
  px(ctx, bx + 13, by - 9, 3, 10, "#b8a890");
  px(ctx, bx + 3, by - 8, 1, 7, "#c98a7e");
  px(ctx, bx + 14, by - 8, 1, 7, "#c98a7e");
  px(ctx, bx + 6, by - 6, 6, 6, "#ece4d8");
  px(ctx, bx + 5, by - 7, 8, 2, "#ece4d8");
  px(ctx, bx + 6, by, 6, 1, "#c8bca8");
  px(ctx, bx + 2, by + 1, 14, 10, "#b8a890");
  px(ctx, bx + 5, by + 4, 1, 2, "#241a18");
  px(ctx, bx + 12, by + 4, 1, 2, "#241a18");
  px(ctx, bx + 8, by + 7, 2, 1, "#c98a7e");
  px(ctx, bx + 3, by + 8, 3, 1, "#8a7a64");
  px(ctx, bx + 12, by + 8, 3, 1, "#8a7a64");
  px(ctx, bx, by + 11, 18, 4, "#ece4d8");

  // the counter with a glass case full of treats
  const c = BAKERY.baker;
  px(ctx, c.x, c.y + 18, c.w, 20, "#6e5438");
  px(ctx, c.x, c.y + 18, c.w, 2, "#8a6e4e");
  px(ctx, c.x + 4, c.y + 21, c.w - 8, 12, "#7e9aa0");
  px(ctx, c.x + 4, c.y + 21, c.w - 8, 1, "#a8c0c4");
  px(ctx, c.x + 4, c.y + 29, c.w - 8, 1, "#5e7a80");
  marketOnlyFoods().forEach((food, i) => drawIcon(ctx, food, c.x + 7 + i * 11, c.y + 23));
  px(ctx, c.x + 6, c.y + 34, 2, 4, "#3e2a1a");
  px(ctx, c.x + c.w - 8, c.y + 34, 2, 4, "#3e2a1a");

  // free sample table
  const s = BAKERY.sample;
  px(ctx, s.x, s.y + 6, s.w, 2, "#6e5438");
  px(ctx, s.x + 2, s.y + 8, 2, 8, "#3e2a1a");
  px(ctx, s.x + s.w - 4, s.y + 8, 2, 8, "#3e2a1a");
  px(ctx, s.x + 3, s.y + 4, 12, 2, "#c8c0b4");
  if (!actNow("sample")) {
    for (let i = 0; i < 4; i++) px(ctx, s.x + 4 + i * 3, s.y + 2, 2, 2, ["#c8945a", "#e8c860", "#c86a5a", "#a8643a"][i]);
  }
  px(ctx, s.x + 6, s.y - 4, 7, 5, "#ece4d8");
  px(ctx, s.x + 7, s.y - 3, 5, 1, "#a8443a");
  px(ctx, s.x + 7, s.y - 1, 3, 1, "#a8443a");

  // the big scale
  const sc = BAKERY.scale;
  const a = actNow("scale");
  const needle = a ? Math.sin(a.t * 7) * 0.7 * (1 - a.t / a.length) + 0.9 : 0;
  px(ctx, sc.x + 10, sc.y + 10, 4, 24, "#8a8478");
  px(ctx, sc.x + 5, sc.y, 14, 12, "#a8a094");
  px(ctx, sc.x + 6, sc.y + 1, 12, 10, "#ece4d8");
  const ang = -Math.PI / 2 + needle;
  for (let i = 0; i < 5; i++) {
    px(ctx, Math.round(sc.x + 12 + Math.cos(ang) * i), Math.round(sc.y + 8 + Math.sin(ang) * i), 1, 1, "#a8443a");
  }
  px(ctx, sc.x, sc.y + 32, 24, 3, "#a8b0b8");
  px(ctx, sc.x + 1, sc.y + 35, 22, 1, "#6e6458");

  // crates of normal food from the shelves
  const cr = BAKERY.crates;
  ["apple", "carrot", "berries"].forEach((food, i) => {
    const x = cr.x + i * 12;
    px(ctx, x, cr.y + 4, 11, 9, "#8a6e4e");
    px(ctx, x, cr.y + 8, 11, 1, "#6e5438");
    drawIcon(ctx, food, x + 3, cr.y);
  });
}

function drawBakeryFront(ctx) {
  const a = actNow("sample");
  if (a && a.t > 0.5) px(ctx, pal.x + 15, pal.y + 9, 2, 2, "#c8945a");
}

// ---------- the gift corner ----------

function drawGifts(ctx) {
  drawShopRoom(ctx, "#857c78", "#7d7470");

  // ribbon sign
  px(ctx, 8, 3, 36, 6, "#a8443a");
  px(ctx, 24, 2, 4, 8, "#e8c860");
  px(ctx, 21, 2, 3, 3, "#e8c860");
  px(ctx, 28, 2, 3, 3, "#e8c860");

  // clothes rack with everything the gift corner sells
  const r = GIFTS.rack;
  px(ctx, r.x + 2, r.y + 2, 2, 36, "#8a8478");
  px(ctx, r.x + 40, r.y + 2, 2, 36, "#8a8478");
  px(ctx, r.x, r.y + 37, 8, 2, "#6e6458");
  px(ctx, r.x + 36, r.y + 37, 8, 2, "#6e6458");
  for (const bar of [r.y + 2, r.y + 19]) px(ctx, r.x + 2, bar, 40, 1, "#a8b0b8");
  const spots = { sm_bakerhat: [8, 6], sm_beanie: [20, 6], sm_hearts: [32, 7], sm_bowtie: [8, 24], sm_apron: [20, 23] };
  for (const [id, [x, y]] of Object.entries(spots)) {
    const item = ITEMS[id];
    const w = item.rows[0].length;
    px(ctx, r.x + x + Math.floor(w / 2), r.y + y - 3, 1, 2, "#a8b0b8");
    drawGrid(ctx, item.rows, r.x + x, r.y + y, item.colors);
  }

  // photo booth
  const p = GIFTS.photo;
  px(ctx, p.x, p.y, p.w, p.h, "#4a6070");
  px(ctx, p.x + 2, p.y + 2, p.w - 4, 6, "#e8c860");
  for (let i = 0; i < 5; i++) px(ctx, p.x + 5 + i * 4, p.y + 4, 2, 2, "#4a6070");
  px(ctx, p.x + 3, p.y + 10, p.w - 6, p.h - 10, "#2e2a26");
  px(ctx, p.x + 3, p.y + 36, p.w - 6, 2, "#6e5438");

  // duck ride on a spring
  const d = GIFTS.duckride;
  const a = actNow("duckride");
  const rock = a ? Math.round(Math.sin(a.t * 6) * 2) : 0;
  px(ctx, d.x + 2, d.y + 22, 28, 8, "#6e5438");
  px(ctx, d.x + 2, d.y + 22, 28, 1, "#8a6e4e");
  px(ctx, d.x + 22, d.y + 24, 4, 2, "#241a18");
  px(ctx, d.x + 14, d.y + 16, 2, 6, "#a8b0b8");
  px(ctx, d.x + 2, d.y + 10 + rock, 24, 8, "#d8a84a");
  px(ctx, d.x, d.y + 8 + rock, 4, 4, "#d8a84a");
  px(ctx, d.x + 2, d.y + 16 + rock, 24, 2, "#b08a3a");
  px(ctx, d.x + 8, d.y + 12 + rock, 10, 3, "#b08a3a");
  px(ctx, d.x + 10, d.y + 13 + rock, 6, 1, "#c8984a");
  px(ctx, d.x + 22, d.y + rock, 8, 10, "#d8a84a");
  px(ctx, d.x + 26, d.y + 3 + rock, 1, 1, "#241a18");
  px(ctx, d.x + 30, d.y + 5 + rock, 3, 2, "#c8703a");
}

function drawGiftsFront(ctx) {
  const p = GIFTS.photo;
  // the curtain hangs in front, so your Pal hides behind it a bit
  px(ctx, p.x + 3, p.y + 10, 6, p.h - 10, "#a8443a");
  for (let y = p.y + 10; y < p.y + p.h; y += 2) px(ctx, p.x + 5, y, 1, 1, "#7e2a22");
  px(ctx, p.x + 3, p.y + 9, p.w - 6, 1, "#a8b0b8");
  if (flash > 0) {
    ctx.fillStyle = "rgba(255, 250, 235, " + Math.min(0.8, flash * 3) + ")";
    ctx.fillRect(0, 0, 128, 72);
  }
}

// ---------- every place ----------

const PLACE_DRAW = {
  park: [drawPark, drawParkFront],
  park_lake: [drawLake, drawLakeFront],
  park_meadow: [drawMeadow, drawMeadowFront],
  market: [drawMarket, drawMarketFront],
  market_bakery: [drawBakery, drawBakeryFront],
  market_gifts: [drawGifts, drawGiftsFront],
};

function drawPlace(ctx) {
  PLACE_DRAW[room][0](ctx);
}

// in front of your Pal
function drawPlaceFront(ctx) {
  PLACE_DRAW[room][1](ctx);
  if (room !== "park") {
    for (const s2 of sandBits) {
      px(ctx, Math.round(s2.x), Math.round(s2.y), s2.coin ? 2 : 1, s2.coin ? 2 : 1, s2.coin || s2.sparkle ? "#e8c860" : "#c8904a");
    }
  }
  if (PLACES[room].outdoor) drawWeather(ctx, { x: 0, y: 0, w: 128, h: 72 });
}

// ---------- the map ----------

function drawMapPicture(ctx) {
  px(ctx, 0, 0, 128, 96, "#5a6a38");
  px(ctx, 0, 76, 128, 20, "#4e5e32");
  for (let i = 0; i < 56; i++) px(ctx, (i * 37) % 128, (i * 23) % 96, 1, 1, "#6e7e44");
  // roads: the main street, a lane up to the supermarket and one to the library,
  // a lane down between the boutique and the vet, and the lower street to the spa and arcade
  const road = "#8a7a5a";
  px(ctx, 0, 44, 128, 6, road);
  px(ctx, 60, 19, 6, 25, road);
  px(ctx, 99, 19, 5, 25, road);
  px(ctx, 56, 50, 4, 22, road);
  px(ctx, 0, 72, 128, 4, road);
  for (let x = 2; x < 128; x += 8) px(ctx, x, 46, 4, 1, "#c8b890");
  // edges so the roads look laid down, not painted
  px(ctx, 0, 43, 128, 1, "#6e7e44");
  px(ctx, 0, 76, 128, 1, "#3e4e28");
  // trees in the corners
  for (const [tx, ty] of [[108, 24], [118, 30], [110, 35], [120, 20], [2, 2], [36, 4]]) {
    px(ctx, tx + 2, ty + 4, 2, 4, "#4a3220");
    px(ctx, tx, ty, 6, 5, "#3e5a2a");
  }
  // a little town square kept free between the spa and the arcade, for seasonal stalls
  px(ctx, 50, 79, 28, 14, "#7a6e58");
  for (let x = 52; x < 78; x += 6) px(ctx, x, 81, 2, 2, "#8a7e66");
  for (const lx of [51, 76]) {
    px(ctx, lx, 80, 1, 12, "#3e2a1a");
    px(ctx, lx - 1, 79, 3, 2, "#e8c860");
  }
  // home
  px(ctx, 6, 26, 22, 16, "#8a6e4e");
  for (let i = 0; i < 12; i++) px(ctx, 4 + i, 26 - i, 26 - i * 2, 1, "#6e3a30");
  px(ctx, 14, 34, 6, 8, "#4a3220");
  px(ctx, 8, 29, 4, 4, "#e8c860");
  px(ctx, 22, 29, 4, 4, "#e8c860");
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
  drawTownMap(ctx);
  drawPremiumMap(ctx);
  // where you are now
  const spot = MAP_SPOTS[PLACES[room] ? PLACES[room].group : "home"];
  const here = [Math.round(spot.x + spot.w / 2), spot.y + 4];
  if (Math.floor(performance.now() / 400) % 2) {
    px(ctx, here[0] - 2, here[1] - 6, 5, 5, "#e8c860");
    px(ctx, here[0], here[1] - 1, 1, 2, "#e8c860");
  }
}

const MAP_SPOTS = {
  home:     { x: 2,  y: 12, w: 30, h: 32 },
  market:   { x: 44, y: 2,  w: 38, h: 20 },
  park:     { x: 86, y: 48, w: 40, h: 24 },
  cafe:     { x: 34, y: 24, w: 24, h: 20 },
  library:  { x: 88, y: 2,  w: 28, h: 20 },
  pond:     { x: 68, y: 24, w: 28, h: 20 },
  salon:    { x: 4,  y: 52, w: 24, h: 20 },
  boutique: { x: 32, y: 52, w: 24, h: 20 },
  vet:      { x: 60, y: 52, w: 24, h: 20 },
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
