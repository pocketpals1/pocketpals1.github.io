// Seasonal shops. Every season opens each year between two dates (UTC, month-day) and sells
// one thing per kind: hat, glasses, neck, top, furniture, wallpaper, floor and a treat.
// What you buy stays yours after the season closes, only the shop goes away.
// The database checks the dates too, same rows in sql/024_seasons.sql
//
// A new season: add it to SEASONS, give its things season: "<id>" below, draw a banner,
// and add the same rows to a new sql file (seasons, items, foods).

const SEASONS = {
  christmas: {
    name: "Christmas shop", starts: "12-01", ends: "01-06", until: "6 January",
    intro: "Cozy Christmas things, only until 6 January. Whatever you buy stays yours all year.",
    banner: drawChristmasBanner,
  },
};

// Events have no shop, something just happens in the world on those days.
// They follow the player's own clock, so New Year's Eve is their New Year's Eve.
// ?event=newyear in the address turns one on any day to try it
const EVENTS = {
  newyear: { name: "New Year", starts: "12-31", ends: "01-01" },
};

function eventOn(id, date = new Date()) {
  const e = EVENTS[id];
  if (!e) return false;
  if (new URLSearchParams(location.search).get("event") === id) return true;
  const today = String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  return e.starts <= e.ends ? today >= e.starts && today <= e.ends : today >= e.starts || today <= e.ends;
}

// ?season=christmas in the address opens that shop on any day to try it (the database still checks)
function seasonOpen(id, date = new Date()) {
  const s = SEASONS[id];
  if (!s) return false;
  if (new URLSearchParams(location.search).get("season") === id) return true;
  const today = String(date.getUTCMonth() + 1).padStart(2, "0") + "-" + String(date.getUTCDate()).padStart(2, "0");
  return s.starts <= s.ends ? today >= s.starts && today <= s.ends : today >= s.starts || today <= s.ends;
}

// when the shop closes: midnight UTC after the last day
function seasonEndsAt(id, now = Date.now()) {
  const [m, d] = SEASONS[id].ends.split("-").map(Number);
  const year = new Date(now).getUTCFullYear();
  let end = Date.UTC(year, m - 1, d + 1);
  if (end <= now) end = Date.UTC(year + 1, m - 1, d + 1);
  return end;
}

// "12 days 5 hours", and the last two days tick down by the second
function seasonTimeLeft(id, short = false) {
  const left = Math.max(0, seasonEndsAt(id) - Date.now());
  const days = Math.floor(left / 86400000);
  const hours = Math.floor(left / 3600000) % 24;
  if (days >= 2) return short ? days + " days" : days + " days " + hours + " hours";
  const pad = n => String(n).padStart(2, "0");
  return pad(Math.floor(left / 3600000)) + ":" + pad(Math.floor(left / 60000) % 60) + ":" + pad(Math.floor(left / 1000) % 60);
}

function seasonGoneText(id) {
  return "Gone in " + seasonTimeLeft(id) + "! Then it's back next year.";
}

function currentSeason() {
  return Object.keys(SEASONS).find(id => seasonOpen(id)) || null;
}

// food you can buy any day in the fridge (not bakery treats, not seasonal ones)
function everydayFood(food) {
  const f = RULES.foods[food];
  return !f.marketOnly && !f.season;
}

// ---------- Christmas things ----------

RULES.foods.gingerbread = { price: 6, hunger: 30, fun: 15, season: "christmas", label: "Gingerbread pal" };

ICONS.gingerbread = { colors: { g: "#a8643a", w: "#ece4d8", r: "#a8443a" }, rows: [
  "..g..",
  "gwgwg",
  ".grg.",
  ".g.g.",
  "g...g",
]};

