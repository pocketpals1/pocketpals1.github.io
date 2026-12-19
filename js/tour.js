// A short guided tour the first time you play. It walks your Pal through the house and
// points at the things you can tap. Shown by itself only until you tick "Don't show this again"
// (ticked already, so normally just once). Help starts it again any time.
// Which guides are turned off is saved with your account, so it works on every device

const MAP_STEP = {
  room: "garden",
  title: "The Map",
  text: "Tap Map to go out with your Pal! Walk to the park, the supermarket, the café, the salon, the library, the pond, the boutique and the vet. Every place has its own things to do and buy, and your Pal walks back home from the Map too.",
  glow: ['[data-open="map-box"]'],
};

const QUESTS_STEP = {
  room: "garden",
  title: "Daily quests",
  text: "Quests has 4 new little jobs every day. Finish them for prizes, and get a bonus when all 4 are done. A dot on the button means a prize is waiting.",
  glow: ["#quests-btn"],
};

const PHOTO_STEP = {
  room: "garden",
  title: "Photos",
  text: "Open the Phone and tap Camera to pose your Pal with stickers and frames, in the room or over your camera. Your photos go in the album.",
  glow: ["#phone-btn"],
};

const MAILBOX_STEP = {
  room: "garden",
  title: "The mailbox",
  text: "When the little flag on the mailbox is up, there's a letter for you. Tap it to read news, tips and what's new in the game.",
  box: MAILBOX,
};

const TOUR_STEPS = [
  {
    room: "living",
    title: "Welcome home!",
    text: "This is your Pal's house. Keep the four bars up: Hunger, Energy, Fun and Clean. They go down slowly, even when you're away.",
    glow: [".bars"],
  },
  {
    room: "living",
    title: "Walking around",
    text: "Use the arrows to walk from room to room. Every room has things to tap and play with, try tapping everything!",
    glow: ["#prev-room", "#next-room"],
  },
  {
    room: "living",
    title: "The scrapbook",
    text: "The book on the shelf is your Pal's scrapbook. When your Pal sleeps it sometimes dreams of the Hollow Wood, where it used to live. New dreams add pages to the book as your Pal levels up.",
    box: SCRAPBOOK_SHELF,
  },
  {
    room: "kitchen",
    title: "Food",
    text: "Tap the fridge to buy food with Sparkles. Then drag food from the counter onto your Pal. Every animal has a favourite food and one it doesn't like.",
    box: FRIDGE,
  },
  {
    room: "bathroom",
    title: "Bath time",
    text: "Tap the bathtub to put your Pal in. Tap a soap on the shelf to pick it, then hold and rub your Pal until it's all soapy. The shower rinses it clean.",
    box: { x: SOAP_SHELF.x - 2, y: SOAP_SHELF.y - 3, w: 24, h: 9 },
  },
  {
    room: "bedroom",
    title: "Sleep and dreams",
    text: "Tap the bed to tuck your Pal in, then tap the lamp to turn off the light. Sleeping gives Energy, and that's when the dreams come.",
    box: BED,
  },
  {
    room: "hallway",
    title: "The visitor book",
    text: "Animals from the Hollow Wood visit your garden. The book on this table shows who came, and gives hints about who is still missing.",
    box: VISITOR_BOOK,
  },
  {
    room: "garden",
    title: "Visitors",
    text: "Visitors wait in the garden. Tap one to chat. Visit with a friend 5 times and they bring you a present!",
  },
  {
    room: "garden",
    title: "Games",
    text: "Play minigames to earn Sparkles and XP. Reach the high scores in Achievements (inside Games) to win free clothes.",
    glow: ['#home-panel [data-open="games-box"]'],
  },
  MAP_STEP,
  QUESTS_STEP,
  PHOTO_STEP,
  MAILBOX_STEP,
  {
    room: "living",
    title: "Shopping",
    text: "Spend Sparkles in the Shop (rooms and furniture) and the Wardrobe (clothes). The player Market is inside the Shop. Skins has your animals, their tricks, and the place to type a secret code from a card.",
    glow: ['#home-panel [data-open="room-box"]', '#home-panel [data-open="wardrobe-box"]', '#home-panel [data-open="skins-box"]'],
  },
  {
    room: "living",
    title: "Have fun!",
    text: "That's it. Tap Help any time to see this again.",
    glow: ["#help-btn"],
  },
];

// for players who turned the tour off before the Map and friends were in it, shown once
const TOUR_NEWS_STEPS = [
  { ...MAP_STEP, title: "Don't miss the Map!" },
  QUESTS_STEP,
  PHOTO_STEP,
  { ...MAILBOX_STEP, text: MAILBOX_STEP.text + " Tap Help any time to see the whole tour again." },
];

let tour = null;
let hiddenGuides = new Set();

function tourActive() {
  return tour !== null;
}

// older versions remembered a finished guide in this browser only, under these keys
function oldGuideKey(guide) {
  return guide === "tour" ? "pocket-pals-tour-done" : "pocket-pals-" + guide;
}

