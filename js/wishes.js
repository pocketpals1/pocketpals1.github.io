// Your Pal's wishes. Now and then your Pal wants something: go on the swings, eat a carrot,
// play a game, buy a scarf it saw, wear its glasses. A little star bubble shows over its head,
// tap it to see the wish, Go takes you there. When it comes true you get a few Sparkles.
// One wish at a time, a new one a few minutes after the last, up to 5 a day.
// Same numbers and lists as sql/036_pal_wishes.sql, change both!

const WISH_RULES = {
  sparkles: 10,
  perDay: 5,
  // minutes from one wish coming true (or not now) to the next one
  waitMinutes: 8,
  // buy wishes only want things that cost at most this much more than you have
  buyStretch: 80,
};

// "do" wishes are quest ids, so they count the same things and the Go button knows the way.
// Same list as private.wish_does() in SQL
const WISH_DOES = {
  swing: "Can we go on the swings in the park? Pleeease?",
  slide: "I want to whoosh down the big slide in the park!",
  sandbox: "Let's build a sandcastle in the park!",
  ducks: "I miss the ducks in the park. Can we go say hi?",
  icecream: "I really really want an ice cream from the park!",
  fountain: "I want to make a wish at the fountain in the park!",
  kite: "It's a perfect day to fly a kite in the meadow!",
  picnic: "Can we have a picnic in the meadow? I'll bring my tummy!",
  seesaw: "Seesaw! You push, I go up! Let's go to the park!",
  hopscotch: "Let's play hopscotch in the park!",
  trolley: "Can I ride in a trolley at the supermarket? Wheee!",
  photo: "Let's make silly faces in the supermarket photo booth!",
  duckride: "I want a go on the duck ride at the supermarket!",
  cafe: "I'm dreaming of cake at Crumb Café...",
  salon: "Can I get pampered at the pet salon? I want to be fluffy!",
  library: "Will you read me a story at the library?",
  pond: "Let's go to Willow pond!",
  twirl: "I want to twirl at the boutique like a star!",
  tickle: "Tickle me! Tickle me! Hehe!",
  eat_apple: "I'm craving a crunchy apple!",
  eat_carrot: "I want a carrot! Crunch crunch!",
  eat_bread: "Can I have some bread? Just a little bit?",
  eat_berries: "Berries! I want berries!",
  eat_cheese: "Mmm, I keep thinking about cheese...",
  eat_milk: "Can I have a glass of milk?",
  eat_cookie: "Just one cookie? Pretty please?",
  eat_fish: "I smell fish... can I have one?",
  play_snack: "Let's play Snack Catch together!",
  play_bubble: "Can we play Bubble Pop? Pop pop pop!",
  play_fish: "Let's go fishing!",
  play_pairs: "Let's play Lantern Pairs!",
  play_dash: "Garden Dash! I want to run!",
};

// how every animal asks, after the wish
const WISH_ASK = {
  dog: "*wags tail*",
  cat: "...If you want to. I don't mind.",
  raccoon: "I'll be your best friend!",
  snowleopard: "It would make me so happy.",
  redfox: "Go on, you know you want to.",
  monkey: "PLEASE PLEASE PLEASE!",
  waffledeer: "It'd be sweeter than syrup!",
};

const WISH_SLOTS = ["hat", "eyes", "neck", "top"];

// clothes the Pal could wish to buy, same as private.wish_buyable
function wishBuyable(st) {
  const level = levelFromXp(st.pet.xp);
  return Object.keys(ITEMS).filter(id => {
    const i = ITEMS[id];
    return WISH_SLOTS.includes(i.slot) && !i.animal && i.price > 0 && !i.gift && !i.season &&
      (i.minLevel || 0) <= level && i.price <= st.pet.sparkles + WISH_RULES.buyStretch && !st.items.includes(id);
  });
}

// clothes it has, can wear and isn't wearing, same as private.wish_wearable
function wishWearable(st) {
  const on = Object.values(st.pet.outfit);
  return st.items.filter(id => {
    const i = ITEMS[id];
    return i && WISH_SLOTS.includes(i.slot) && (!i.animal || i.animal === st.pet.skin) && !on.includes(id);
  });
}

