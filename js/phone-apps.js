// More phone apps: Paw Express (order food and clothes to your door), Weather, Calendar,
// and Trails (the town map with directions and your Pal's step counter).
// Orders and steps live in this browser. You pay when the parcel arrives and you answer
// the door, with the same buy_food and buy_item the fridge and Wardrobe use, so the
// database still checks every price.

// ---------- Paw Express ----------

const EXPRESS_STEPS = [
  { at: 0,      name: "Ordered" },
  { at: 15000,  name: "Packed" },
  { at: 40000,  name: "On the way" },
  { at: 120000, name: "At your door" },
];
const EXPRESS_MAX = 3;

function phoneKey(what) {
  return "pocket-pals-" + what + "-" + (typeof albumOwner === "function" ? albumOwner() : "local");
}

function loadLocal(what, empty) {
  try {
    return JSON.parse(localStorage.getItem(phoneKey(what)) || "null") || empty;
  } catch (e) {
    return empty;
  }
}

function saveLocal(what, value) {
  try { localStorage.setItem(phoneKey(what), JSON.stringify(value)); } catch (e) {}
}

function expressOrders() {
  if (!phone.orders || phone.ordersKey !== phoneKey("orders")) {
    phone.orders = loadLocal("orders", []);
    phone.ordersKey = phoneKey("orders");
  }
  return phone.orders;
}

function orderStep(o) {
  const t = Date.now() - o.at;
  let i = 0;
  while (i + 1 < EXPRESS_STEPS.length && t >= EXPRESS_STEPS[i + 1].at) i++;
  return i;
}

function orderAtDoor(o) {
  return orderStep(o) === EXPRESS_STEPS.length - 1;
}

function expressWaiting() {
  return expressOrders().filter(orderAtDoor).length;
}

function orderName(o) {
  if (o.kind === "food") {
    const rule = RULES.foods[o.thing];
    const name = rule && rule.label ? rule.label : o.thing[0].toUpperCase() + o.thing.slice(1);
    return (o.count > 1 ? o.count + " x " : "") + name;
  }
  return ITEMS[o.thing] ? ITEMS[o.thing].name : o.thing;
}

function orderPrice(o) {
  return o.kind === "food" ? RULES.foods[o.thing].price * o.count : ITEMS[o.thing].price;
}

function expressFoods() {
  return Object.keys(RULES.foods).filter(f => {
    const r = RULES.foods[f];
    return !r.marketOnly && (!r.season || seasonOpen(r.season)) && ICONS[f];
  });
}

function expressClothes() {
  const lvl = levelFromXp(state.pet.xp);
  return Object.keys(ITEMS).filter(id => {
    const it = ITEMS[id];
    return SLOTS[it.slot] && it.price > 0 && !it.animal && !it.boutique && !it.season && !it.marketOnly &&
      !it.levelReward && !it.treasure && !state.items.includes(id) && (!it.minLevel || lvl >= it.minLevel);
  }).sort((a, b) => ITEMS[a].price - ITEMS[b].price);
}

function placeOrder(kind, thing, count = 1) {
  const orders = expressOrders();
  if (orders.length >= EXPRESS_MAX) return toast("The van is full! Wait for your other parcels first.");
  if (kind === "item" && orders.some(o => o.thing === thing)) return toast("That one is already on its way!");
  const o = { id: Date.now(), kind, thing, count, at: Date.now(), from: kind === "food" ? "market" : "boutique" };
  if (orderPrice(o) > state.pet.sparkles) return toast("You don't have enough Sparkles for that yet.");
  orders.push(o);
  saveLocal("orders", orders);
  music.sfx("chime");
  toast("Ordered! You pay " + orderPrice(o) + " Sparkles when it arrives.");
  phone.expressTab = "track";
  showApp("parcels");
}

// answering the door: pay, get it, done
async function answerDoor(o) {
  const orders = expressOrders();
  try {
    const result = o.kind === "food" ? await backend.buyFood(o.thing, o.count) : await backend.buyItem(o.thing);
    state = result;
    refreshPanel();
    music.sfx("chime");
    toast("Ding dong! " + orderName(o) + (o.kind === "food" ? " went into the fridge." : " is in your Wardrobe."));
  } catch (e) {
    toast(e.message + " The courier takes it back.");
  }
  phone.orders = orders.filter(x => x.id !== o.id);
  saveLocal("orders", phone.orders);
  phoneDot();
  if (phoneIsOpen() && phone.app === "parcels") showApp("parcels");
}

