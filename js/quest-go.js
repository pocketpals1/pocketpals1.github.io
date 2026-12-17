// The Go button on daily quests: takes your Pal to the right room or place and points at
// the thing to tap, so it's clear what the quest wants.

// which room every activity outside is in, and its box there
const QUEST_PLACE_SPOTS = [
  ["park", PARK], ["park_lake", LAKE], ["park_meadow", MEADOW],
  ["market", MARKET], ["market_bakery", BAKERY], ["market_gifts", GIFTS],
];
// a few activities are called something else than their box
const QUEST_SPOT_NAMES = {
  cafe: ["cafe", () => CAFE.cake], salon: ["salon", () => SALON.tub], library: ["library", () => LIBRARY.shelves],
  pond: ["pond", () => POND.water], twirl: ["boutique", () => BOUTIQUE.spot], checkup: ["vet", () => VET.table],
  park: ["park", null], market: ["market", () => MARKET.trolley],
};

function plotBox(i) {
  const p = PLOTS[i];
  return { x: p.x, y: p.y - 6, w: p.w, h: 72 - (p.y - 6) };
}

function plantedPlots() {
  return (state.pet.garden || []).map((p, i) => (p ? i : -1)).filter(i => i >= 0);
}

function kitchenFoodBox(food) {
  const have = f => (state.pet.pantry[f] || 0) > 0;
  const spot = KITCHEN_FOODS.find(f => (food ? f.food === food : true) && have(f.food));
  return spot ? { x: spot.x - 1, y: spot.y - 1, w: 7, h: 7 } : FRIDGE;
}

// where a quest happens: { room, box () => box or null, note } or { game }
function questDestination(id) {
  if (QUEST_SPOT_NAMES[id]) {
    const [room, box] = QUEST_SPOT_NAMES[id];
    return { room, box };
  }
  for (const [room, spots] of QUEST_PLACE_SPOTS) {
    if (spots[id]) return { room, box: () => spots[id] };
  }
  if (id === "play") return { game: true };
  if (id.startsWith("play_") || id.startsWith("score_")) return { game: id.split("_")[1] };
  if (id === "tickle") return { room: "living", box: () => ({ x: pal.x, y: pal.y - 6, w: 20, h: 22 }) };
  if (id === "bath") return { room: "bathroom", box: () => (roomState.inTub ? null : TUB) };
  if (id === "sleep") return { room: "bedroom", box: () => (roomState.inBed ? LAMP : BED) };
  if (id === "eat" || id.startsWith("eat_")) {
    const food = id === "eat" ? null : id.slice(4);
    const has = food ? (state.pet.pantry[food] || 0) > 0 : Object.values(state.pet.pantry).some(n => n > 0);
    return {
      room: "kitchen", box: () => kitchenFoodBox(food),
      note: has ? "Drag the food onto your Pal" : "Tap the fridge to buy " + (food ? QUEST_FOODS[food] || food : "some food") + ", then drag it onto your Pal",
    };
  }
  if (id === "greet") {
    return {
      room: "garden",
      box: () => {
        if (!state.pet.waiting.length) return null;
        const b = visitorSpot(state.pet.waiting[0], 0, performance.now() / 1000);
        return { x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4 };
      },
      note: state.pet.waiting.length ? "Tap the visitor to say hello" : "Nobody is visiting right now. Visitors come by every 20 minutes or so, check back soon",
    };
  }
  if (id === "water" || id === "harvest") {
    const planted = plantedPlots();
    return {
      room: "garden",
      box: () => {
        const p = plantedPlots();
        return p.length ? plotBox(p[0]) : CAN_SPOT;
      },
      note: planted.length ? (id === "water" ? "Tap a plant to water it" : "Tap a plant when it's grown to pick it")
        : "Tap the watering can to buy seeds and plant them first",
    };
  }
  return null;
}

// what the Go button is pointing at now: { room, box, text, until }
let questPointer = null;

// label: what the hint line says first, Quest or Wish
function goToQuest(q, label = "Quest") {
  const dest = questDestination(q.id);
  if (!dest) return;
  goToPlace(dest, q.id, label, questText(q));
}

// dest: { room, box, note } or { game }, id: what's done when the pointer can go away
function goToPlace(dest, id, label, text) {
  if (busy || talk || pal.anim || outsideBusy()) {
    toast("Your Pal is busy, try again in a moment");
    return;
  }
  closeBoxes();
  if (dest.game) {
    questPointer = null;
    openBox("games-box");
    fillGames();
    if (dest.game !== true) {
      const card = document.querySelector('#games-list [data-game="' + dest.game + '"]');
      if (card) {
        card.classList.add("quest-pick");
        card.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
    return;
  }
  questPointer = { questId: id, label, room: dest.room, box: dest.box, text: dest.note || text, until: performance.now() + 45000, arrived: false };
  questTravel(dest.room);
}

// walks to a room of the house, or travels to a place with the lantern walk
function questTravel(id) {
  const groupOf = r => (PLACES[r] ? PLACES[r].group : "home");
  if (room === id) return questArrived();
  if (groupOf(room) === groupOf(id)) {
    goToRoom(id);
    return questArrived();
  }
  const group = groupOf(id);
  const texts = group === "home" ? TRAVEL_TEXTS.garden : TRAVEL_TEXTS[group] || PLACES[group].travel;
  $("loading").classList.remove("hidden", "fade");
  showLoading(new Promise(done => setTimeout(done, 900)), texts, state.pet.skin, () => {
    goToRoom(id);
    questArrived();
  });
}

function questArrived() {
  if (!questPointer || room !== questPointer.room) return;
  questPointer.arrived = true;
  $("hint").textContent = questPointer.label + ": " + questPointer.text;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// bouncy arrow and corners over the thing to tap, until you leave the room or the quest is done
function drawQuestPointer(ctx) {
  const p = questPointer;
  if (!p || !p.arrived) return;
  if (room !== p.room || performance.now() > p.until) {
    questPointer = null;
    return;
  }
  const b = p.box && p.box();
  if (!b || minigame) return;
  const t = performance.now() / 1000;
  drawCorners(ctx, b, 0.8 + Math.sin(t * 5) * 0.2);
  const x = Math.round(b.x + b.w / 2);
  const y = Math.max(5, Math.round(b.y) - 3 - Math.round(Math.abs(Math.sin(t * 4)) * 3));
  px(ctx, x - 3, y - 6, 7, 3, "#3a2a20");
  px(ctx, x - 2, y - 3, 5, 1, "#3a2a20");
  px(ctx, x - 1, y - 2, 3, 1, "#3a2a20");
  px(ctx, x - 2, y - 5, 5, 2, "#e8c860");
  px(ctx, x - 1, y - 3, 3, 1, "#e8c860");
  px(ctx, x, y - 2, 1, 1, "#e8c860");
}

// the quest got done, no need to point anymore
function questPointerDone(id) {
  if (questPointer && questPointer.questId === id) questPointer = null;
}