function wishItemWhere(id) {
  const item = ITEMS[id];
  if (item.marketOnly) return "at the supermarket gift corner";
  if (item.boutique) return "at the boutique";
  return "in the Wardrobe";
}

function wishText(wish, skin) {
  let text;
  if (wish.kind === "do") text = WISH_DOES[wish.target] || "Let's do something fun!";
  else if (wish.kind === "buy") text = "I really really want the " + ITEMS[wish.target].name + "! You can buy it " + wishItemWhere(wish.target) + ". Can I have it?";
  else text = "Can I wear my " + ITEMS[wish.target].name + " today? I feel like it!";
  return text + " " + (WISH_ASK[skin] || "");
}

// the short version, for the hint line and toasts
function wishShort(wish) {
  if (wish.kind === "buy") return "buy the " + ITEMS[wish.target].name + " " + wishItemWhere(wish.target);
  if (wish.kind === "wear") return "put on the " + ITEMS[wish.target].name + " in the Wardrobe";
  const q = QUESTS[wish.target];
  return q ? q.text(1).replace(/^./, c => c.toLowerCase()) : "something fun";
}

function wishIcon(wish) {
  if (wish.kind === "do" && wish.target.startsWith("eat_") && ICONS[wish.target.slice(4)]) return wish.target.slice(4);
  return "wish";
}

// ---------- in the game ----------

// { wish: { kind, target, done } or null, left, next_in, sparkles } from the backend
let wishInfo = null;
let wishGranting = false;

// asks again a moment after something happened, many quick taps make one call
function checkWishSoon() {
  clearTimeout(checkWishSoon.timer);
  checkWishSoon.timer = setTimeout(loadWish, 1400);
}

async function loadWish() {
  if (!state || !state.pet) return;
  let fresh;
  try {
    fresh = await backend.wish();
  } catch (e) {
    return;
  }
  const old = wishInfo && wishInfo.wish;
  wishInfo = fresh;
  clearTimeout(loadWish.timer);
  if (fresh.next_in !== null && fresh.next_in !== undefined) {
    loadWish.timer = setTimeout(loadWish, fresh.next_in * 1000 + 1000);
  }
  const w = fresh.wish;
  if (!w) return;
  if (w.done) return grantWish();
  if ((!old || old.kind !== w.kind || old.target !== w.target) && !tourActive()) {
    toast(state.pet.name + " has a wish! Tap the star over its head");
  }
  if (!$("wish-box").classList.contains("hidden")) fillWishBox();
}

async function grantWish() {
  if (wishGranting) return;
  wishGranting = true;
  const wish = wishInfo.wish;
  const result = await act(() => backend.grantWish());
  wishGranting = false;
  if (!result) {
    setTimeout(loadWish, 3000);
    return;
  }
  wishInfo = result.wish;
  state = result.state;
  refreshPanel();
  questPointerDone(wish.target);
  pal.hop = 0.4;
  for (let i = 0; i < 4; i++) {
    pal.floaters.push({ icon: "heart", x: pal.x + 2 + i * 4, y: pal.y - 2 - i * 2, life: 1.2 + i * 0.2 });
  }
  music.sfx("chime");
  const text = state.pet.name + " is so happy! You got " + result.sparkles + " Sparkles.";
  // don't cover another popup, like a level up
  if ($("popup").classList.contains("hidden")) showPopup("Wish come true!", text, state.pet.skin, "heart");
  else toast("Wish come true! " + text);
  clearTimeout(loadWish.timer);
  if (wishInfo.next_in !== null) loadWish.timer = setTimeout(loadWish, wishInfo.next_in * 1000 + 1000);
}

function wishBubbleAt() {
  return { x: Math.round(pal.x) + 18, y: Math.max(1, Math.round(pal.y) - 17) };
}