async function loadGuides() {
  try {
    hiddenGuides = new Set(await backend.hiddenGuides());
  } catch (e) {
    // can't tell right now, better not to pop up guides at someone who's seen them
    hiddenGuides = new Set(["tour", ...Object.keys(GAMES).map(gameGuideId)]);
    return;
  }
  for (const guide of ["tour", ...Object.keys(GAMES).map(gameGuideId)]) {
    const key = oldGuideKey(guide);
    if (!localStorage.getItem(key)) continue;
    localStorage.removeItem(key);
    if (!guest) setGuideHidden(guide, true);
  }
}

function setGuideHidden(guide, hide) {
  if (hide) hiddenGuides.add(guide);
  else hiddenGuides.delete(guide);
  backend.setGuideHidden(guide, hide).catch(() => {});
}

// steps: the cards to show, guide: its name for "Don't show this again", onDone: runs at the end
function runGuide(steps, guide, onDone) {
  closeBoxes();
  tour = { steps, step: 0, guide, onDone };
  $("tour-hide").checked = true;
  $("tour").classList.remove("hidden");
  showTourStep();
}

function startTour() {
  if (tour) return;
  runGuide(TOUR_STEPS, "tour", () => goToRoom("living"));
}

function maybeStartTour() {
  if (!hiddenGuides.has("tour")) startTour();
  else if (!hiddenGuides.has("tour-news")) runGuide(TOUR_NEWS_STEPS, "tour-news", () => goToRoom("living"));
}

// how to play a minigame, the first time you play it. The game waits until you're done
function gameGuideId(game) {
  return "howto-" + game;
}

function startGameGuide(game, onDone) {
  if (tour) return;
  runGuide(GAMES[game].guide, gameGuideId(game), onDone);
}

function maybeStartGameGuide(game) {
  if (!hiddenGuides.has(gameGuideId(game))) startGameGuide(game, null);
}

function endTour() {
  const done = tour;
  tour = null;
  const hide = $("tour-hide").checked;
  if (hide !== hiddenGuides.has(done.guide)) setGuideHidden(done.guide, hide);
  // the full tour already has the Map, so the catch-up cards aren't needed
  if (done.guide === "tour" && !hiddenGuides.has("tour-news")) setGuideHidden("tour-news", true);
  if (done.guide === "tour" && !hiddenGuides.has("adventures-news")) setGuideHidden("adventures-news", true);
  $("tour").classList.add("hidden");
  document.querySelectorAll(".tour-glow").forEach(el => el.classList.remove("tour-glow"));
  if (done.onDone) done.onDone();
}

function showTourStep() {
  const step = tour.steps[tour.step];
  if (step.room && room !== step.room) goToRoom(step.room);
  document.querySelectorAll(".tour-glow").forEach(el => el.classList.remove("tour-glow"));
  const glowing = (step.glow || []).map(sel => document.querySelector(sel)).filter(Boolean);
  glowing.forEach(el => el.classList.add("tour-glow"));
  // on big screens the buttons can be below the game, bring them into view
  if (glowing.length) glowing[0].scrollIntoView({ block: "nearest", behavior: "smooth" });
  $("tour-title").textContent = step.title;
  $("tour-text").textContent = step.text;
  $("tour-count").textContent = (tour.step + 1) + " / " + tour.steps.length;
  $("tour-back").disabled = tour.step === 0;
  $("tour-next").textContent = tour.step === tour.steps.length - 1 ? "Let's play!" : "Next";
  // keep the card away from the thing it points at
  const low = step.box && step.box.y + step.box.h / 2 > 36;
  $("tour").classList.toggle("tour-top", !!low);
}

function tourMove(by) {
  const next = tour.step + by;
  if (next >= tour.steps.length) return endTour();
  if (next < 0) return;
  tour.step = next;
  showTourStep();
}

// a blinking frame around the thing the tour talks about
function drawTourHighlight(ctx) {
  if (!tour) return;
  const box = tour.steps[tour.step].box;
  if (!box || Math.floor(performance.now() / 400) % 2) return;
  const color = "#f0d070";
  px(ctx, box.x - 2, box.y - 2, box.w + 4, 1, color);
  px(ctx, box.x - 2, box.y + box.h + 1, box.w + 4, 1, color);
  px(ctx, box.x - 2, box.y - 2, 1, box.h + 4, color);
  px(ctx, box.x + box.w + 1, box.y - 2, 1, box.h + 4, color);
}

// this file loads before game.js, so no $ here yet
document.getElementById("tour-next").onclick = () => tourMove(1);
document.getElementById("tour-back").onclick = () => tourMove(-1);
document.getElementById("tour-skip").onclick = endTour;
document.getElementById("help-btn").onclick = startTour;
document.getElementById("game-help").onclick = () => {
  if (minigame && !minigame.over) startGameGuide(currentGame, null);
};
