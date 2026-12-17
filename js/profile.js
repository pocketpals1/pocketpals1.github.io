// Your player profile: a picture of one of your animals, a frame, a title from an
// achievement you reached and a motto. Other players see it in the Market and on the
// leaderboard. There is no free text, so mottos come from a list.
// Same lists in sql/011_profiles.sql, change both!

const FRAMES = {
  wood:   { name: "Wood",   color: "#6e5438", level: 0 },
  moss:   { name: "Moss",   color: "#4e5a30", level: 0 },
  plum:   { name: "Plum",   color: "#5a3a4e", level: 0 },
  silver: { name: "Silver", color: "#a8b0b8", level: 5 },
  gold:   { name: "Gold",   color: "#d8b048", level: 10 },
  starry: { name: "Starry", color: "#2e2a4a", level: 15, stars: true },
};

const MOTTOS = {
  naps:     "I love naps",
  snacks:   "Snack time is the best time",
  visitors: "Friends with every visitor",
  garden:   "Always in the garden",
  games:    "Game champion in training",
  shiny:    "Collector of shiny things",
  fashion:  "Fashion first",
  cozy:     "Cozy all day",
  mypal:    "Ask me about my Pal",
  lanterns: "Lantern chaser",
  bubbles:  "Bubble bath expert",
  swaps:    "Up for a swap!",
};

const STARTER_TITLE = { id: "newfriend", name: "New friend" };

// titles you can pick: the starter one, every Sparkle achievement and clothes prize you have
function titleChoices(state) {
  const list = [STARTER_TITLE];
  for (const id of state.milestones || []) {
    const m = MILESTONES.find(x => x.id === id);
    if (m) list.push({ id, name: m.name });
  }
  for (const a of ACHIEVEMENTS) {
    if (state.items.includes(a.item)) list.push({ id: a.id, name: a.name });
  }
  return list;
}

function emptyProfile() {
  return { avatar: null, frame: "wood", title: "newfriend", motto: null };
}

// a small picture of the animal in its frame
function drawProfilePicture(canvas, card) {
  const c = canvas.getContext("2d");
  const f = FRAMES[card.frame] || FRAMES.wood;
  c.clearRect(0, 0, canvas.width, canvas.height);
  px(c, 0, 0, 32, 32, f.color);
  px(c, 2, 2, 28, 28, "#e8dcc4");
  if (f.stars) for (const [x, y] of [[1, 4], [29, 9], [6, 30], [24, 1], [30, 26]]) px(c, x, y, 1, 1, "#e8e0a0");
  if (SKINS[card.avatar]) drawPal(c, card.avatar, 6, 10, "happy", false, {}, activeDye({ decor: { _dye: card.dye } }));
}

// the card other players see
function profileCard(card) {
  const el = document.createElement("div");
  el.className = "profile-card";
  const pic = document.createElement("canvas");
  pic.width = 32;
  pic.height = 32;
  drawProfilePicture(pic, card);
  const text = document.createElement("div");
  const name = document.createElement("b");
  name.textContent = card.name;
  const title = document.createElement("div");
  title.className = "profile-title";
  title.textContent = card.titleName || STARTER_TITLE.name;
  text.append(name, title);
  if (card.motto && MOTTOS[card.motto]) {
    const motto = document.createElement("div");
    motto.className = "profile-motto";
    motto.textContent = "\u201C" + MOTTOS[card.motto] + "\u201D";
    text.append(motto);
  }
  const stats = document.createElement("div");
  stats.className = "small";
  stats.textContent = card.petName + " is level " + card.level + ". " + card.animals + " animals, " +
    card.visitors + " visitors met, " + card.achievements + " achievements.";
  text.append(stats);
  el.append(pic, text);
  return el;
}
