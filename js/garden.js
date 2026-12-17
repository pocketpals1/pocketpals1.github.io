// Growing things in the garden: buy seeds, plant them in the patch, water them with your
// watering can, and harvest. Plants only grow while the soil is wet.
// Weather is the same for everyone each day: rain waters everything, snow stops growing,
// and on sunny days the water dries twice as fast.
// The same numbers are in sql/009_garden.sql, change both!

const SEEDS = {
  daisy:     { name: "Daisy",      price: 6,  hours: 1, sparkles: 10, colors: { s: "#6e8a4a", f: "#ece4d8", c: "#e8c860" } },
  tulip:     { name: "Tulip",      price: 10, hours: 2, sparkles: 18, colors: { s: "#6e8a4a", f: "#c0504a", c: "#8a2a22" } },
  sunflower: { name: "Sunflower",  price: 18, hours: 4, sparkles: 34, colors: { s: "#5e7a3a", f: "#e8c860", c: "#6e4a24" } },
  moonflower:{ name: "Moonflower", price: 30, hours: 8, sparkles: 60, minLevel: 6, colors: { s: "#4e6a4a", f: "#c8d0e8", c: "#8a9ac0" } },
  carrot:    { name: "Carrots",    price: 5,  hours: 2, food: "carrot", amount: 3, colors: { s: "#6e8a4a", f: "#c0703a", c: "#6e8a4a" } },
  berries:   { name: "Berry bush", price: 5,  hours: 3, food: "berries", amount: 3, colors: { s: "#4e6a3a", f: "#6a4a8a", c: "#a8443a" } },
};

// how many hours one watering keeps the soil wet
const CANS = {
  can_basic:   { name: "Tin can",         price: 0,   hours: 4,  colors: { c: "#8a9098", d: "#5e646a" } },
  can_copper:  { name: "Copper can",      price: 60,  hours: 6,  colors: { c: "#b8704a", d: "#7e4a30" } },
  can_painted: { name: "Flower can",      price: 120, hours: 8,  minLevel: 4, colors: { c: "#6e8aa0", d: "#c98a7e" } },
  can_golden:  { name: "Golden can",      price: 400, hours: 12, minLevel: 10, colors: { c: "#e8c860", d: "#b08a3a" } },
};

for (const id of Object.keys(CANS)) ITEMS[id] = { ...CANS[id], slot: "can" };

const PLOT_COUNT = 4;
const PLOTS = [0, 1, 2, 3].map(i => ({ x: 4 + i * 20, y: 64, w: 16, h: 8 }));
// the watering can sits next to the patches, tap it for seeds and cans
const CAN_SPOT = { x: 86, y: 64, w: 9, h: 8 };

// XP for picking what you grew, longer plants give more
function harvestXp(seedId) {
  return 5 + 2 * SEEDS[seedId].hours;
}

// the best can you have
function bestCan(save) {
  let best = "can_basic";
  for (const id of Object.keys(CANS)) {
    if (owns(save, id) && CANS[id].hours > CANS[best].hours) best = id;
  }
  return best;
}

function emptyGarden() {
  return [null, null, null, null];
}

const WEATHER = {
  sunny:  { name: "Sunny",  note: "The sun dries the soil twice as fast. Water often!" },
  cloudy: { name: "Cloudy", note: "A calm day for growing." },
  windy:  { name: "Windy",  note: "Leaves are flying around. Plants grow like normal." },
  rain:   { name: "Rainy",  note: "The rain waters every plant for you all day." },
  snow:   { name: "Snowy",  note: "Too cold! Plants don't grow while it snows." },
};

// the weather of a day, from its number of days since 1 Jan 1970 (UTC). Same as private.weather_on
function weatherOnDay(day) {
  const roll = Math.floor(((day * 1103515245 + 12345) % 2147483648) / 65536) % 100;
  const month = new Date(day * 86400000).getUTCMonth() + 1;
  const winter = month === 12 || month <= 2;
  if (winter) {
    if (roll < 20) return "snow";
    if (roll < 40) return "rain";
    if (roll < 65) return "cloudy";
    if (roll < 75) return "windy";
    return "sunny";
  }
  if (roll < 25) return "rain";
  if (roll < 50) return "cloudy";
  if (roll < 60) return "windy";
  return "sunny";
}

// ?weather=rain in the address bar pretends it's raining, for testing like ?hour
function weatherNow() {
  const fake = new URLSearchParams(location.search).get("weather");
  if (fake) return fake;
  return weatherOnDay(Math.floor(Date.now() / 86400000));
}

// seconds of growing between from and to (ms), with the soil wet until wetUntil (ms)
function growSeconds(from, to, wetUntil) {
  let total = 0;
  let t = from;
  while (t < to) {
    const day = Math.floor(t / 86400000);
    const end = Math.min(to, (day + 1) * 86400000);
    const w = weatherOnDay(day);
    if (w === "rain") total += end - t;
    else if (w !== "snow") total += Math.max(0, Math.min(end, wetUntil) - t);
    t = end;
  }
  return total / 1000;
}