Object.assign(ITEMS, {
  antlers: {
    name: "Reindeer antlers", season: "christmas",
    slot: "hat", price: 110,
    x: 3, y: -4,
    colors: { b: "#8a6040", h: "#a8443a", r: "#c0504a" },
    rows: [
      "b.b........b.b",
      ".bb........bb.",
      "..b........b..",
      "..hhhhhhhhhh..",
    ],
  },
  starspecs: {
    name: "Star specs", season: "christmas",
    slot: "eyes", price: 100,
    x: 4, y: 3,
    colors: { y: "#e8c860", g: "#8a6e3a" },
    rows: [
      "..y......y..",
      "yyyyyggyyyyy",
      ".y.y....y.y.",
      ".y.y....y.y.",
    ],
  },
  jinglescarf: {
    name: "Jingle scarf", season: "christmas",
    slot: "neck", price: 90,
    x: 3, y: 10,
    colors: { r: "#9a3a30", w: "#ece4d8", y: "#e8c860", Y: "#b8963a" },
    rows: [
      "rrwwrrwwrrwwrr",
      "wrrwwrrwwrrwwr",
      "......yy......",
      ".....yYYy.....",
    ],
  },
  snowjumper: {
    name: "Snowflake jumper", season: "christmas",
    slot: "top", price: 150,
    x: 0, y: 9, onBody: "bl",
    colors: { r: "#9a3a30", g: "#4e6a44", w: "#ece4d8" },
    rows: [
      "rrrrrrrrrrrrrrrrrrrr",
      "gggwggggggwggggggwgg",
      "ggwwwggggwwwggggwwwg",
      "gggwggggggwggggggwgg",
      "rrrrrrrrrrrrrrrrrrrr",
    ],
  },
});

FURNITURE.firtree = {
  name: "Little fir tree", price: 160, season: "christmas",
  colors: { y: "#e8c860", g: "#3e5a3a", G: "#2e4a2e", r: "#c0504a", b: "#7a9ab0", o: "#4a3220", p: "#9a3a30", P: "#7a3622" },
  rows: [
    "......y......",
    ".....yyy.....",
    "......y......",
    "......g......",
    ".....ggG.....",
    "....gggrG....",
    "...ggggggG...",
    "....ggyggG...",
    "...gggggbgG..",
    "..grggggggGG.",
    "...gggbgggG..",
    "..gggggggrgG.",
    ".gygggggggggG",
    "gggggbgggyggG",
    ".....ooo.....",
    "....ppppp....",
    "....PPPPP....",
    ".....PPP.....",
  ],
};
ITEMS.firtree = { ...FURNITURE.firtree, slot: "furniture" };

WALLS.candystripe = {
  name: "Candy cane", season: "christmas", a: "#b8a48a", b: "#8a3a30",
  paint(ctx, w) {
    for (let x = 0; x < 128; x += 10) {
      px(ctx, x, 0, 2, FLOOR_Y, w.b);
      px(ctx, x + 2, 0, 1, FLOOR_Y, "#4e6a44");
    }
    // a garland along the top with little lights
    px(ctx, 0, 2, 128, 2, "#3e5a3a");
    for (let x = 4; x < 128; x += 9) px(ctx, x, 4, 1, 1, ["#e8c860", "#c0504a", "#7a9ab0"][(x / 9 | 0) % 3]);
  },
};
FLOORS.snowfloor = {
  name: "Snowy carpet", season: "christmas", a: "#b8bec0", b: "#e4e8e8",
  paint(ctx, f) {
    for (let y = FLOOR_Y + 3; y < 72; y += 6)
      for (let x = (y % 12) + 2; x < 128; x += 12) {
        px(ctx, x, y, 1, 3, f.b);
        px(ctx, x - 1, y + 1, 3, 1, f.b);
      }
  },
};
ITEMS.candystripe = { name: "Candy cane wallpaper", slot: "wall", price: 90, season: "christmas" };
ITEMS.snowfloor = { name: "Snowy carpet", slot: "floor", price: 80, season: "christmas" };

// little snowy village over the shop
function drawChristmasBanner(ctx) {
  px(ctx, 0, 0, 128, 24, "#2e2a3a");
  for (const [x, y] of [[6, 3], [20, 8], [33, 2], [47, 6], [61, 3], [75, 9], [88, 4], [101, 7], [115, 2], [122, 10]])
    px(ctx, x, y, 1, 1, "#ece4d8");
  px(ctx, 0, 19, 128, 5, "#e4e8e8");
  // houses with warm windows
  for (const [x, w] of [[8, 16], [44, 20], [92, 18]]) {
    px(ctx, x, 11, w, 8, "#5a3a2a");
    px(ctx, x - 1, 9, w + 2, 2, "#ece4d8");
    px(ctx, x + 3, 13, 3, 3, "#e8c860");
    px(ctx, x + w - 6, 13, 3, 3, "#e8c860");
  }
  drawGrid(ctx, FURNITURE.firtree.rows, 70, 1, FURNITURE.firtree.colors);
  drawIcon(ctx, "gingerbread", 30, 14);
  drawIcon(ctx, "gingerbread", 116, 14);
}