// the van on the town map, from the shop to your house
function drawVanMap(c, o) {
  const g = c.getContext("2d");
  drawMapPicture(g);
  const from = MAP_SPOTS[o.from] || MAP_SPOTS.market;
  const home = MAP_SPOTS.home;
  const a = [from.x + from.w / 2, from.y + from.h / 2];
  const b = [home.x + home.w / 2, home.y + home.h / 2];
  const road = 47;
  // up or down to the main street, along it, then to the door
  const path = [a, [a[0], road], [b[0], road], b];
  const lens = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const l = Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]);
    lens.push(l);
    total += l;
  }
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = path[i - 1];
    const [x1, y1] = path[i];
    for (let t = 0; t <= 1; t += 1 / Math.max(1, lens[i - 1])) {
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      if ((x + y) % 3 === 0) px(g, x, y, 1, 1, "#e8c860");
    }
  }
  const step = orderStep(o);
  const t = Date.now() - o.at;
  const going = EXPRESS_STEPS[2].at;
  const k = step < 2 ? 0 : Math.min(1, (t - going) / (EXPRESS_STEPS[3].at - going));
  let d = k * total;
  let p = a;
  for (let i = 1; i < path.length; i++) {
    if (d <= lens[i - 1]) {
      const f = lens[i - 1] ? d / lens[i - 1] : 0;
      p = [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f];
      break;
    }
    d -= lens[i - 1];
    p = path[i];
  }
  const vx = Math.round(p[0]) - 4;
  const vy = Math.round(p[1]) - 4;
  const bump = step === 2 && Math.floor(performance.now() / 200) % 2 ? 1 : 0;
  px(g, vx, vy - bump, 8, 4, "#a8443a");
  px(g, vx + 5, vy - 1 - bump, 3, 2, "#a8443a");
  px(g, vx + 6, vy - bump, 2, 1, "#a8d0f0");
  px(g, vx + 1, vy + 1 - bump, 3, 1, "#f4ead8");
  px(g, vx + 1, vy + 4, 2, 1, "#241a18");
  px(g, vx + 5, vy + 4, 2, 1, "#241a18");
}

