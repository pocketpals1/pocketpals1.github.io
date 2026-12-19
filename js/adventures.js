// The Adventures button and window: trips (js/trips.js), the rare plant pot (js/rare-plants.js)
// and today's lost thing in town (js/lost-things.js), all in one place so players see what to do.
// The button shows a red number for everything that's waiting: a Pal back from a trip,
// a thirsty or blooming rare plant, a seed to plant, today's lost thing, no trip yet today.
// A short guide shows the first time, and the daily quests can ask for all three.

// { now, trip, rare, lost, counters, trippedToday } from backend.adventures()
let advInfo = null;
// the server's clock minus this computer's, so times from the database line up
let advSkew = 0;
let advLoading = false;
let advLoadedAt = 0;

function advNow() {
  return Date.now() + advSkew;
}

function tripAway() {
  return !!(advInfo && advInfo.trip);
}

function tripBack() {
  return tripAway() && advNow() >= advInfo.trip.backAt;
}

async function loadAdventures() {
  if (!state || !state.pet || advLoading) return;
  advLoading = true;
  try {
    advUpdate(await backend.adventures());
  } catch (e) {
    // try again on the next tick
  } finally {
    advLoading = false;
    advLoadedAt = Date.now();
  }
  maybeStartAdvGuide();
}

function advUpdate(fresh) {
  if (!fresh) return;
  advInfo = fresh;
  advSkew = fresh.now - Date.now();
  advTick();
  if (!$("adv-box").classList.contains("hidden")) fillAdventures();
}

// what's waiting, for the red number on the button
function advWaiting() {
  if (!advInfo) return [];
  const out = [];
  if (tripBack()) out.push(state.pet.name + " is back from a trip");
  else if (!advInfo.trip && !advInfo.trippedToday) out.push("Send " + state.pet.name + " on a trip");
  const ph = rarePhase(advInfo.rare, advNow()).phase;
  if (ph === "thirsty" || ph === "wilting") out.push("Your rare plant wants water");
  if (ph === "bloom") out.push("Your rare plant bloomed");
  if (ph === "empty") out.push("Plant a rare seed");
  if (!advInfo.lost.returned) out.push(lostToday().who + " lost something");
  return out;
}

let tripToastDone = null;
let advDay = questDay();

// every second: the button number, the away screen and a few gentle toasts
function advTick() {
  if (!state || !state.pet) return;
  if (!advInfo || Date.now() - advLoadedAt > 5 * 60000 || advDay !== questDay()) {
    advDay = questDay();
    if (!advLoading) loadAdventures();
    if (!advInfo) return;
  }
  const waiting = advWaiting();
  const dot = $("adv-dot");
  dot.textContent = waiting.length;
  dot.classList.toggle("hidden", !waiting.length);
  $("adv-btn").title = waiting.length ? "Adventures: " + waiting.join(", ") : "Adventures";
  $("adv-btn").setAttribute("aria-label", $("adv-btn").title);
  showTripAway();
  checkRareThirst();
  if (tripBack() && tripToastDone !== advInfo.trip.startedAt) {
    tripToastDone = advInfo.trip.startedAt;
    toast(state.pet.name + " is back from " + TRIP_PLACES[advInfo.trip.place].name + "! Open the backpack to see what it found");
  }
}

setInterval(advTick, 1000);

// ---------- the away screen over the game ----------

function showTripAway() {
  const box = $("trip-away");
  const away = tripAway() && !minigame;
  box.classList.toggle("hidden", !away);
  if (!away) return;
  const trip = advInfo.trip;
  const place = TRIP_PLACES[trip.place];
  const back = tripBack();
  const left = trip.backAt - advNow();
  const done = Math.min(1, (advNow() - trip.startedAt) / (trip.backAt - trip.startedAt));
  $("trip-away-title").textContent = back
    ? state.pet.name + " is back from " + place.name + "!"
    : state.pet.name + " is exploring " + place.name + "!";
  $("trip-away-time").textContent = back
    ? "Its backpack looks very full..."
    : "Back at " + clockText(trip.backAt - advSkew) + " (in " + minutesText(left) + "). You can close the game, it keeps going.";
  $("trip-away-bar").style.width = Math.round(done * 100) + "%";
  $("trip-away-open").classList.toggle("hidden", !back);
  $("trip-away-call").classList.toggle("hidden", back);
  if (!showTripAway.drawing) {
    showTripAway.drawing = true;
    requestAnimationFrame(drawTripAway);
  }
}