// ---------- the seasonal shop window ----------

function seasonThingCard(id) {
  const item = ITEMS[id];
  const has = state.items.includes(id);
  const draw = c => {
    if (item.slot === "furniture") {
      drawGrid(c, item.rows, 20 - Math.floor(item.rows[0].length / 2), 25 - item.rows.length, item.colors);
    } else {
      // a little piece of wall or floor
      c.save();
      c.scale(40 / 128, 26 / 72);
      if (item.slot === "wall") {
        paintWall(c, id);
        px(c, 0, FLOOR_Y, 128, 22, "#5a3a24");
      } else {
        px(c, 0, 0, 128, FLOOR_Y, "#6e5a48");
        paintFloor(c, id);
      }
      c.restore();
    }
  };
  return card(draw, item.name, has ? "Owned" : "Buy " + item.price + " Sparkles", has ? null : () => backend.buyItem(id),
    false, false, 40, 26);
}

function fillSeasonShop() {
  const id = currentSeason();
  const box = $("season-list");
  box.innerHTML = "";
  if (!id) {
    $("season-title").textContent = "Seasonal shop";
    box.textContent = "The seasonal shop is closed right now. Come back for the next season!";
    return;
  }
  const season = SEASONS[id];
  $("season-title").textContent = season.name;
  const banner = $("season-banner");
  season.banner(banner.getContext("2d"));
  const clock = document.createElement("p");
  clock.className = "season-countdown";
  clock.textContent = seasonGoneText(id);
  const intro = document.createElement("p");
  intro.textContent = season.intro;
  box.append(clock, intro);

  const section = (title, cards) => {
    const heading = document.createElement("h3");
    heading.textContent = title;
    const row = document.createElement("div");
    row.className = "skin-grid";
    row.append(...cards);
    box.append(heading, row);
  };
  const ids = itemOrder(Object.keys(ITEMS).filter(i => ITEMS[i].season === id));
  section("Clothes, they fit every animal",
    ids.filter(i => SLOTS[ITEMS[i].slot]).map(i => itemCard(i, state.pet.skin, fillSeasonShop)));
  section("Furniture, put it on a spot in the Shop",
    ids.filter(i => ITEMS[i].slot === "furniture").map(i => seasonThingCard(i)));
  section("Wallpaper and floor, pick them in the Shop of any room",
    ids.filter(i => ITEMS[i].slot === "wall" || ITEMS[i].slot === "floor").map(i => seasonThingCard(i)));

  const treats = shopOrder(Object.keys(RULES.foods).filter(f => RULES.foods[f].season === id), f => RULES.foods[f].price).map(food => {
    const rule = RULES.foods[food];
    const have = state.pet.pantry[food] || 0;
    const el = card(c => drawIcon(c, food, 10, 10), rule.label + ". Fills " + rule.hunger + ", fun +" + rule.fun + ". You have " + have,
      "Buy 1 for " + rule.price, () => backend.buyFood(food, 1));
    const five = document.createElement("button");
    five.className = "light";
    five.textContent = "Buy 5 for " + rule.price * 5;
    five.onclick = async () => {
      const result = await act(() => backend.buyFood(food, 5));
      if (result) {
        state = result;
        refreshPanel();
        fillSeasonShop();
      }
    };
    el.append(five);
    return el;
  });
  section("Treats, they go on the treat shelf in your kitchen", treats);
}

// the shop buttons only show while a season is open, with the time that's left
function tickSeason() {
  const id = currentSeason();
  for (const button of document.querySelectorAll(".season-button")) {
    button.classList.toggle("hidden", !id);
    if (id) button.textContent = SEASONS[id].name + ", " + seasonTimeLeft(id, true) + " left";
  }
  for (const clock of document.querySelectorAll(".season-countdown")) {
    clock.textContent = id ? seasonGoneText(id) : "";
  }
}
tickSeason();
setInterval(tickSeason, 1000);