function drawExpress(screen) {
  appHeader(screen, "Paw Express");
  const body = pel("div", "phone-body");
  screen.append(body);
  const tab = phone.expressTab || (expressOrders().length ? "track" : "food");
  const tabs = pel("div", "phone-groups");
  const waiting = expressOrders().length + phoneParcels().filter(p => p.status !== "opened").length;
  for (const [id, name] of [["food", "Food"], ["clothes", "Clothes"], ["gift", "Send a present"], ["track", "My parcels" + (waiting ? " (" + waiting + ")" : "")]]) {
    tabs.append(phoneButton(name, () => { phone.expressTab = id; showApp("parcels"); }, "light small-btn" + (tab === id ? " picked" : "")));
  }
  body.append(tabs);

  if (tab === "gift") return drawGiftTab(body);
  if (tab === "food" || tab === "clothes") {
    body.append(pel("p", "phone-note", "Order now, pay when it comes. Delivery is free and takes about 2 minutes. You have " + state.pet.sparkles + " Sparkles."));
    const grid = pel("div", "phone-shop");
    const things = tab === "food" ? expressFoods() : expressClothes();
    if (!things.length) grid.append(pel("p", "phone-note", "You have all the clothes we deliver! Try the boutique in town."));
    for (const id of things) {
      const card = pel("div", "phone-shop-item");
      const c = document.createElement("canvas");
      c.width = 24;
      c.height = 24;
      if (tab === "food") drawIcon(c.getContext("2d"), id, 9, 9);
      else drawPal(c.getContext("2d"), state.pet.skin, 2, 7, "happy", false, { [ITEMS[id].slot]: id });
      const o = { kind: tab === "food" ? "food" : "item", thing: id, count: 1 };
      card.append(c, pel("b", null, orderName(o)), pel("small", null, orderPrice(o) + " Sparkles"));
      card.append(phoneButton("Order", () => placeOrder(o.kind, id, 1), "big small-btn"));
      if (tab === "food") card.append(phoneButton("Order 5", () => placeOrder("food", id, 5), "light small-btn"));
      grid.append(card);
    }
    body.append(grid);
    return;
  }

  const orders = expressOrders();
  const parcels = phoneParcels();
  if (!orders.length && !parcels.length) {
    body.append(pel("p", "phone-note", "Nothing on the way. Order some food or clothes!"));
    return;
  }
  for (const o of orders) {
    const card = pel("div", "phone-track");
    card.append(pel("b", null, orderName(o)), pel("small", null, "From the " + (o.from === "market" ? "supermarket" : "clothes depot") + ", pay " + orderPrice(o) + " Sparkles at the door"));
    const map = document.createElement("canvas");
    map.width = 128;
    map.height = 96;
    map.className = "phone-van-map";
    card.append(map);
    const steps = pel("div", "phone-steps");
    const now = orderStep(o);
    EXPRESS_STEPS.forEach((s, i) => steps.append(pel("span", i < now ? "done" : i === now ? "now" : "", s.name)));
    card.append(steps);
    const left = Math.max(0, Math.ceil((o.at + EXPRESS_STEPS[3].at - Date.now()) / 1000));
    const eta = pel("small", "phone-status", orderAtDoor(o) ? "Ding dong! It's at your door." : "Arrives in about " + (left > 60 ? Math.ceil(left / 60) + " min" : left + " s"));
    card.append(eta);
    if (orderAtDoor(o)) card.append(phoneButton("Answer the door", () => answerDoor(o), "big"));
    body.append(card);
    const tick = () => {
      if (!document.body.contains(map)) return;
      drawVanMap(map, o);
      if (orderStep(o) !== now) return showApp("parcels");
      const l = Math.max(0, Math.ceil((o.at + EXPRESS_STEPS[3].at - Date.now()) / 1000));
      if (!orderAtDoor(o)) eta.textContent = "Arrives in about " + (l > 60 ? Math.ceil(l / 60) + " min" : l + " s");
      requestAnimationFrame(tick);
    };
    tick();
  }
  if (parcels.length) {
    body.append(pel("h4", null, "Surprise parcels"));
    drawParcelRows(body, parcels);
  }
}

// send something from your fridge to someone in town
function drawGiftTab(body) {
  const contacts = folkContacts();
  const to = contacts.includes(phone.giftTo) ? phone.giftTo : contacts[0];
  body.append(pel("p", "phone-note", "Pick who it's for, then a food from your fridge. Free delivery, they'll text you when it arrives. Everyone has a favourite!"));
  const who = pel("div", "phone-gift-who");
  for (const id of contacts) {
    const b = pel("button", "light phone-gift-face" + (id === to ? " picked" : ""));
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    c.getContext("2d").drawImage(folkAvatar(id), 0, 0);
    b.append(c, pel("small", null, FOLK[id].name));
    b.onclick = () => { phone.giftTo = id; showApp("parcels"); };
    who.append(b);
  }
  body.append(who);
  const pantry = state.pet.pantry || {};
  const foods = Object.keys(pantry).filter(f => pantry[f] > 0 && ICONS[f]);
  if (!foods.length) {
    body.append(pel("p", "phone-note", "Your fridge is empty! Order some food first."));
    return;
  }
  const grid = pel("div", "phone-shop");
  for (const food of foods) {
    const card = pel("div", "phone-shop-item");
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    drawIcon(c.getContext("2d"), food, 9, 9);
    const rule = RULES.foods[food] || {};
    card.append(c, pel("b", null, rule.label || food[0].toUpperCase() + food.slice(1)), pel("small", null, "You have " + pantry[food]));
    card.append(phoneButton("Send to " + FOLK[to].name, async () => {
      try {
        state = await backend.sendGift(to, food);
        refreshPanel();
        folkGotGift(to, food);
        music.sfx("chime");
        toast("Packed and on its way to " + FOLK[to].name + "!");
        showApp("parcels");
      } catch (e) {
        toast(e.message);
      }
    }, "big small-btn"));
    grid.append(card);
  }
  body.append(grid);
}