function drawTripAway(now) {
  if ($("trip-away").classList.contains("hidden") || !advInfo || !advInfo.trip) {
    showTripAway.drawing = false;
    return;
  }
  const c = $("trip-away-canvas").getContext("2d");
  const t = now / 1000;
  const place = advInfo.trip.place;
  drawTripScene(c, place, 128, 40, t);
  const pet = state.pet;
  const back = tripBack();
  // walks along, back and forth, then sits by its backpack when it's time to come home
  const x = back ? 54 : 10 + ((t * 8) % 100);
  const y = 18 + (back ? 0 : Math.floor(t * 4) % 2);
  drawPal(c, pet.skin, x, y, back ? "happy" : "normal", false, pet.outfit, activeDye(pet));
  px(c, x + (back ? 22 : -3), y + 10, 5, 7, "#8a5a30");
  px(c, x + (back ? 22 : -3), y + 10, 5, 2, "#6a4228");
  px(c, x + (back ? 23 : -2), y + 13, 3, 1, "#e8c860");
  requestAnimationFrame(drawTripAway);
}

$("trip-away-call").onclick = () => tripHome();
$("trip-away-open").onclick = () => tripHome();

async function startTrip(place) {
  if (talk || pal.anim || outsideBusy()) {
    toast("Your Pal is busy, try again in a moment");
    return;
  }
  const fresh = await act(() => backend.startTrip(place));
  if (!fresh) return;
  advUpdate(fresh);
  closeBoxes();
  questPointerDone("trip");
  music.sfx("chime");
  toast(state.pet.name + " packed its backpack and set off for " + TRIP_PLACES[place].name + ". Bye bye!");
}

async function tripHome() {
  const trip = advInfo && advInfo.trip;
  if (!trip) return;
  // calling home early takes two taps, so it doesn't happen by mistake
  if (!tripBack() && (!tripHome.armed || Date.now() - tripHome.armed > 5000)) {
    tripHome.armed = Date.now();
    toast("Tap again to call " + state.pet.name + " home early. It won't bring anything back this time");
    return;
  }
  tripHome.armed = 0;
  const result = await act(() => backend.tripHome());
  if (!result) return;
  state = result.state;
  refreshPanel();
  advUpdate(result.adv);
  pal.hop = 0.4;
  if (result.early) {
    toast(state.pet.name + " came running home. It missed you!");
    return;
  }
  showPostcard(result);
}

function showPostcard(r) {
  const place = TRIP_PLACES[r.place];
  openBox("postcard-box");
  $("postcard-title").textContent = "A postcard from " + place.name;
  const c = $("postcard-canvas").getContext("2d");
  drawTripScene(c, r.place, 96, 40, 0);
  drawPal(c, state.pet.skin, 38, 18, "happy", false, state.pet.outfit, activeDye(state.pet));
  $("postcard-text").textContent = "Hi from " + place.name + "!\n" + tripStory(r.place, r.story, state.pet.name);
  const loot = $("postcard-loot");
  loot.innerHTML = "";
  const add = (draw, text) => {
    const card = document.createElement("div");
    card.className = "adv-loot";
    const p = document.createElement("span");
    p.textContent = text;
    if (draw) {
      const cv = document.createElement("canvas");
      cv.width = 12;
      cv.height = 12;
      draw(cv.getContext("2d"));
      card.append(cv);
    } else {
      p.style.marginLeft = "44px";
    }
    card.append(p);
    loot.append(card);
  };
  add(null, r.sparkles + " Sparkles");
  if (r.paws) add(c2 => drawGoldenPaw(c2, 1, 1), r.paws + " golden paw " + (r.paws === 1 ? "print" : "prints") + " for the secret island");
  add(c2 => drawIcon(c2, r.food, 2, 2), "2 " + foodName(r.food));
  add(c2 => drawFind(c2, r.find, 2, 2), FINDS[r.find].name + " for your Adventure book");
  if (r.seed) add(c2 => drawRareSeed(c2, r.seed, 2, 1), "A rare " + RARE_PLANTS[r.seed].name + " seed! Plant it in the garden pot");
  if (r.prize) add(c2 => drawGrid(c2, ["..yy..", ".yyyy.", "yyyyyy", ".yyyy."], 3, 4, { y: "#e8c860" }), "All 3 keepsakes from here! You won the " + ITEMS[r.prize].name + ", it's in your Wardrobe");
  music.sfx("chime");
}

function drawRareSeed(c, id, x, y) {
  const col = RARE_PLANTS[id].colors;
  px(c, x + 1, y + 2, 6, 7, "#c8b090");
  px(c, x + 2, y, 4, 2, "#a8906e");
  px(c, x + 3, y + 4, 2, 2, col.f);
  px(c, x + 3, y + 6, 2, 1, col.c);
}

