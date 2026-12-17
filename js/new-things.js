// Little red ! on things you just got, until you've had a look.
// Works for everything that lands in state.items or state.skins, wherever it came from
// (shops, boutique, supermarket, Christmas shop, Market, codes, level presents, game prizes).
// Things that unlock at your new level get one too, in the shop that sells them.
// Kept in this browser only, nothing goes to the database.
//
// Where the ! shows and when it goes away:
//   clothes             Wardrobe button + the card, gone when you close the Wardrobe
//   furniture, decor,   Shop button + the card / button / spot list, gone when you close the Shop
//   soaps, book covers  (soaps also go when you close the soap shelf, covers the scrapbook)
//   animals             Skins button + the card, gone when you close Skins
//   buildings           Map button, gone when you close the Map
//   rooms in the house  > button, gone when you walk into the room
//   daily quests        Quests button shows ! on a new day until you open Quests

const NEW_THINGS_KEY = "pocket-pals-new-things";
const QUESTS_SEEN_KEY = "pocket-pals-quests-seen";

let newThings = null;

function newThingsKey() {
  return NEW_THINGS_KEY + ":" + (state.pet.name || "");
}

function saveNewThings() {
  if (guest) return;
  localStorage.setItem(newThingsKey(), JSON.stringify(newThings));
}

function ownedNow() {
  return [...state.items, ...state.skins.map(s => "skin:" + s)];
}

// level locked clothes, furniture and buildings. Locked house rooms already show a padlock
function minLevelOf(id) {
  const thing = ITEMS[id];
  if (!thing || thing.levelReward || isHouseRoom(id)) return 0;
  return thing.minLevel || 0;
}

// called whenever the state changes (from refreshPanel)
function noticeNewThings() {
  if (!state || !state.pet) return;
  const level = levelFromXp(state.pet.xp);
  if (!newThings || newThings.name !== state.pet.name) {
    const saved = guest ? null : JSON.parse(localStorage.getItem(newThingsKey()) || "null");
    // first time: everything you already have counts as seen, no flood of !
    newThings = saved || { name: state.pet.name, known: ownedNow(), fresh: [], level };
    newThings.name = state.pet.name;
  }
  const known = new Set(newThings.known);
  const fresh = new Set(newThings.fresh);
  let changed = false;
  for (const id of ownedNow()) {
    if (known.has(id)) continue;
    known.add(id);
    fresh.add(id);
    changed = true;
  }
  if (level > newThings.level) {
    for (const id of Object.keys(ITEMS)) {
      const need = minLevelOf(id);
      if (need > newThings.level && need <= level && !known.has(id)) fresh.add(id);
    }
    newThings.level = level;
    changed = true;
  }
  if (changed) {
    newThings.known = [...known];
    newThings.fresh = [...fresh];
    saveNewThings();
  }
  showNewDots();
}

function isNew(id) {
  return !!newThings && newThings.fresh.includes(id);
}

function seenThings(test) {
  if (!newThings) return;
  const left = newThings.fresh.filter(id => !test(id));
  if (left.length === newThings.fresh.length) return;
  newThings.fresh = left;
  saveNewThings();
  showNewDots();
}

function isShopThing(id) {
  return !!(FURNITURE[id] || WALLS[id] || FLOORS[id] || CURTAINS[id] || SOAPS[id] || BOOK_STYLES[id]);
}

function isWardrobeThing(id) {
  const item = ITEMS[id];
  return !!item && !!SLOTS[item.slot] && (!item.animal || item.animal === state.pet.skin);
}

function isBuilding(id) {
  return !!PREMIUM[id] && !PREMIUM[id].home;
}

function isHouseRoom(id) {
  return !!PREMIUM[id] && PREMIUM[id].home;
}

function newDot() {
  const dot = document.createElement("span");
  dot.className = "new-dot";
  dot.textContent = "!";
  dot.title = "New!";
  return dot;
}

// puts a ! in the corner of a shop card
function markNewCard(card, id) {
  if (isNew(id)) card.append(newDot());
  return card;
}

function buttonDot(button, on) {
  let dot = button.querySelector(".new-dot");
  if (on && !dot) button.append(newDot());
  if (!on && dot) dot.remove();
}

function showNewDots() {
  const fresh = newThings ? newThings.fresh : [];
  buttonDot(document.querySelector('#home-panel [data-open="wardrobe-box"]'), fresh.some(isWardrobeThing));
  buttonDot(document.querySelector('#home-panel [data-open="room-box"]'), fresh.some(isShopThing));
  buttonDot(document.querySelector('#home-panel [data-open="skins-box"]'), fresh.some(id => id.startsWith("skin:")));
  buttonDot(document.querySelector('#home-panel [data-open="map-box"]'), fresh.some(isBuilding));
  buttonDot($("next-room"), fresh.some(isHouseRoom));
  showQuestDot();
}

// what each window shows, so closing it means you saw those
const SEEN_IN_BOX = {
  "wardrobe-box": isWardrobeThing,
  "room-box": isShopThing,
  "soap-box": id => !!SOAPS[id],
  "scrapbook-box": id => !!BOOK_STYLES[id],
  "skins-box": id => id.startsWith("skin:"),
  "map-box": isBuilding,
};

function boxesClosing() {
  if (!newThings) return;
  for (const box of Object.keys(SEEN_IN_BOX)) {
    if (!$(box).classList.contains("hidden")) seenThings(SEEN_IN_BOX[box]);
  }
}

function roomVisited(id) {
  if (isNew(id)) seenThings(t => t === id);
}

// ---------- daily quests ----------

function questsAreNew() {
  return !guest && localStorage.getItem(QUESTS_SEEN_KEY) !== String(questDay());
}

function questsSeen() {
  localStorage.setItem(QUESTS_SEEN_KEY, String(questDay()));
  showQuestDot();
}