// a doorbell when a parcel arrives, even with the phone closed
setInterval(() => {
  if (typeof state === "undefined" || !state || !state.pet) return;
  const orders = expressOrders();
  let rang = false;
  for (const o of orders) {
    if (orderAtDoor(o) && !o.rang) {
      o.rang = true;
      rang = true;
    }
  }
  if (rang) {
    saveLocal("orders", orders);
    music.sfx("chime");
    if (!(phoneIsOpen() && phone.app === "parcels")) toast("Ding dong! Your Paw Express parcel is here. Open the phone to answer the door.");
    phoneDot();
  }
}, 3000);

// ---------- weather ----------

const WEATHER_ICONS = {
  sunny: { colors: { y: "#e8c860", o: "#d0904a" }, rows: [
    "....y.....",
    ".y..y..y..",
    "..yyyyy...",
    "..yyyyy...",
    "yyyyoyyyy.",
    "..yyyyy...",
    "..yyyyy...",
    ".y..y..y..",
    "....y.....",
  ]},
  cloudy: { colors: { w: "#e8e4dc", g: "#a8a8b0" }, rows: [
    "..........",
    "...www....",
    "..wwwww...",
    ".wwwwwwww.",
    "wwwwwwwwww",
    "wgggggggww",
    ".gggggggg.",
  ]},
  windy: { colors: { w: "#c8d4e0", g: "#6e8a4a" }, rows: [
    "..........",
    "wwwwwww...",
    "......ww..",
    ".wwwwww.w.",
    ".......w..",
    "wwwww.....",
    ".....w..g.",
    "....w..gg.",
  ]},
  rain: { colors: { w: "#a8a8b8", b: "#7ab0e0" }, rows: [
    "...www....",
    "..wwwww...",
    ".wwwwwwww.",
    "wwwwwwwwww",
    ".b..b..b..",
    "b..b..b...",
    "..b..b..b.",
  ]},
  snow: { colors: { w: "#a8b8d0", s: "#ffffff" }, rows: [
    "...www....",
    "..wwwww...",
    ".wwwwwwww.",
    "wwwwwwwwww",
    ".s...s..s.",
    "...s...s..",
    ".s...s....",
  ]},
};

function weatherIcon(kind, size = 40) {
  const c = document.createElement("canvas");
  c.width = 10;
  c.height = 9;
  const icon = WEATHER_ICONS[kind] || WEATHER_ICONS.cloudy;
  drawGrid(c.getContext("2d"), icon.rows, 0, 0, icon.colors);
  c.className = "phone-weather-icon";
  c.style.width = size + "px";
  return c;
}

// a pretend temperature that fits the weather and the month
function dayTemp(day) {
  const w = weatherOnDay(day);
  const month = new Date(day * 86400000).getUTCMonth();
  const base = [2, 3, 7, 11, 15, 19, 22, 21, 17, 12, 7, 3][month];
  const wobble = ((day * 7919) % 5) - 2;
  const shift = { sunny: 3, cloudy: 0, windy: -2, rain: -1, snow: -6 }[w] || 0;
  return Math.min(w === "snow" ? 0 : 99, base + shift + wobble);
}

function feelTip(day) {
  const f = dayFeel(day);
  if (f === "cold") return "Brr! Put something warm on your Pal, like a scarf or a sweater.";
  if (f === "hot") return "Hot day! Cool clothes, ice cream or the paddling pond help.";
  return "Nice and mild. Your Pal is comfy.";
}

function drawWeatherApp(screen) {
  appHeader(screen, "Weather");
  const body = pel("div", "phone-body phone-weather");
  screen.append(body);
  const today = Math.floor(Date.now() / 86400000);
  const w = weatherNow();
  const top = pel("div", "phone-weather-now");
  top.append(weatherIcon(w, 72));
  const big = pel("div");
  big.append(pel("div", "phone-temp", dayTemp(today) + "\u00b0"), pel("b", null, (WEATHER[w] || WEATHER.cloudy).name), pel("small", null, "Pocket Town, today"));
  top.append(big);
  body.append(top);
  body.append(pel("p", "phone-tip", feelTip(today)));
  body.append(pel("p", "phone-tip", "Garden: " + (WEATHER[w] || WEATHER.cloudy).note));
  if (typeof pondFrozen === "function" && pondFrozen()) body.append(pel("p", "phone-tip", "Willow pond is frozen. Ice skating time!"));
  body.append(pel("h4", null, "Next days"));
  const list = pel("div", "phone-forecast");
  for (let d = today + 1; d <= today + 6; d++) {
    const row = pel("div", "phone-day");
    const name = new Date(d * 86400000).toLocaleDateString([], { weekday: "short", timeZone: "UTC" });
    row.append(pel("b", null, name), weatherIcon(weatherOnDay(d), 26), pel("span", null, (WEATHER[weatherOnDay(d)] || {}).name || ""), pel("b", null, dayTemp(d) + "\u00b0"));
    list.append(row);
  }
  body.append(list);
  body.append(pel("p", "phone-note", "The weather is the same for everyone in town."));
}