// ---------- the Adventures window ----------

function openAdventures(part) {
  openBox("adv-box");
  fillAdventures();
  if (part) {
    const el = $("adv-" + part);
    el.classList.add("quest-pick");
    setTimeout(() => el.classList.remove("quest-pick"), 2500);
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

function smallCanvas(w, h, draw) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d"));
  return cv;
}

function advButton(text, cls, onClick) {
  const b = document.createElement("button");
  b.textContent = text;
  b.className = cls;
  b.onclick = onClick;
  return b;
}

function fillAdventures() {
  if (!advInfo) {
    $("adv-trip-text").textContent = "Loading...";
    loadAdventures();
    return;
  }
  fillTripPart();
  fillRarePart();
  fillLostPart();
}

function fillTripPart() {
  const list = $("adv-trip-list");
  const buttons = $("adv-trip-buttons");
  list.innerHTML = "";
  buttons.innerHTML = "";
  const trip = advInfo.trip;
  const cv = $("adv-trip-canvas").getContext("2d");
  if (trip) {
    drawTripScene(cv, trip.place, 64, 32);
    const name = TRIP_PLACES[trip.place].name;
    if (tripBack()) {
      $("adv-trip-text").textContent = state.pet.name + " is back from " + name + " with a full backpack!";
      buttons.append(advButton("Open the backpack", "big", () => tripHome()));
    } else {
      $("adv-trip-text").textContent = state.pet.name + " is exploring " + name + ". Back at " +
        clockText(trip.backAt - advSkew) + " (in " + minutesText(trip.backAt - advNow()) + ").";
      buttons.append(advButton("Call home early", "light", () => tripHome()));
    }
  } else {
    drawTripScene(cv, "meadow", 64, 32);
    drawPal(cv, state.pet.skin, 22, 10, "happy", false, state.pet.outfit, activeDye(state.pet));
    $("adv-trip-text").textContent = "Pick a place and " + state.pet.name + " goes on a trip. It comes back later with Sparkles, a snack, a keepsake and a postcard. Longer trips bring more, and often a rare seed!";
    const level = levelFromXp(state.pet.xp);
    for (const id of TRIP_ORDER) {
      const p = TRIP_PLACES[id];
      const card = document.createElement("div");
      card.className = "adv-place";
      const pic = smallCanvas(48, 24, c => drawTripScene(c, id, 48, 24));
      const name = document.createElement("b");
      name.textContent = p.name;
      const info = document.createElement("span");
      info.className = "small";
      info.textContent = minutesText(tripMinutes(id) * 60000) + ", " + p.sparkles[0] + " to " + p.sparkles[1] + " Sparkles";
      const locked = level < p.level;
      const go = advButton(locked ? "Level " + p.level : "Go!", locked ? "light" : "big", () => startTrip(id));
      go.disabled = locked;
      card.append(pic, name, info, go);
      list.append(card);
    }
  }
  // the Adventure book: keepsakes from every place
  const finds = $("adv-finds");
  finds.innerHTML = "";
  let have = 0;
  for (const id of TRIP_ORDER) {
    const p = TRIP_PLACES[id];
    const row = document.createElement("div");
    row.className = "adv-find-row";
    const label = document.createElement("span");
    label.textContent = p.name;
    row.append(label);
    for (const f of p.finds) {
      const got = (advInfo.counters["find_" + f] || 0) > 0;
      if (got) have++;
      const cv2 = smallCanvas(9, 9, c => drawFind(c, f, 1, 1, !got));
      cv2.title = got ? FINDS[f].name : "Not found yet";
      row.append(cv2);
    }
    const prize = document.createElement("span");
    prize.className = "small";
    prize.textContent = state.items.includes(p.prize) ? "Won: " + ITEMS[p.prize].name : "All 3: " + ITEMS[p.prize].name;
    row.append(prize);
    finds.append(row);
  }
  $("adv-finds-title").textContent = "Adventure book: " + have + " of " + Object.keys(FINDS).length + " keepsakes";
}

function fillRarePart() {
  const rare = advInfo.rare;
  const ph = rarePhase(rare, advNow());
  const cv = $("adv-rare-canvas").getContext("2d");
  px(cv, 0, 0, 24, 24, "#5e7a4a");
  px(cv, 0, 18, 24, 6, "#4e6a3a");
  drawRarePot(cv, rare, 6, 6);
  const buttons = $("adv-rare-buttons");
  buttons.innerHTML = "";
  const seeds = $("adv-rare-seeds");
  seeds.innerHTML = "";
  const show = advButton("Show me the pot", "light", () => goToPlace({ room: "garden", box: () => RARE_POT, note: "Tap the rare plant pot" }, "rarepot", "Rare plant"));
  let text;
  if (!rare.plant) {
    const have = RARE_ORDER.filter(id => rare.seeds[id] > 0);
    text = have.length
      ? "The rare plant pot in the garden is empty. Plant a seed! Then water it every time it glows."
      : "No rare seeds right now. Trips bring them home, the longer the trip the better the chance.";
    for (const id of have) {
      const card = document.createElement("div");
      card.className = "adv-place";
      card.append(smallCanvas(10, 11, c => drawRareSeed(c, id, 1, 1)));
      const b = document.createElement("b");
      b.textContent = RARE_PLANTS[id].name + " x" + rare.seeds[id];
      const info = document.createElement("span");
      info.className = "small";
      info.textContent = RARE_PLANTS[id].need + " drinks on time, " + RARE_PLANTS[id].sparkles + " Sparkles";
      card.append(b, info, advButton("Plant", "big", () => plantRare(id)));
      seeds.append(card);
    }
  } else {
    const p = RARE_PLANTS[rare.plant];
    const steps = rare.waters + " of " + p.need + " drinks on time.";
    if (ph.phase === "bloom") text = "Your " + p.name + " bloomed! Tap it in the garden to pick it.";
    else if (ph.phase === "thirsty" && ph.first) text = "Your " + p.name + " is planted. Give it its first drink!";
    else if (ph.phase === "thirsty") text = "Your " + p.name + " is thirsty right now! Water it in the next " + minutesText(ph.closes - advNow()) + ". " + steps;
    else if (ph.phase === "wilting") text = "Your " + p.name + " is wilting, you missed its drink! Water it now, it loses a step. " + steps;
    else text = "Your " + p.name + " is resting. Its next drink is between " + clockText(ph.opens - advSkew) + " and " + clockText(ph.closes - advSkew) + ". Not earlier, not later! " + steps;
    if (ph.phase === "thirsty" || ph.phase === "wilting") buttons.append(advButton("Water it", "big", () => (room === "garden" ? waterRare() : show.onclick())));
    if (ph.phase === "bloom") buttons.append(advButton("Pick it", "big", () => pickRare()));
    const extra = RARE_ORDER.filter(id => rare.seeds[id] > 0).map(id => RARE_PLANTS[id].name + " x" + rare.seeds[id]);
    if (extra.length) text += " Seeds waiting: " + extra.join(", ") + ".";
  }
  $("adv-rare-text").textContent = text;
  if (room !== "garden") buttons.append(show);
}

function fillLostPart() {
  const l = lostToday();
  const s = advInfo.lost;
  const cv = $("adv-lost-canvas").getContext("2d");
  cv.clearRect(0, 0, 24, 24);
  drawLostAsk(cv, l.owner);
  const buttons = $("adv-lost-buttons");
  buttons.innerHTML = "";
  if (s.returned) {
    $("adv-lost-text").textContent = "You gave " + l.who + " back the " + lostName(l) + ". Thank you! Tomorrow someone else will lose something.";
  } else if (s.found) {
    $("adv-lost-text").textContent = "You found " + l.who + "'s " + lostName(l) + "! Take it back to " + l.who + " at the " + lostPlaceName(l.owner) + " for " + LOST_RULES.sparkles + " Sparkles.";
    buttons.append(advButton("Take it back", "big", goReturn));
  } else {
    $("adv-lost-text").textContent = l.who + " from the " + lostPlaceName(l.owner) + " lost " + (LOST_THINGS[l.thing].them ? "their " : "a ") +
      lostName(l) + "! \u201c" + l.spot.said + "\u201d Go and look, it twinkles now and then. Give it back for " + LOST_RULES.sparkles + " Sparkles.";
    buttons.append(advButton("Go and look", "big", goLook));
  }
}

// the owner's face in the lost window: a little picture of the thing they lost
function drawLostAsk(c, place) {
  const l = lostToday();
  px(c, 0, 0, 24, 24, "#4a3a30");
  drawLostThing(c, l.thing, 8, 9);
  // a question mark until you found it
  if (!advInfo.lost.found) {
    px(c, 18, 2, 3, 1, "#e8c860");
    px(c, 20, 3, 1, 2, "#e8c860");
    px(c, 19, 5, 1, 1, "#e8c860");
    px(c, 19, 7, 1, 1, "#e8c860");
  }
}

$("adv-btn").onclick = () => openAdventures();

// ---------- hooks into the rest of the game ----------

// while your Pal is away there's no going to town or playing games
const advOpenBox = openBox;
openBox = function (id) {
  if (tripAway() && (id === "games-box" || id === "map-box")) {
    toast(state.pet.name + " is on a trip! Wait until it's back, or call it home early");
    return;
  }
  return advOpenBox(id);
};

const advGoToPlace = goToPlace;
goToPlace = function (dest, id, label, text) {
  if (tripAway()) {
    toast(state.pet.name + " is on a trip! Wait until it's back, or call it home early");
    return;
  }
  return advGoToPlace(dest, id, label, text);
};

// the lost thing's ! on the Map
const advDrawMap = drawMapPicture;
drawMapPicture = function (c) {
  advDrawMap(c);
  drawLostOnMap(c);
};

// ---------- daily quests ----------

// the first day they can be picked, like from_day in sql/049_adventures.sql
const ADV_QUESTS_FROM = 20807;
for (const q of [
  quest("trip", "explore", ["trip"], [1], [15], () => "Send your Pal on a trip from Adventures", false, ADV_QUESTS_FROM),
  quest("lostfound", "explore", ["lostfound"], [1], [20], () => "Find what someone lost in town and give it back", false, ADV_QUESTS_FROM),
  quest("rarewater", "explore", ["rarewater"], [1], [15], () => "Water your rare plant when it's thirsty", false, ADV_QUESTS_FROM),
]) {
  QUEST_POOL.push(q);
  QUESTS[q.id] = q;
}

const advGoToQuest = goToQuest;
goToQuest = function (q, label) {
  if (q.id === "trip") return openAdventures("trip");
  if (q.id === "rarewater") return openAdventures("rare");
  if (q.id === "lostfound") return openAdventures("lost");
  return advGoToQuest(q, label);
};

// ---------- the first time guide ----------

const ADV_GUIDE = [
  {
    room: "garden",
    title: "New: Adventures!",
    text: "Tap the backpack button to see 3 new things to do every day. The red number on it shows how many are waiting for you.",
    glow: ["#adv-btn"],
  },
  {
    room: "garden",
    title: "Trips",
    text: "Send your Pal on a trip to the meadow, the woods, the beach and more. It comes back later with Sparkles, a snack, a keepsake and a postcard. Longer trips often bring a rare seed!",
    glow: ["#adv-btn"],
  },
  {
    room: "garden",
    title: "The rare plant pot",
    text: "This pot is for rare seeds, and you already have a Moonbell seed! Rare plants only grow if you water them at the right time: when the pot glows and shows a drop. Too late and it wilts a little.",
    box: RARE_POT,
  },
  {
    room: "garden",
    title: "Lost and found",
    text: "Every day somebody in town loses something. Adventures tells you who and where they were. Go there, look for the twinkle, tap it and give it back for Sparkles. A yellow bubble on the Map shows where to look.",
    glow: ['[data-open="map-box"]'],
  },
];

// new players get it in the big tour, before the last card
TOUR_STEPS.splice(TOUR_STEPS.length - 1, 0, ...ADV_GUIDE.slice(1).map((s, i) => (i === 0 ? { ...s, glow: ["#adv-btn"], title: "Adventures" } : s)));

function maybeStartAdvGuide() {
  if (maybeStartAdvGuide.done || tourActive() || guest) return;
  // wait for the big tour, it has these cards too
  if (!hiddenGuides.has("tour") || hiddenGuides.has("adventures-news")) return;
  maybeStartAdvGuide.done = true;
  setTimeout(() => {
    if (!tourActive() && !minigame && !tripAway()) runGuide(ADV_GUIDE, "adventures-news", null);
  }, 1500);
}

// ---------- talking to the database ----------

Object.assign(SupabaseBackend.prototype, {
  adventures() { return this.rpc("adventures"); },
  startTrip(place) { return this.rpc("start_trip", { place_id: place }); },
  tripHome() { return this.rpc("trip_home"); },
  plantRare(seed) { return this.rpc("plant_rare", { seed_id: seed }); },
  waterRare() { return this.rpc("water_rare"); },
  pickRare() { return this.rpc("pick_rare"); },
  foundLost() { return this.rpc("found_lost"); },
  returnLost() { return this.rpc("return_lost"); },
});

// trippedToday for local mode, the database works it out itself
const advLocalJson = LocalBackend.prototype.advJson;
LocalBackend.prototype.advJson = function () {
  return { ...advLocalJson.call(this), trippedToday: (this.today().counters.trip || 0) > 0 };
};