// a plot right now: how far it has grown (0 to 1) and if the soil is wet
function plotNow(plot, now = Date.now()) {
  if (!plot || !plot.seed) return null;
  const seed = SEEDS[plot.seed];
  const grown = plot.growth + growSeconds(plot.updatedAt, now, plot.wetUntil);
  const wet = plot.wetUntil > now || weatherNow() === "rain";
  return { seed, grown: Math.min(1, grown / (seed.hours * 3600)), wet };
}

// how long one watering lasts today
function waterHours(canId) {
  return CANS[canId].hours * (weatherNow() === "sunny" ? 0.5 : 1);
}

function drawPlot(ctx, i, plot) {
  const p = PLOTS[i];
  const now = plotNow(plot);
  const wet = now ? now.wet : false;
  px(ctx, p.x, p.y + 4, p.w, 4, wet ? "#3e2a1a" : "#5e4430");
  px(ctx, p.x + 1, p.y + 4, p.w - 2, 1, wet ? "#4e3826" : "#7a5a3e");
  if (!now) return;
  const c = now.seed.colors;
  const mid = p.x + Math.floor(p.w / 2);
  if (now.grown < 0.34) {
    px(ctx, mid - 1, p.y + 3, 3, 1, "#7a5a3e");
    px(ctx, mid, p.y + 2, 1, 1, c.s);
  } else if (now.grown < 0.67) {
    px(ctx, mid, p.y, 1, 4, c.s);
    px(ctx, mid - 1, p.y + 1, 1, 1, c.s);
    px(ctx, mid + 1, p.y + 2, 1, 1, c.s);
  } else if (now.grown < 1) {
    px(ctx, mid, p.y - 2, 1, 6, c.s);
    px(ctx, mid - 1, p.y - 3, 3, 2, c.c);
  } else {
    // ready: a bloom that bobs a little
    const bob = Math.floor(performance.now() / 500) % 2;
    px(ctx, mid, p.y - 3, 1, 7, c.s);
    px(ctx, mid - 2, p.y - 6 - bob, 5, 3, c.f);
    px(ctx, mid - 1, p.y - 7 - bob, 3, 5, c.f);
    px(ctx, mid, p.y - 5 - bob, 1, 1, c.c);
  }
  // a little drop when it needs water
  if (!wet && now.grown < 1) drawIcon(ctx, "drop", p.x + p.w - 4, p.y - 4);
}

function drawCan(ctx, id, x, y) {
  const c = CANS[id].colors;
  px(ctx, x + 2, y + 2, 5, 5, c.c);
  px(ctx, x + 3, y + 1, 3, 1, c.d);
  px(ctx, x + 3, y, 3, 1, c.c);
  px(ctx, x + 7, y + 3, 1, 1, c.c);
  px(ctx, x + 8, y + 2, 1, 1, c.c);
  px(ctx, x, y + 3, 2, 1, c.c);
  px(ctx, x, y + 2, 1, 1, c.d);
  px(ctx, x + 3, y + 4, 3, 1, c.d);
}

function drawSeedBag(ctx, id, x, y) {
  const c = SEEDS[id].colors;
  px(ctx, x, y + 2, 8, 9, "#c8b090");
  px(ctx, x + 1, y, 6, 2, "#a8906e");
  px(ctx, x + 3, y + 4, 2, 2, c.f);
  px(ctx, x + 2, y + 5, 1, 1, c.f);
  px(ctx, x + 5, y + 5, 1, 1, c.f);
  px(ctx, x + 3, y + 6, 2, 1, c.c);
  px(ctx, x + 4, y + 7, 1, 3, c.s);
}

// snow on the ground on snowy days
function drawWeatherGround(ctx) {
  if (weatherNow() !== "snow") return;
  px(ctx, 0, 46, 128, 2, "#e4e0dc");
  for (let x = 4; x < 128; x += 13) px(ctx, x, 50 + (x % 4) * 4, 5, 1, "#e4e0dc");
  px(ctx, 94, 6, 26, 1, "#e4e0dc");
  px(ctx, 98, 2, 18, 1, "#e4e0dc");
}

// rain, snow or leaves over the garden
function drawWeather(ctx, area) {
  const w = weatherNow();
  const t = performance.now() / 1000;
  if (w === "rain") {
    for (let i = 0; i < 30; i++) {
      const x = (i * 41 + Math.floor(t * 60)) % area.w;
      const y = (i * 23 + Math.floor(t * 90)) % area.h;
      px(ctx, area.x + x, area.y + y, 1, 2, "#a8bccc");
    }
  } else if (w === "snow") {
    for (let i = 0; i < 26; i++) {
      const x = (i * 37 + Math.floor(Math.sin(t + i) * 3)) % area.w;
      const y = (i * 19 + Math.floor(t * 12)) % area.h;
      px(ctx, area.x + Math.abs(x), area.y + y, 1, 1, "#f4f0ec");
    }
  } else if (w === "windy") {
    for (let i = 0; i < 5; i++) {
      const x = (i * 29 + Math.floor(t * 50)) % area.w;
      const y = (i * 13 + Math.floor(Math.sin(t * 2 + i) * 4) + 10) % area.h;
      px(ctx, area.x + x, area.y + y, 2, 1, "#8a7a3a");
    }
  }
}