// ---------- calendar ----------

function seasonDays(id, year) {
  const s = SEASONS[id];
  const [sm, sd] = s.starts.split("-").map(Number);
  const [em, ed] = s.ends.split("-").map(Number);
  const start = Date.UTC(year, sm - 1, sd);
  const end = em < sm ? Date.UTC(year + 1, em - 1, ed) : Date.UTC(year, em - 1, ed);
  return [Math.floor(start / 86400000), Math.floor(end / 86400000)];
}

function dayEvents(day) {
  const d = new Date(day * 86400000);
  const list = [];
  const md = (d.getUTCMonth() + 1) + "-" + d.getUTCDate();
  if (md === "12-24") list.push("Christmas Eve");
  if (md === "12-25") list.push("Christmas Day!");
  if (md === "12-31") list.push("New Year's Eve");
  if (md === "1-1") list.push("Happy New Year!");
  if (d.getUTCDay() === 1) list.push("New week: weekly prizes are shared out");
  for (const id of Object.keys(SEASONS)) {
    for (const y of [d.getUTCFullYear() - 1, d.getUTCFullYear()]) {
      const [a, b] = seasonDays(id, y);
      if (day === a) list.push(SEASONS[id].name + " opens");
      if (day === b) list.push(SEASONS[id].name + " closes after today");
    }
  }
  return list;
}

function inSeason(day) {
  const y = new Date(day * 86400000).getUTCFullYear();
  return Object.keys(SEASONS).some(id => [y - 1, y].some(yy => {
    const [a, b] = seasonDays(id, yy);
    return day >= a && day <= b;
  }));
}

function drawCalendar(screen) {
  appHeader(screen, "Calendar");
  const body = pel("div", "phone-body");
  screen.append(body);
  const today = Math.floor(Date.now() / 86400000);
  const now = new Date();
  const shown = phone.calMonth || [now.getUTCFullYear(), now.getUTCMonth()];
  const [y, m] = shown;
  const head = pel("div", "phone-cal-head");
  head.append(
    phoneButton("<", () => { phone.calMonth = m === 0 ? [y - 1, 11] : [y, m - 1]; showApp("calendar"); }, "light small-btn"),
    pel("b", null, new Date(Date.UTC(y, m, 1)).toLocaleDateString([], { month: "long", year: "numeric", timeZone: "UTC" })),
    phoneButton(">", () => { phone.calMonth = m === 11 ? [y + 1, 0] : [y, m + 1]; showApp("calendar"); }, "light small-btn"));
  body.append(head);
  const grid = pel("div", "phone-cal");
  for (const n of ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]) grid.append(pel("small", "phone-cal-dow", n));
  const first = Date.UTC(y, m, 1) / 86400000;
  const lead = (new Date(first * 86400000).getUTCDay() + 6) % 7;
  for (let i = 0; i < lead; i++) grid.append(pel("span"));
  const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const picked = phone.calDay || today;
  for (let i = 0; i < days; i++) {
    const day = first + i;
    const cls = ["phone-cal-day"];
    if (day === today) cls.push("today");
    if (day === picked) cls.push("picked");
    if (inSeason(day)) cls.push("season");
    if (dayEvents(day).length) cls.push("event");
    const b = phoneButton(String(i + 1), () => { phone.calDay = day; showApp("calendar"); }, cls.join(" "));
    grid.append(b);
  }
  body.append(grid);

  const info = pel("div", "phone-cal-info");
  const date = new Date(picked * 86400000).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  info.append(pel("b", null, picked === today ? "Today, " + date : date));
  const wrow = pel("div", "phone-day");
  wrow.append(weatherIcon(weatherOnDay(picked), 24), pel("span", null, (WEATHER[weatherOnDay(picked)] || {}).name + ", " + dayTemp(picked) + "\u00b0"));
  info.append(wrow);
  const ev = dayEvents(picked);
  if (inSeason(picked)) ev.unshift("Christmas market and shop are open");
  for (const e of ev) info.append(pel("div", "phone-cal-event", e));
  if (picked === today) {
    info.append(pel("div", "phone-cal-event", "Daily quests: new ones every day at midnight (UTC)"));
    info.append(phoneButton("See today's quests", () => { openBox("quests-box"); }, "light small-btn"));
  }
  body.append(info);

  // what's coming up
  const coming = [];
  for (let d = today + 1; d <= today + 40 && coming.length < 4; d++) {
    for (const e of dayEvents(d)) if (!e.startsWith("New week")) coming.push([d, e]);
  }
  const nextMonday = today + ((8 - new Date(today * 86400000).getUTCDay()) % 7 || 7);
  coming.push([nextMonday, "Weekly prizes"]);
  coming.sort((a, b) => a[0] - b[0]);
  body.append(pel("h4", null, "Coming up"));
  for (const [d, e] of coming.slice(0, 5)) {
    const n = d - today;
    body.append(pel("div", "phone-cal-event", e.replace(/[!.]+$/, "") + ": " + (n === 1 ? "tomorrow" : "in " + n + " days")));
  }
}