// the same bubble as the needs one, with a small icon in the middle
function drawWishBubbleAt(ctx, x, y, icon) {
  const ink = "#241a18";
  px(ctx, x + 1, y, 9, 1, ink);
  px(ctx, x + 1, y + 10, 9, 1, ink);
  px(ctx, x, y + 1, 1, 9, ink);
  px(ctx, x + 10, y + 1, 1, 9, ink);
  px(ctx, x + 1, y + 1, 9, 9, "#f4ecdc");
  px(ctx, x + 1, y + 12, 2, 2, ink);
  px(ctx, x - 1, y + 15, 1, 1, ink);
  drawIcon(ctx, icon, x + 3, y + 3);
}

function wishShowing() {
  return !!(wishInfo && wishInfo.wish && !wishInfo.wish.done && !pal.anim && !roomState.inBed &&
    !outsideAct && !talk && !minigame && !moving && !tourActive());
}

// shows when there's no need bubble, or in between the need bubble's blinks
function drawWishBubble(ctx, needShowing) {
  if (!wishShowing() || needShowing) return;
  const b = wishBubbleAt();
  const bob = Math.floor(performance.now() / 500) % 2;
  drawWishBubbleAt(ctx, b.x, b.y - bob, wishIcon(wishInfo.wish));
}

function wishTap(x, y) {
  if (!wishShowing()) return false;
  const b = wishBubbleAt();
  if (!inBox(x, y, { x: b.x - 3, y: b.y - 4, w: 17, h: 20 })) return false;
  openBox("wish-box");
  fillWishBox();
  return true;
}

function fillWishBox() {
  const pet = state.pet;
  const w = wishInfo && wishInfo.wish;
  const c = $("wish-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawPal(c, pet.skin, 4, 14, "happy", false, pet.outfit, activeDye(pet));
  if (!w) {
    $("wish-title").textContent = pet.name + " is happy";
    $("wish-text").textContent = "No wishes right now. Check back in a little while!";
    $("wish-go").classList.add("hidden");
    $("wish-skip").classList.add("hidden");
    $("wish-prize").textContent = "";
    return;
  }
  drawWishBubbleAt(c, 27, 1, wishIcon(w));
  $("wish-title").textContent = pet.name + " has a wish";
  $("wish-text").textContent = "\u201c" + wishText(w, pet.skin) + "\u201d";
  $("wish-prize").textContent = "Make it come true for " + wishInfo.sparkles + " Sparkles. Wishes left today: " + wishInfo.left + ".";
  $("wish-go").classList.remove("hidden");
  $("wish-skip").classList.remove("hidden");
}

// where to go for a wish: the same as quests for do wishes, the shops for clothes
function goToWish() {
  const w = wishInfo && wishInfo.wish;
  if (!w) return;
  if (w.kind === "do") return goToQuest({ id: w.target, goal: 1 }, "Wish");
  const item = ITEMS[w.target];
  if (w.kind === "buy" && item.boutique) {
    return goToPlace({ room: "boutique", box: () => BOUTIQUE.rack, note: "Tap the clothes rack and buy the " + item.name }, w.target, "Wish");
  }
  if (w.kind === "buy" && item.marketOnly) {
    return goToPlace({ room: "market_gifts", box: () => GIFTS.rack, note: "Tap the clothes rack and buy the " + item.name }, w.target, "Wish");
  }
  openBox("wardrobe-box");
  fillWardrobe();
  const card = document.querySelector('#wardrobe-list [data-item="' + w.target + '"]');
  if (card) {
    card.classList.add("quest-pick");
    card.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}

$("wish-go").onclick = goToWish;
$("wish-skip").onclick = async () => {
  const fresh = await act(() => backend.skipWish());
  if (!fresh) return;
  wishInfo = fresh;
  closeBoxes();
  toast("Okay, maybe later! " + state.pet.name + " will think of something else");
  clearTimeout(loadWish.timer);
  if (fresh.next_in !== null) loadWish.timer = setTimeout(loadWish, fresh.next_in * 1000 + 1000);
};