// ---------- Trails: the town map, directions and steps ----------

const STEP_GOAL = 3000;

function stepLog() {
  if (!phone.steps || phone.stepsKey !== phoneKey("steps")) {
    phone.steps = loadLocal("steps", {});
    phone.stepsKey = phoneKey("steps");
  }
  return phone.steps;
}

function addSteps(n) {
  const log = stepLog();
  const day = Math.floor(Date.now() / 86400000);
  const before = log[day] || 0;
  log[day] = before + Math.round(n);
  for (const k of Object.keys(log)) if (k < day - 30) delete log[k];
  saveLocal("steps", log);
  if (before < STEP_GOAL && log[day] >= STEP_GOAL) toast("Step goal reached! Your Pal walked " + STEP_GOAL + " steps today.");
}

function stepsOn(day) {
  return stepLog()[day] || 0;
}

function mapPath(fromId, toId) {
  const a0 = MAP_SPOTS[fromId] || MAP_SPOTS.home;
  const b0 = MAP_SPOTS[toId] || MAP_SPOTS.home;
  const a = [Math.round(a0.x + a0.w / 2), Math.round(a0.y + a0.h / 2)];
  const b = [Math.round(b0.x + b0.w / 2), Math.round(b0.y + b0.h / 2)];
  const roadOf = y => (y > 60 ? 74 : 47);
  const ra = roadOf(a[1]);
  const rb = roadOf(b[1]);
  const path = [a, [a[0], ra]];
  if (ra !== rb) {
    path.push([58, ra], [58, rb]);
  }
  path.push([b[0], rb], b);
  let len = 0;
  for (let i = 1; i < path.length; i++) len += Math.abs(path[i][0] - path[i - 1][0]) + Math.abs(path[i][1] - path[i - 1][1]);
  return { path, steps: Math.round(len * 9) };
}

function hereGroup() {
  return PLACES[room] ? PLACES[room].group : "home";
}

function placeLabel(id) {
  if (id === "home") return "Home";
  if (id === "market") return "Supermarket";
  if (id === "park") return "Play park";
  if (PLACES[id] && PLACES[id].name) return PLACES[id].name;
  if (typeof PREMIUM !== "undefined" && PREMIUM[id]) return PREMIUM[id].name;
  if (id === "xmas") return "Christmas market";
  const first = PLACE_ORDER && PLACE_ORDER[id] && PLACES[PLACE_ORDER[id][0]];
  return first && first.name ? first.name : id[0].toUpperCase() + id.slice(1);
}

function drawTrails(screen) {
  appHeader(screen, "Trails");
  const body = pel("div", "phone-body");
  screen.append(body);
  const map = document.createElement("canvas");
  map.width = 128;
  map.height = 96;
  map.className = "phone-van-map phone-trail-map";
  body.append(map);
  const from = hereGroup();
  const to = phone.trailTo && phone.trailTo !== from ? phone.trailTo : null;
  const route = to ? mapPath(from, to) : null;
  const tick = () => {
    if (!document.body.contains(map)) return;
    const g = map.getContext("2d");
    drawMapPicture(g);
    if (route) {
      const dash = Math.floor(performance.now() / 150) % 4;
      for (let i = 1; i < route.path.length; i++) {
        const [x0, y0] = route.path[i - 1];
        const [x1, y1] = route.path[i];
        const n = Math.abs(x1 - x0) + Math.abs(y1 - y0);
        for (let s = 0; s <= n; s++) {
          if ((s + dash) % 4 > 1) continue;
          const x = x0 + Math.sign(x1 - x0) * Math.min(s, Math.abs(x1 - x0));
          const y = y0 + Math.sign(y1 - y0) * Math.min(s, Math.abs(y1 - y0));
          px(g, x - 1, y, 2, 1, "#5a8ad8");
        }
      }
      const end = route.path[route.path.length - 1];
      px(g, end[0] - 2, end[1] - 6, 5, 4, "#c4405a");
      px(g, end[0] - 1, end[1] - 2, 3, 1, "#c4405a");
      px(g, end[0], end[1] - 1, 1, 1, "#c4405a");
      px(g, end[0], end[1] - 5, 1, 1, "#f4ead8");
    }
    requestAnimationFrame(tick);
  };
  tick();
  map.onclick = e => {
    const r = map.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 128;
    const y = (e.clientY - r.top) / r.height * 96;
    for (const [id, s] of Object.entries(MAP_SPOTS)) {
      if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) {
        phone.trailTo = id;
        showApp("trails");
        return;
      }
    }
  };

  if (route) {
    const box = pel("div", "phone-route");
    const mins = Math.max(1, Math.round(route.steps / 100));
    box.append(pel("b", null, placeLabel(from) + " to " + placeLabel(to)), pel("small", null, route.steps + " steps, about " + mins + " min on little paws"));
    const go = phoneButton("Walk there", () => {
      closeBoxes();
      travel(to);
    }, "big small-btn");
    box.append(go);
    body.append(box);
  } else {
    body.append(pel("p", "phone-note", "You're at " + placeLabel(from) + ". Tap a place on the map for directions."));
  }

  const today = Math.floor(Date.now() / 86400000);
  const steps = stepsOn(today);
  const card = pel("div", "phone-stepcard");
  card.append(pel("small", null, "Your Pal's steps today"), pel("div", "phone-temp", steps.toLocaleString()));
  const bar = pel("div", "phone-step-bar");
  const fill = pel("i");
  fill.style.width = Math.min(100, steps / STEP_GOAL * 100) + "%";
  bar.append(fill);
  card.append(bar, pel("small", null, steps >= STEP_GOAL ? "Goal reached! Good walk!" : (STEP_GOAL - steps).toLocaleString() + " more to the goal of " + STEP_GOAL.toLocaleString()));
  const week = pel("div", "phone-week");
  const max = Math.max(STEP_GOAL, ...Array.from({ length: 7 }, (_, i) => stepsOn(today - 6 + i)));
  for (let i = 0; i < 7; i++) {
    const d = today - 6 + i;
    const col = pel("div", "phone-week-day" + (d === today ? " today" : ""));
    const b = pel("i");
    b.style.height = Math.max(2, stepsOn(d) / max * 100) + "%";
    col.append(b, pel("small", null, new Date(d * 86400000).toLocaleDateString([], { weekday: "narrow", timeZone: "UTC" })));
    week.append(col);
  }
  card.append(week);
  body.append(card);
  body.append(pel("p", "phone-note", "Steps count when your Pal walks between rooms and around town."));
}

// count steps: a room or a screen along is a few dozen steps, a trip across town is more
if (typeof goToRoom === "function") {
  const goInside = goToRoom;
  goToRoom = function (id) {
    const before = typeof room !== "undefined" ? room : null;
    const r = goInside.apply(this, arguments);
    if (before && before !== id) addSteps(40 + Math.random() * 40);
    return r;
  };
}
if (typeof travel === "function") {
  const goAcross = travel;
  travel = function (id) {
    const from = hereGroup();
    const r = goAcross.apply(this, arguments);
    if (from !== id && MAP_SPOTS[id]) addSteps(mapPath(from, id).steps);
    return r;
  };
}
