const online = CONFIG.mode === "supabase";
const accountBackend = online
  ? new SupabaseBackend(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey)
  : new LocalBackend();
let backend = accountBackend;
let guest = false;
let justJoined = false;

// these need a real account on the server
const ACCOUNT_ONLY = ["market-box", "profile-box", "code-box"];

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const $ = id => document.getElementById(id);

let state = null;
let minigame = null;
let busy = false;
// true while photo mode copies the room without the Pal in it
let photoSnap = false;

// what the Pal is doing on the home screen
const pal = {
  x: 54, y: 44,
  targetX: 54,
  facingLeft: false,
  wanderTimer: 3,
  blinkTimer: 2,
  hop: 0,
  anim: null,       // "feed", "bath", "sleep" or "tickle"
  animTime: 0,
  idleTime: 0,
  floaters: [],
};

function showScreen(id) {
  for (const s of document.querySelectorAll(".screen")) s.classList.add("hidden");
  $(id).classList.remove("hidden");
}

// a bright little bubble that pops up over the game, so you don't miss it
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    el.classList.remove("show");
    el.textContent = "";
  }, 4500);
}

// runs a backend call, stops double clicks and shows errors nicely
async function act(work) {
  if (busy) return null;
  busy = true;
  document.querySelectorAll("#game button").forEach(b => (b.disabled = true));
  const mark = cozyMark(state);
  try {
    const result = await work();
    noticeCozy(mark, result);
    // anything you do might make your Pal's wish come true
    if (wishInfo && wishInfo.wish) checkWishSoon();
    return result;
  } catch (e) {
    toast(e.message);
    if (backend.needsSignIn()) start();
    return null;
  } finally {
    busy = false;
    document.querySelectorAll("#game button").forEach(b => (b.disabled = false));
  }
}

// ---------- starting up ----------

async function start() {
  $("signout-btn").classList.toggle("hidden", !online || guest);
  $("player-name-label").classList.toggle("hidden", !online || guest);
  $("guest-row").classList.toggle("hidden", !online);
  $("guest-note").classList.toggle("hidden", !guest);

  if (backend.needsSignIn()) {
    showScreen("signin");
    return;
  }
  try {
    state = await backend.getState();
  } catch (e) {
    $("signin-msg").textContent = e.message;
    showScreen("signin");
    return;
  }
  if (!state.hasPet) {
    showCreate();
    return;
  }
  showScreen("game");
  goToRoom(room);
  refreshPanel();
  await checkVisitors();

  try {
    const gift = await backend.claimDailyGift();
    if (gift.claimed) {
      state = gift.state;
      refreshPanel();
      const day = ((gift.streak - 1) % 7) + 1;
      let text = "Day " + gift.streak + " in a row! You got " + gift.sparkles + " Sparkles.";
      text += day < 7 ? " Come back tomorrow for a bigger gift (day 7 is a big one!)" : " That's the big one!";
      showPopup("Daily gift!", text, state.pet.skin);
    }
  } catch (e) {
    toast(e.message);
  }
  if (justJoined) {
    justJoined = false;
    const welcome = "Thanks for making an account! Here's a welcome gift of " + RULES.welcomeBonus + " Sparkles.";
    if ($("popup").classList.contains("hidden")) showPopup("Welcome gift!", welcome, state.pet.skin);
    else $("popup-text").textContent += " " + welcome;
  }
  await loadGuides();
  maybeStartTour();
}

async function signInOrUp(isNew) {
  const email = $("email").value.trim();
  const password = $("password").value;
  $("signin-msg").textContent = "";
  try {
    if (isNew) await backend.signUp(email, password);
    else await backend.signIn(email, password);
    start();
  } catch (e) {
    $("signin-msg").textContent = e.message;
  }
}

$("signin-btn").onclick = () => signInOrUp(false);
$("guest-btn").onclick = () => {
  guest = true;
  backend = new LocalBackend(true);
  $("signin-msg").textContent = "";
  start();
};

function leaveGuest() {
  if (!confirm("Your guest Pal won't be saved. Go to sign up?")) return;
  guest = false;
  backend = accountBackend;
  state = null;
  shownLevel = null;
  closeBoxes();
  start();
}
$("guest-signup").onclick = leaveGuest;
$("show-password").onclick = () => {
  const input = $("password");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  $("show-password").textContent = show ? "Hide" : "Show";
  $("show-password").setAttribute("aria-label", show ? "Hide password" : "Show password");
};
$("signup-btn").onclick = () => signInOrUp(true);

let chosenSkin = FREE_SKINS[0];

function skinCard(skinId, locked, picked, onClick) {
  const card = document.createElement("div");
  card.className = "skin-card" + (locked ? " locked" : "") + (picked ? " picked" : "");
  const small = document.createElement("canvas");
  small.width = 28;
  small.height = 26;
  const c = small.getContext("2d");
  drawPal(c, skinId, 4, 9, locked ? "sleep" : "happy");
  if (locked) {
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = "rgba(36, 26, 24, 0.85)";
    c.fillRect(0, 0, 28, 26);
  }
  const label = document.createElement("div");
  label.textContent = locked ? "Secret code" : SKINS[skinId].name;
  card.append(small, label);
  if (!locked) card.onclick = onClick;
  return markNewCard(card, "skin:" + skinId);
}

function showCreate() {
  showScreen("create");
  const box = $("skin-pick");
  box.innerHTML = "";
  for (const id of FREE_SKINS) {
    box.append(skinCard(id, false, id === chosenSkin, () => {
      chosenSkin = id;
      showCreate();
    }));
  }
}

$("create-btn").onclick = async () => {
  const palName = $("pal-name").value.trim();
  const playerName = $("player-name").value.trim() || "Player";
  if (!palName) {
    $("create-msg").textContent = "Give your Pal a name first";
    return;
  }
  try {
    state = await backend.createPal(playerName, palName, chosenSkin);
    justJoined = online && !guest;
    start();
  } catch (e) {
    $("create-msg").textContent = e.message;
  }
};

// ---------- home screen ----------

function currentStats() {
  return decayedStats(state.pet);
}

function mood(stats) {
  const values = NEEDS.map(n => stats[n]);
  if (values.some(v => v < 20)) return "sad";
  if (values.every(v => v > 60)) return "happy";
  return "normal";
}

let shownLevel = null;

function refreshPanel() {
  const pet = state.pet;
  const level = levelFromXp(pet.xp);
  const xpInLevel = pet.xp % RULES.xpPerLevel;
  $("pal-title").textContent = pet.name;
  $("level").textContent = "Level " + level;
  $("xp-fill").style.width = (xpInLevel / RULES.xpPerLevel) * 100 + "%";
  $("xp-text").textContent = xpInLevel + " / " + RULES.xpPerLevel + " XP";

  if (shownLevel !== null && level > shownLevel) showLevelUp(shownLevel, level);
  shownLevel = level;
  $("sparkles").textContent = pet.sparkles + " Sparkles";
  // shows the special currency of the animal you're playing with
  const shop = SPECIAL_SHOPS[pet.skin];
  $("special-money").textContent = shop ? (state.wallets[pet.skin] || 0) + " " + shop.currency : "";
  refreshBars();
  clearTimeout(refreshPanel.questTimer);
  refreshPanel.questTimer = setTimeout(loadQuests, 1200);
  noticeNewThings();
  // wishes.js loads after this file, a fast start can get here before it
  if (typeof checkWishSoon === "function") checkWishSoon();
  if (typeof goalChanged === "function") goalChanged();
}

// achievements for baths, naps, foods and games come with the state, show the new ones
let knownMilestones = null;
function checkMilestones() {
  const done = state.milestones || [];
  if (knownMilestones) {
    const fresh = done.filter(id => !knownMilestones.includes(id)).map(id => MILESTONES.find(m => m.id === id)).filter(Boolean);
    if (fresh.length) {
      const names = fresh.map(m => m.name).join(", ");
      const sparkles = fresh.reduce((sum, m) => sum + m.sparkles, 0);
      showPopup("Achievement: " + names + "!", "You got " + sparkles + " Sparkles. See them all in Games, under Achievements.", state.pet.skin);
      music.sfx("chime");
    }
  }
  knownMilestones = [...done];
}

function refreshBars() {
  if (!state || !state.pet) return;
  checkMilestones();
  const stats = currentStats();
  for (const need of NEEDS) {
    const bar = $("bar-" + need);
    bar.style.width = Math.round(stats[need]) + "%";
    bar.classList.toggle("low", stats[need] < 25);
  }
  refreshWarmth();
}

// no bar for warmth, just a little message when your Pal gets cold, too warm or comfy again
let warmthZone = null;

function refreshWarmth() {
  const w = currentWarmth(state.pet);
  const zone = w < WARMTH.comfyLow ? "cold" : w > WARMTH.comfyHigh ? "hot" : "comfy";
  if (zone === warmthZone) return;
  // wait until any other message is gone
  if ($("toast").textContent) return;
  const name = state.pet.name;
  if (zone === "cold") toast("Brr! " + name + " is getting cold. A scarf, the fireplace or hot cocoa will help.");
  if (zone === "hot") toast("Phew! " + name + " is getting too warm. Shade, a fan or ice cream will help.");
  if (zone === "comfy" && warmthZone) toast(name + " feels comfy again.");
  warmthZone = zone;
}

// the bonus for getting your Pal comfy again, the database counts it so we just compare
function cozyMark(s) {
  return s && s.pet ? (s.pet.cozyOn || "") + "/" + (s.pet.cozyCount || 0) : null;
}

function noticeCozy(mark, result) {
  const fresh = result && (result.pet ? result : result.state);
  if (!mark || !fresh || !fresh.pet || !fresh.pet.cozyCount || cozyMark(fresh) === mark) return;
  pal.floaters.push({ icon: "heart", x: pal.x + 8, y: pal.y - 4, life: 1.4 });
  warmthZone = "comfy";
  setTimeout(() => {
    toast(fresh.pet.name + " feels comfy again! +" + WARMTH.bonusSparkles + " Sparkles");
    music.sfx("chime");
  }, 1600);
}

// the fireplace warms, closing the curtains on a hot day gives shade
async function warmUpBy(source) {
  if (!state || !state.pet || busy) return;
  const w = currentWarmth(state.pet);
  if (warmedBy(w, WARMTH[source]) === w) return;
  if (source === "shade" && feelNow() !== "hot") return;
  const result = await act(() => backend.warmUp(source));
  if (!result) return;
  state = result.state;
  refreshPanel();
  const name = state.pet.name;
  if (result.warmed && isComfy(currentWarmth(state.pet))) warmthZone = "comfy";
  if (result.warmed) toast(source === "fire" ? name + " warms up by the fire." : name + " cools down in the shade.");
  else toast(source === "fire" ? "The fire needs a little while before it warms " + name + " again."
                               : "The shade needs a little while before it cools " + name + " again.");
}

function startAnim(name, seconds) {
  pal.anim = name;
  pal.animTime = seconds;
  pal.idleTime = 0;
}

// ---------- rooms ----------

let room = "living";
const roomState = {
  dragging: null,   // the snack you are holding in the kitchen
  scrub: 0,         // 0 to 100, how soapy your Pal is
  rinse: 0,         // seconds of shower left
  suds: [],
  inBed: false,
  lightsOff: false,
  dream: null,      // what your Pal dreams about while it sleeps
};

const SOAP_KEY = "pocket-pals-soap";

function ownedSoaps() {
  return Object.keys(SOAPS).filter(id => isFreeItem(id) || state.items.includes(id));
}

function pickedSoap() {
  const id = localStorage.getItem(SOAP_KEY);
  return ownedSoaps().includes(id) ? id : "soap_plain";
}

function goToRoom(id) {
  if (pal.anim || busy || talk) return;
  if (moving) finishMoving();
  room = id;
  Object.assign(pal, ROOM_START[id]);
  pal.targetX = pal.x;
  pal.idleTime = 0;
  pal.floaters = [];
  Object.assign(roomState, {
    dragging: null, scrub: 0, rinse: 0, suds: [], inBed: false, inTub: false, onCouch: false, lightsOff: false, ballX: 30, ballSpeed: 0, dream: null,
  });
  if (id === "garden") checkVisitors();
  outsideAct = null;
  if (music.ctx) music.start(placeTune());
  const order = roomOrder(id);
  const index = order.indexOf(id);
  $("room-name").textContent = ROOMS[id].name;
  $("prev-room").disabled = index <= 0;
  $("next-room").disabled = index === order.length - 1 && (!!PLACES[id] || !lockedRooms().length);
  $("hint").textContent = ROOMS[id].hint;
  roomVisited(id);
  if (!$("room-box").classList.contains("hidden")) fillRoom();
}

function walk(step) {
  if (outsideBusy()) return;
  const order = roomOrder(room);
  const index = order.indexOf(room) + step;
  // past the last room of the house are the rooms you can still unlock
  if (index === order.length && !PLACES[room] && lockedRooms().length) return openBox("premium-box");
  if (index >= 0 && index < order.length) goToRoom(order[index]);
}

$("prev-room").onclick = () => walk(-1);
$("next-room").onclick = () => walk(1);

function overPal(x, y) {
  const s = hitSlop();
  return x > pal.x - s && x < pal.x + 20 + s && y > pal.y - 6 - s && y < pal.y + 16 + s;
}

async function tickle() {
  if (busy || pal.anim) return;
  pal.hop = 0.4;
  pal.idleTime = 0;
  pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  secretTickle();
  const result = await act(() => backend.care("tickle"));
  if (result) {
    state = result;
    refreshBars();
  }
}

async function feed(food) {
  const hungry = needsCare(decayedStats(state.pet), "hunger");
  const result = await act(() => backend.feed(food));
  if (!result) return;
  state = result;
  pal.food = food;
  startAnim("feed", 1.5);
  refreshPanel();
  const taste = foodEffect(food, state.pet.skin).taste;
  const name = state.pet.name;
  if (taste === "likes") {
    toast(name + " loves " + food + "! Extra fun.");
    for (let i = 0; i < 3; i++) pal.floaters.push({ icon: "heart", x: pal.x + 4 + i * 6, y: pal.y - 4 - i * 2, life: 1.2 });
  } else if (taste === "dislikes") {
    toast(name + " pulls a face. It doesn't like " + food + " much.");
    pal.yuck = 1.5;
  } else if (!hungry) {
    toast(name + " isn't really hungry, so no XP for this snack.");
  }
  if (!state.pet.pantry[food]) toast("That was the last " + food + ". Tap the fridge to buy more.");
  if ($("fridge-box").classList.contains("hidden") === false) fillFridge();
}

// a couch placed in this room, with where it stands
function couchHere() {
  const decor = decorFor(state.pet, room);
  const spots = spotsFor(state.pet, room);
  for (let i = 0; i < spots.length; i++) {
    const f = FURNITURE[decor.spots[i]];
    if (f && f.couch) {
      const w = f.rows[0].length;
      return { x: spots[i].x - Math.floor(w / 2), y: spots[i].y - f.rows.length, w, h: f.rows.length, spot: spots[i] };
    }
  }
  return null;
}

// tap the couch to sit down, tap your Pal to hop off again
function tapCouch(x, y) {
  if (pal.anim || busy) return false;
  const c = couchHere();
  if (!c) return false;
  if (roomState.onCouch && overPal(x, y)) {
    roomState.onCouch = false;
    Object.assign(pal, ROOM_START[room]);
    pal.targetX = pal.x;
    pal.hop = 0.4;
    return true;
  }
  if (!roomState.onCouch && inBox(x, y, c) && !overPal(x, y)) {
    roomState.onCouch = true;
    pal.x = c.spot.x - 10;
    pal.y = c.y - 9;
    pal.targetX = pal.x;
    pal.facingLeft = false;
    pal.hop = 0.4;
    music.sfx("pop");
    toast(state.pet.name + " sinks into the comfy couch. Tap your Pal to hop off.");
    return true;
  }
  return false;
}

function climbIntoTub() {
  if (pal.anim || busy) return;
  roomState.inTub = true;
  Object.assign(pal, PAL_IN_TUB);
  pal.facingLeft = false;
  pal.hop = 0.4;
  music.sfx("pop");
  toast("Splash! Now rub your Pal to make it soapy.");
}

async function finishBath() {
  const soap = pickedSoap();
  const dirty = needsCare(decayedStats(state.pet), "clean");
  const result = await act(() => backend.care("bath", soap));
  roomState.scrub = 0;
  roomState.suds = [];
  // all clean, hop out of the tub
  roomState.inTub = false;
  Object.assign(pal, ROOM_START.bathroom);
  pal.facingLeft = true;
  if (!result) return;
  state = result;
  pal.hop = 0.4;
  pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  toast(dirty ? SOAPS[soap].reaction : state.pet.name + " was already clean, so no XP this time.");
  refreshPanel();
}

async function toggleLamp() {
  roomState.lightsOff = !roomState.lightsOff;
  if (!roomState.lightsOff) {
    pal.anim = null;
    return;
  }
  if (!roomState.inBed) {
    toast("Your Pal can't sleep standing up. Tap the bed first!");
    return;
  }
  const skin = state.pet.skin;
  const pagesBefore = state.pet.pages[skin] || 0;
  const tired = needsCare(decayedStats(state.pet), "energy");
  const result = await act(() => backend.care("sleep"));
  if (!result) {
    roomState.lightsOff = false;
    return;
  }
  state = result;
  startAnim("sleep", 9999);
  refreshPanel();

  const page = state.pet.pages[skin] || 0;
  if (page > pagesBefore) {
    roomState.dream = { animal: skin, everyday: false, started: performance.now() };
    setTimeout(() => showDreamPopup(skin, page), 4000);
  } else {
    roomState.dream = { animal: skin, everyday: true, started: performance.now() };
    const what = EVERYDAY_DREAMS[Math.floor(Math.random() * EVERYDAY_DREAMS.length)];
    toast(state.pet.name + " is dreaming about " + what + "." + (tired ? "" : " Not very tired though, so no XP."));
  }
}

function showDreamPopup(animal, page) {
  showPopup("A dream from the Hollow Wood!",
    STORIES[animal][page - 1] + " (New page in the Scrapbook, page " + page + " of " + STORY_LEVELS.length + ")",
    animal);
  const c = $("popup-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawDreamScene(c, 8, 9, animal, false, 0.5);
}

// ---------- garden visitors ----------

async function checkVisitors() {
  try {
    state = await backend.checkVisitors(isNight());
  } catch (e) {
    toast(e.message);
  }
  checkVisitors.last = performance.now();
}

// talking with a visitor: your Pal and the visitor take turns, sometimes you pick what to say
let talk = null;

async function greetVisitor(id) {
  if (talk) return;
  const result = await act(() => backend.greetVisitor(id));
  if (!result) return;
  state = result.state;
  refreshPanel();
  const t = TALKS[id];
  let lines;
  const again = !result.first && !(result.gift && t.gift);
  if (result.first) lines = [...t.first];
  else if (result.gift && t.gift) lines = [...t.gift];
  else lines = visitAgainLines(id);
  // grumpy visitors always say so first, good friends only sometimes so it doesn't get old
  const mood = friendMood(friendshipWith(id));
  if (mood && again && (mood === "grumpy" || Math.random() < 0.4)) lines[0] = { v: VISITOR_MOODS[id][mood] };
  else if (mood && !again) lines.unshift({ v: VISITOR_MOODS[id][mood] });
  lines.push({ choose: "goodbye" });
  talk = { id, lines, step: 0, result, speaker: "v", choosing: false, log: [], answer: null };
  showTalkLine();
}

function pickOne(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// which topic each visitor talked about last, so the next chat is a different one
const lastTopics = {};

// a chat with a visitor you already know: a hello that fits the weather, the time or how well you know
// each other, sometimes how your Pal feels, then a topic that wasn't the last one
function visitAgainLines(id) {
  const extra = VISITOR_EXTRA[id];
  const t = TALKS[id];
  if (!extra) return [...pickOne(t.chats)];
  const lines = [];

  const visits = (state.pet.visitors && state.pet.visitors[id]) || 0;
  const hellos = [...extra.hello[visits >= 10 ? "old" : visits >= 5 ? "regular" : "new"]];
  const weather = extra.weather[weatherNow()];
  if (weather) hellos.push(weather);
  const hour = currentHour();
  if (isNight()) hellos.push(extra.time.night);
  else if (hour >= 5 && hour < 11) hellos.push(extra.time.morning);
  lines.push({ v: pickOne(hellos) });
  lines.push({ p: pickOne(PAL_HELLOS[state.pet.skin] || PAL_HELLOS.dog) });

  const stats = currentStats();
  const feeling = stats.hunger < 35 ? "hungry" : stats.energy < 35 ? "tired" : stats.fun < 35 ? "bored" : null;
  if (feeling && Math.random() < 0.6) {
    lines.push({ p: pickOne(PAL_FEELINGS[feeling]) }, { v: extra.care });
  }

  const topics = [...t.chats, ...extra.chats];
  if (extra.friendChat && friendshipWith(id) >= RULES.visitorAnswers.friendAt) topics.push(extra.friendChat);
  const fresh = topics.filter(topic => topic !== lastTopics[id]);
  const topic = pickOne(fresh.length ? fresh : topics);
  lastTopics[id] = topic;
  return lines.concat(topic);
}

function talkText(text) {
  const voice = PAL_VOICE[state.pet.skin];
  const short = talk && VISITOR_EXTRA[talk.id] ? VISITOR_EXTRA[talk.id].short : "friend";
  return text.replace("{greet}", voice.greet).replace("{happy}", voice.happy)
    .replaceAll("{name}", state.pet.name).replaceAll("{short}", short);
}

function showTalkLine() {
  const line = talk.lines[talk.step];
  if (!line) {
    endTalk();
    return;
  }
  $("talk").classList.remove("hidden");
  const choices = $("talk-choices");
  choices.innerHTML = "";
  $("talk-text").className = "";
  talk.choosing = !!line.choose;
  if (line.choose === "goodbye") {
    showGoodbyeChoice();
    return;
  }
  if (talk.folk && folkLine(line)) return;
  if (line.choose) {
    talk.speaker = "p";
    $("talk-name").textContent = state.pet.name;
    $("talk-text").textContent = line.ask || "What should " + state.pet.name + " say?";
    for (const option of line.choose) {
      const b = document.createElement("button");
      b.className = "light";
      b.textContent = option.p;
      b.onclick = e => {
        e.stopPropagation();
        if (option.do) option.do(talk);
        const said = option.say === undefined ? option.p : option.say;
        talk.lines.splice(talk.step + 1, 0, ...(said ? [{ p: said }] : []), ...(option.then || [{ v: option.v }]));
        talk.step++;
        showTalkLine();
      };
      choices.append(b);
    }
    return;
  }
  talk.speaker = line.v ? "v" : "p";
  talk.started = performance.now();
  const said = talk.folk ? folkText(line.v || line.p) : talkText(line.v || line.p);
  $("talk-name").textContent = !line.v ? state.pet.name : talk.folk ? folkName(talk.id) : VISITORS[talk.id].name;
  $("talk-text").textContent = said;
  if (talk.folk) $("talk-text").className = folkVoice(line);
  talk.log.push({ who: talk.speaker, text: said });
  const more = document.createElement("span");
  more.className = "small";
  more.textContent = "tap to go on";
  choices.append(more);
  music.sfx("tick");
}

function friendshipWith(id) {
  return (state.pet.friends && state.pet.friends[id]) || 0;
}

function showGoodbyeChoice() {
  const choices = $("talk-choices");
  talk.speaker = "p";
  $("talk-name").textContent = state.pet.name;
  $("talk-text").textContent = "How should " + state.pet.name + " say goodbye?";
  const extra = VISITOR_EXTRA[talk.id];
  for (const option of GOODBYES) {
    let words = option.p;
    if (GOODBYE_WORDS[option.id]) words = talkText(pickOne(GOODBYE_WORDS[option.id]));
    if (option.id === "kind" && extra && Math.random() < 0.35) words = extra.ask;
    const answers = [VISITOR_MOODS[talk.id][option.id], ...((extra && extra.bye[option.id]) || [])];
    const b = document.createElement("button");
    b.className = "light";
    b.textContent = words;
    const cost = -RULES.visitorAnswers[option.id].sparkles;
    if (cost > 0 && state.pet.sparkles < cost) b.disabled = true;
    b.onclick = e => {
      e.stopPropagation();
      talk.answer = option.id;
      talk.lines.splice(talk.step + 1, 0, { p: words }, { v: pickOne(answers) });
      talk.step++;
      showTalkLine();
    };
    choices.append(b);
  }
}

function nextTalk() {
  if (!talk || talk.choosing) return;
  talk.step++;
  showTalkLine();
}

$("talk").onclick = nextTalk;

async function endTalk() {
  $("talk").classList.add("hidden");
  if (talk.folk) {
    const t = talk;
    talk = null;
    endFolkTalk(t);
    return;
  }
  const { id, result, answer, log } = talk;
  talk = null;
  let said = null;
  if (answer) {
    said = await act(() => backend.endChat(id, answer, log));
    if (said) {
      state = said.state;
      refreshPanel();
    }
  }
  const v = VISITORS[id];
  pal.hop = 0.4;
  pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  const potion = said && said.potion ? " " + v.name + " also left you a " + POTIONS[said.potion].name +
    ". It's on the potion shelf in the bedroom." : "";
  if (result.gift) {
    const gift = ITEMS[result.gift];
    const where = gift.slot === "soap" ? "It's on the bathroom shelf now." : "Put it in the garden with the Shop button.";
    showVisitorPopup("A present!", v.name + " came " + VISITS_FOR_GIFT + " times and gave you a " + gift.name + ". " + where + potion, id);
  } else if (result.first) {
    showVisitorPopup("New visitor!", v.name + " came to say hi and left " + v.souvenir + ". It's in the Visitor book now." +
      (result.tierDone ? " You met every " + VISITOR_TIERS[v.tier].name.toLowerCase() + " visitor! +50 Sparkles." : "") + potion, id);
  } else if (potion) {
    showVisitorPopup("A potion!", v.name + " waves goodbye and leaves a " + POTIONS[said.potion].name +
      " for you. It's on the potion shelf in the bedroom.", id);
  } else {
    const total = result.sparkles + (said ? said.sparkles : 0);
    toast(v.name + " waves goodbye. " + (total >= 0 ? "+" : "") + total + " Sparkles" + friendshipNote(said));
  }
  if (said && said.change < 0) pal.yuck = 1;
}

function friendshipNote(said) {
  if (!said || !said.change) return "";
  return said.change > 0 ? ". You're better friends now!" : ". They look a bit sad.";
}

function showVisitorPopup(title, text, id) {
  showPopup(title, text, state.pet.skin);
  const c = $("popup-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawPal(c, state.pet.skin, 2, 12, "happy", false, state.pet.outfit, activeDye());
  drawVisitor(c, id, 26, 20 - VISITORS[id].rows.length, false);
}

function roomPointerDown(x, y) {
  pal.idleTime = 0;
  if (moving) return movePointerDown(x, y);
  if (tapSurprise(x, y)) return;
  if (lostTap(x, y) || rareTap(x, y)) return;
  if (PLACES[room]) return placePointerDown(x, y);
  if (y > 28 && y < 44 && (x < 8 || x > 120)) {
    walk(x < 8 ? -1 : 1);
    return;
  }
  const lamp = CEILING_LAMPS[room];
  if (lamp && inBox(x, y, lamp)) {
    toggleCeilingLamp(room);
    return;
  }
  if (room === "garden") {
    secretMoonTap(x, y);
    const t = performance.now() / 1000;
    for (const [i, id] of state.pet.waiting.entries()) {
      const box = visitorSpot(id, i, t);
      if (inBox(x, y, { x: box.x - 2, y: box.y - 2, w: box.w + 4, h: box.h + 4 })) {
        greetVisitor(id);
        return;
      }
    }
  }
  if (room === "kitchen" && inBox(x, y, FRIDGE)) return openBox("fridge-box");
  if (room === "hallway" && inBox(x, y, VISITOR_BOOK)) return openBox("visitors-box");
  if (room === "living" && inBox(x, y, SCRAPBOOK_SHELF)) return openBox("scrapbook-box");
  if (room === "bedroom" && inBox(x, y, POTION_SHELF)) return openBox("potion-box");
  if (room === "bathroom" && y >= SOAP_SHELF.y - 3 && y < SOAP_SHELF.y + 6 &&
      x >= SOAP_SHELF.x - 1 && x < SOAP_SHELF.x + Object.keys(SOAPS).length * SOAP_SHELF.step) {
    return openBox("soap-box");
  }
  if (tapCouch(x, y)) return;
  if (!(room === "bathroom" && overPal(x, y)) && tapProp(room, x, y)) return;
  if (room === "garden" && Math.abs(x - (roomState.ballX + 2)) < 5 && y > 54 && y < 64) {
    roomState.ballSpeed = (x < pal.x + 10 ? -1 : 1) * (50 + Math.random() * 30);
    if (Math.abs(x - (pal.x + 10)) < 12) roomState.ballSpeed *= -1;
    return;
  }
  if (room === "garden" && tapGarden(x, y)) return;
  if (tapFireworkSky(x, y)) return;
  if (room === "living" || room === "garden" || room === "hallway" || PREMIUM[room]) {
    if (overPal(x, y)) tickle();
  } else if (room === "kitchen") {
    if (pal.anim) return;
    // with a finger the spots overlap a bit, so take the closest food
    const s = hitSlop();
    let best = null;
    for (const f of KITCHEN_FOODS) {
      if (!(state.pet.pantry[f.food] > 0)) continue;
      if (x >= f.x - 1 - s && x < f.x + 6 + s && y >= f.y - 1 - s && y < f.y + 6 + s) {
        const d = Math.abs(x - (f.x + 2.5));
        if (!best || d < best.d) best = { f, d };
      }
    }
    if (best) roomState.dragging = { food: best.f.food, x: x - 2, y: y - 2 - dragLift() };
  } else if (room === "bathroom") {
    if (!roomState.inTub) {
      if (inBox(x, y, TUB) || overPal(x, y)) climbIntoTub();
      return;
    }
    roomPointerMove(x, y, true);
  } else if (room === "bedroom") {
    if (inBox(x, y, LAMP)) toggleLamp();
    else if (!roomState.inBed && inBox(x, y, BED)) {
      roomState.inBed = true;
      Object.assign(pal, PAL_IN_BED);
      pal.facingLeft = false;
    } else if (roomState.inBed && !roomState.lightsOff && overPal(x, y)) {
      roomState.inBed = false;
      Object.assign(pal, ROOM_START.bedroom);
      pal.hop = 0.4;
    }
  }
}

function roomPointerMove(x, y, pressed) {
  if (moving) return movePointerMove(x, y);
  if (room === "kitchen" && roomState.dragging) {
    roomState.dragging.x = x - 2;
    roomState.dragging.y = y - 2 - dragLift();
  }
  if (room === "bathroom" && roomState.inTub && pressed && roomState.rinse <= 0 && overPal(x, y) && !busy) {
    const last = roomState.lastRub;
    if (last) roomState.scrub += Math.min(4, Math.hypot(x - last.x, y - last.y)) * 0.8;
    roomState.lastRub = { x, y };
    if (Math.random() < 0.3 && roomState.suds.length < 30) {
      roomState.suds.push({ x: x - pal.x - 2, y: y - pal.y - 2 });
    }
    if (roomState.scrub >= 100) roomState.rinse = 1.5;
  }
}

function roomPointerUp(x, y) {
  if (moving) return movePointerUp();
  roomState.lastRub = null;
  const d = roomState.dragging;
  if (room === "kitchen" && d) {
    roomState.dragging = null;
    if (overPal(d.x + 2, d.y + 2)) feed(d.food);
  }
}

function updateHome(dt) {
  pal.idleTime += dt;
  pal.blinkTimer -= dt;
  if (pal.blinkTimer < -0.15) pal.blinkTimer = 2 + Math.random() * 3;
  if (pal.hop > 0) pal.hop -= dt;
  if (pal.yuck > 0) pal.yuck -= dt;
  updateProps(dt);
  updateSurprise(dt);
  if (room === "garden" && !busy && performance.now() - (checkVisitors.last || 0) > 60000) checkVisitors();
  updatePremium(dt);
  if (PLACES[room] || outsideAct) updatePlace(dt);
  if (!pal.anim && currentWarmth(state.pet) > 80 && Math.random() < dt * 0.6) {
    pal.floaters.push({ icon: "drop", x: pal.x + 3 + Math.random() * 12, y: pal.y + 2, life: 0.6, fall: true });
  }

  if (pal.anim) {
    pal.animTime -= dt;
    if (pal.anim === "sleep" && Math.random() < dt * 1.5) {
      pal.floaters.push({ icon: "zzz", x: pal.x + 16, y: pal.y - 2, life: 1.5 });
    }
    if (pal.animTime <= 0) pal.anim = null;
  } else if (room === "garden") {
    // the ball rolls and slows down, your Pal runs after it
    roomState.ballX += roomState.ballSpeed * dt;
    roomState.ballSpeed *= Math.pow(0.4, dt);
    if (roomState.ballX < 8 || roomState.ballX > 115) {
      roomState.ballX = clamp(roomState.ballX, 8, 115);
      roomState.ballSpeed *= -1;
    }
    const diff = roomState.ballX - 8 - pal.x;
    if (Math.abs(diff) > 3) {
      pal.x += Math.sign(diff) * 22 * dt;
      pal.facingLeft = diff < 0;
      pal.idleTime = 0;
    } else if (Math.abs(roomState.ballSpeed) > 20) {
      roomState.ballSpeed *= -0.8;
      tickle();
    }
  } else if (room === "living" && pal.idleTime < 30 && !roomState.onCouch) {
    // wander around the room now and then
    pal.wanderTimer -= dt;
    if (pal.wanderTimer <= 0) {
      pal.wanderTimer = 3 + Math.random() * 4;
      pal.targetX = 20 + Math.random() * 70;
    }
    const diff = pal.targetX - pal.x;
    if (Math.abs(diff) > 1) {
      pal.x += Math.sign(diff) * 12 * dt;
      pal.facingLeft = diff < 0;
    }
  } else if (pal.idleTime >= 30 && Math.random() < dt * 0.7) {
    pal.floaters.push({ icon: "zzz", x: pal.x + 16, y: pal.y - 2, life: 1.5 });
  }

  if (roomState.rinse > 0) {
    roomState.rinse -= dt;
    if (Math.random() < dt * 20) {
      pal.floaters.push({ icon: "drop", x: 59 + Math.random() * 13, y: 10, life: 0.8, fall: true });
    }
    if (roomState.rinse <= 0) finishBath();
  }

  for (const f of pal.floaters) {
    f.y += (f.fall ? 40 : -10) * dt;
    f.life -= dt;
  }
  pal.floaters = pal.floaters.filter(f => f.life > 0);
}

function needBubbleIcon(stats) {
  const icons = { hunger: "hungry", energy: "sleepy", fun: "bored", clean: "dirty" };
  let lowest = null;
  for (const need of NEEDS) {
    if (stats[need] < 35 && (!lowest || stats[need] < stats[lowest])) lowest = need;
  }
  if (lowest) return icons[lowest];
  const w = currentWarmth(state.pet);
  if (w < WARMTH.comfyLow) return "cold";
  if (w > WARMTH.comfyHigh) return "hot";
  return null;
}

function drawHome() {
  const pet = state.pet;
  const stats = currentStats();

  const decor = decorFor(pet, room);
  const place = PLACES[room];
  if (place) drawPlace(ctx);
  if (room === "garden") {
    drawGarden(ctx, roomState.ballX);
    drawGardenLights(ctx);
    drawWeatherGround(ctx);
    drawMailbox(ctx, hasNewMail() || hasNewVersion(), hasNewVersion());
  }
  if (room === "hallway") drawHallway(ctx, decor);
  if (room === "living") {
    const book = pet.book;
    drawLiving(ctx, { ...decor, cover: ITEMS[book.cover].color, bookmark: ITEMS[book.bookmark].color });
  }
  if (room === "kitchen") drawKitchen(ctx, decor, roomState.dragging && roomState.dragging.food, pet.pantry);
  if (room === "bathroom") drawBathroom(ctx, decor, ownedSoaps(), pickedSoap());
  if (PREMIUM[room] && !place) drawPremiumRoom(ctx, room, decor);
  if (room === "bedroom") {
    drawBedroom(ctx, decor, roomState.lightsOff);
    drawPotionShelf(ctx, pet.potions || {});
  }
  if (!place) {
    drawCurtains(ctx, room, decor);
    drawProps(ctx, room);
    drawCeilingLamp(ctx, room);
    drawFurniture(ctx, room, decor, spotsFor(pet, room));
    drawMoveHandles(ctx);
  }
  if (isOutdoorRoom(room)) {
    rememberSky(ctx, room);
    drawWeatherLook(ctx, room);
    skyAfterWeather(ctx);
  }

  const t = performance.now() / 1000;
  if (room === "garden") {
    pet.waiting.forEach((id, i) => {
      const spot = visitorSpot(id, i, t);
      if (id === "fireflies" && Math.floor(t * 3) % 2) return;
      drawVisitor(ctx, id, spot.x, spot.y, false);
    });
  }

  let face = mood(stats);
  if (pal.blinkTimer < 0) face = "blink";
  if (pal.idleTime >= 30) face = "sleep";
  if (pal.hop > 0 || roomState.scrub > 0) face = "happy";
  if (pal.anim === "sleep") face = "sleep";
  if (pal.anim === "feed") face = Math.floor(pal.animTime * 6) % 2 ? "eat" : "yum";
  if (pal.yuck > 0 && !pal.anim) face = "sad";

  const breathe = pal.anim === "sleep" ? 0 : Math.floor(performance.now() / 600) % 2;
  const hopY = pal.hop > 0 ? Math.round(Math.sin((pal.hop / 0.4) * Math.PI) * 5) : 0;
  const y = pal.y + breathe - hopY;
  // a cold Pal shivers a little
  const shiver = !pal.anim && !roomState.inBed && currentWarmth(pet) < 20 ? Math.floor(performance.now() / 90) % 2 : 0;
  if (!photoSnap) drawHomePal(ctx, pet, pal.x + shiver, y, face);

  if (pal.anim === "feed" && pal.animTime > 0.5 && !photoSnap) drawIcon(ctx, pal.food, pal.x + 8, y + 12);
  if (room === "kitchen") drawKitchenCounts(ctx, roomState.dragging && roomState.dragging.food, pet.pantry);
  const soapColor = SOAPS[pickedSoap()].color;
  for (const s of photoSnap ? [] : roomState.suds) {
    px(ctx, pal.x + s.x, y + s.y, 3, 3, soapColor);
    px(ctx, pal.x + s.x, y + s.y, 1, 1, "#f4ead8");
  }
  if (room === "bathroom") drawTubFront(ctx);
  if (PREMIUM[room] && !place) drawPremiumFront(ctx);
  if (room === "bedroom" && roomState.inBed) drawBlanket(ctx);
  if (room === "garden") {
    pet.garden.forEach((plot, i) => drawPlot(ctx, i, plot));
    drawCan(ctx, bestCan(state), CAN_SPOT.x, CAN_SPOT.y);
    drawRareGarden(ctx);
    drawWeather(ctx, { x: 0, y: 0, w: 128, h: 72 });
  }

  if (place) drawPlaceFront(ctx);
  // the park and the pond get dark at night like the garden, the shops always have their lights on
  if (isOutdoorRoom(room)) skyBeforeNight(ctx);
  if (place && place.outdoor) drawDarkness(ctx, "garden", place.lights || []);
  else if (!place) drawDarkness(ctx, room, roomLights(room, decor, room === "bedroom" && !roomState.lightsOff));
  if (room === "garden") {
    drawGardenStars(ctx);
    // fireflies glow in the dark
    const i = pet.waiting.indexOf("fireflies");
    if (i >= 0 && isNight() && Math.floor(t * 3) % 2 === 0) {
      const spot = visitorSpot("fireflies", i, t);
      drawVisitor(ctx, "fireflies", spot.x, spot.y, false);
    }
  }
  if (isOutdoorRoom(room)) drawFireworks(ctx, room);

  if (photoSnap) return;

  if (pal.anim === "sleep" && roomState.dream) {
    const d = roomState.dream;
    const bx = pal.x - 30;
    const by = pal.y - 24;
    px(ctx, bx, by, 28, 20, "#efe4d0");
    px(ctx, bx + 1, by + 1, 26, 18, "#241a18");
    drawDreamScene(ctx, bx + 2, by + 2, d.animal, d.everyday, (performance.now() - d.started) / 1000);
    px(ctx, bx + 26, by + 21, 2, 2, "#efe4d0");
    px(ctx, bx + 29, by + 24, 1, 1, "#efe4d0");
  }

  for (const f of pal.floaters) drawIcon(ctx, f.icon, f.x, f.y);

  if (room === "bathroom" && roomState.scrub > 0 && roomState.rinse <= 0) {
    px(ctx, 44, 64, 40, 4, "#241a18");
    px(ctx, 45, 65, Math.min(38, (roomState.scrub / 100) * 38), 2, soapColor);
  }

  if (roomState.dragging) drawIcon(ctx, roomState.dragging.food, roomState.dragging.x, roomState.dragging.y);
  if (talk) {
    drawTalkScene();
    return;
  }
  drawSurprise(ctx);
  drawRoomArrows(ctx, roomOrder(room).indexOf(room), roomOrder(room).length);
  drawLockedRoomArrow(ctx);
  drawHotspotHints(ctx);
  drawHelpBubble(ctx);
  drawLost(ctx);
  drawQuestPointer(ctx);
  drawTourHighlight(ctx);

  const need = needBubbleIcon(stats);
  const needShowing = need && !pal.anim && !roomState.inBed && Math.floor(performance.now() / 1500) % 2 === 0;
  if (needShowing) drawBubble(ctx, pal.x + 18, pal.y - 17, need);
  drawWishBubble(ctx, needShowing);
}

// big Pal on the left, big visitor on the right. Whoever talks bounces a little
function drawTalkScene() {
  grabFolkFace(ctx);
  ctx.fillStyle = "rgba(20, 14, 10, 0.72)";
  ctx.fillRect(0, 0, 128, 72);
  const bounce = Math.floor((performance.now() - talk.started) / 180) % 2;
  const palUp = talk.speaker === "p" ? bounce : 0;
  const visitorUp = talk.speaker === "v" ? bounce : 0;

  ctx.save();
  ctx.translate(10, 2);
  ctx.scale(2, 2);
  drawPal(ctx, state.pet.skin, 0, 4 - palUp, talk.speaker === "p" ? "happy" : "normal", false, state.pet.outfit, activeDye());
  ctx.restore();

  if (talk.folk) {
    drawFolkFace(ctx);
    return;
  }
  const v = VISITORS[talk.id];
  ctx.save();
  ctx.translate(100 - v.rows[0].length * 2, 38 - v.rows.length * 4 - visitorUp * 2);
  ctx.scale(4, 4);
  drawVisitor(ctx, talk.id, 0, 0, false);
  ctx.restore();
}

// ---------- the minigame ----------

let currentGame = null;

let currentLevel = 1;

// tapping a game in a place asks first, so walking around never starts one by accident
function askToPlay(id) {
  if (busy || minigame) return;
  const game = GAMES[id];
  const best = state.bestScores[id] || 0;
  const level = unlockedLevel(id, best);
  openBox("play-box");
  $("play-title").textContent = "Play " + game.name + "?";
  $("play-text").textContent = game.tutorial;
  $("play-best").textContent = "Your high score: " + best + ". You start on level " + level + ", pick another level on the Games page.";
  $("play-start").onclick = () => {
    closeBoxes();
    startGame(id, level);
  };
}

let gamePaused = false;

function pauseGame(on) {
  if (!minigame || minigame.over) on = false;
  gamePaused = on;
  $("game-paused").classList.toggle("hidden", !on);
}

// switching apps or tabs pauses the game
document.addEventListener("visibilitychange", () => {
  if (document.hidden && minigame && !minigame.over) pauseGame(true);
});

// stop in the middle, no score and no Sparkles, nothing lost either
function quitGame() {
  if (!minigame) return;
  // the how-to-play cards belong to the game, close them with it
  if (tourActive()) endTour();
  pauseGame(false);
  minigame = null;
  music.start(PLACES[room] ? PLACES[room].tune : "home");
  $("hud").classList.add("hidden");
  $("game-help").classList.add("hidden");
  $("game-pause-btn").classList.add("hidden");
  $("home-panel").classList.remove("hidden");
  toast("You stopped the game. Come back any time!");
}

$("game-pause-btn").onclick = () => pauseGame(!gamePaused);
$("game-resume").onclick = () => pauseGame(false);
$("game-quit").onclick = quitGame;

function startGame(id, level = 1, showGuide = false) {
  if (busy || minigame) return;
  closeBoxes();
  window.scrollTo(0, 0);
  $("home-panel").classList.add("hidden");
  $("hud").classList.remove("hidden");
  // games with a card in the top right keep the score text out of its way
  $("hud").classList.toggle("hud-left", !!GAMES[id].hudLeft);
  // fishing at the pond stays at the pond, the building games stay in their building
  const here = (PLACES[room] && PLACES[room].group) || room;
  if (room !== "pond" && (!GAMES[id].place || GAMES[id].place !== here)) goToRoom("living");
  currentGame = id;
  clearTimeout(toast.timer);
  $("toast").textContent = "";
  currentLevel = level;
  minigame = GAMES[id].make(state.pet.skin, state.pet.outfit, endMinigame, level);
  music.start("game");
  $("game-help").classList.remove("hidden");
  $("game-pause-btn").classList.remove("hidden");
  pauseGame(false);
  if (showGuide) startGameGuide(id, null);
  else maybeStartGameGuide(id);
}

// the Games page: how to play, your best score and the achievements of each game
function fillGames() {
  const box = $("games-list");
  box.innerHTML = "";
  for (const id of Object.keys(GAMES)) {
    const game = GAMES[id];
    const best = state.bestScores[id] || 0;
    const card = document.createElement("div");
    card.className = "game-card";
    card.dataset.game = id;
    const title = document.createElement("h3");
    title.textContent = game.name;
    const how = document.createElement("p");
    how.textContent = game.tutorial;
    const score = document.createElement("p");
    score.className = "best";
    score.textContent = "Your high score: " + best;
    const goals = document.createElement("ul");
    for (const a of ACHIEVEMENTS.filter(a => a.game === id)) {
      const li = document.createElement("li");
      const done = best >= a.score;
      li.textContent = (done ? "[done] " : "") + a.name + ": score " + a.score + " to get the " + ITEMS[a.item].name;
      if (done) li.className = "done";
      goals.append(li);
    }
    for (const goal of SCORE_TIERS[id] || []) {
      const m = MILESTONES.find(x => x.counter === "best_" + id && x.goal === goal);
      const li = document.createElement("li");
      const done = (state.milestones || []).includes(m.id);
      li.textContent = (done ? "[done] " : "") + m.name + ": score " + goal + " for " + m.sparkles + " Sparkles";
      if (done) li.className = "done";
      goals.append(li);
    }
    // pick a level, higher ones unlock with your high score
    const top = unlockedLevel(id, best);
    const levels = document.createElement("div");
    levels.className = "row level-row";
    for (let level = 1; level <= GAME_LEVELS.count; level++) {
      const play = document.createElement("button");
      const open = level <= top;
      play.className = level === top ? "big" : "light";
      play.disabled = !open;
      play.textContent = open ? "Level " + level : "Level " + level + " (score " + GAME_LEVELS.unlock[id][level - 1] + ")";
      play.onclick = () => startGame(id, level);
      levels.append(play);
    }
    const levelInfo = document.createElement("p");
    levelInfo.className = "small";
    levelInfo.textContent = "Higher levels are faster and trickier, but every point counts more (up to x" +
      GAME_LEVELS.points[GAME_LEVELS.count - 1] + "). Reach the high score shown to unlock the next level.";
    const guide = document.createElement("button");
    guide.className = "light";
    guide.textContent = "How to play";
    guide.onclick = () => {
      startGame(id, 1, true);
    };
    card.append(title, how, score, goals, levelInfo, levels, guide);
    box.append(card);
  }
}

function fillAchievements() {
  const box = $("achievement-list");
  box.innerHTML = "";
  const done = ACHIEVEMENTS.filter(a => state.items.includes(a.item)).length;
  $("achievement-count").textContent = done + " of " + ACHIEVEMENTS.length + " clothes prizes won, and " +
    (state.milestones || []).length + " of " + MILESTONES.length + " Sparkle achievements.";
  // the ones you're closest to winning first, the won ones at the end
  const best = a => Math.min(state.bestScores[a.game] || 0, a.score) / a.score;
  const prizes = [...ACHIEVEMENTS].sort((a, b) =>
    state.items.includes(a.item) - state.items.includes(b.item) || best(b) - best(a) || a.score - b.score);
  for (const a of prizes) {
    const has = state.items.includes(a.item);
    const card = document.createElement("div");
    card.className = "skin-card" + (has ? " picked" : " locked");
    const small = document.createElement("canvas");
    small.width = 28;
    small.height = 28;
    drawPal(small.getContext("2d"), state.pet.skin, 4, 10, has ? "happy" : "sleep", false, { [ITEMS[a.item].slot]: a.item });
    const label = document.createElement("div");
    label.textContent = a.name + ": score " + a.score + " in " + GAMES[a.game].name +
      ". Best: " + (state.bestScores[a.game] || 0);
    card.append(small, label);
    box.append(card);
  }

  // Sparkle achievements: almost done on top, not started at the bottom, then all the finished ones
  const list = $("milestone-list");
  list.innerHTML = "";
  const counters = state.counters || {};
  const finished = state.milestones || [];
  const have = m => Math.min(counters[m.counter] || 0, m.goal);
  const todo = MILESTONES.filter(m => !finished.includes(m.id))
    .sort((a, b) => have(b) / b.goal - have(a) / a.goal || (a.goal - have(a)) - (b.goal - have(b)));
  const completed = MILESTONES.filter(m => finished.includes(m.id));

  const row = m => {
    const r = document.createElement("div");
    const has = finished.includes(m.id);
    r.className = "milestone" + (has ? " done" : "");
    const got = has ? m.goal : have(m);
    const name = document.createElement("b");
    name.textContent = m.name;
    const group = document.createElement("small");
    group.textContent = " " + m.group;
    const what = document.createElement("span");
    what.textContent = " " + COUNTERS[m.counter] + " " + got + " / " + m.goal + ", " + m.sparkles + " Sparkles";
    const bar = document.createElement("i");
    bar.style.width = (got / m.goal) * 100 + "%";
    const track = document.createElement("div");
    track.className = "milestone-bar";
    track.append(bar);
    r.append(name, group, what, track);
    return r;
  };

  if (todo.length) {
    const h = document.createElement("h3");
    h.textContent = "Still to get (" + todo.length + ")";
    list.append(h);
    todo.forEach(m => list.append(row(m)));
  }
  if (completed.length) {
    const h = document.createElement("h3");
    h.textContent = "Completed (" + completed.length + ")";
    list.append(h);
    completed.forEach(m => list.append(row(m)));
  }
}

$("mute-btn").onclick = () => {
  const muted = music.toggle();
  setIcon($("mute-btn"), "music", muted ? "Music: off" : "Music: on", muted);
  if (muted) music.stop();
  else music.start(placeTune());
};
setIcon($("mute-btn"), "music", music.muted ? "Music: off" : "Music: on", music.muted);

// browsers only allow sound after a tap, click or key press, and a laptop going to sleep
// or switching speakers can pause it again later. So every tap checks the sound is running
// and wakes it up if not. phones (iPhone mostly) only count the end of a tap, so we listen to a few events
const UNLOCK_EVENTS = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
function unlockAudio() {
  if (music.muted) return;
  if (!music.timer) music.start(placeTune());
  if (music.ctx && music.ctx.state !== "running") music.ctx.resume();
}
UNLOCK_EVENTS.forEach(name => document.addEventListener(name, unlockAudio, true));

// phones pause the sound when you switch apps, so wake it up again when you come back
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && music.ctx && !music.muted) music.ctx.resume();
});

async function endMinigame(score) {
  pauseGame(false);
  $("game-pause-btn").classList.add("hidden");
  music.start(PLACES[room] ? PLACES[room].tune : "home");
  $("hud").textContent = "Score " + score + "! Saving...";
  const oldBest = state.bestScores[currentGame] || 0;
  const result = await act(() => backend.finishGame(currentGame, score, currentLevel));
  setTimeout(() => {
    minigame = null;
    $("hud").classList.add("hidden");
    $("game-help").classList.add("hidden");
    $("home-panel").classList.remove("hidden");
    if (!result) return;
    state = result.state;
    refreshPanel();
    checkBookSoon();
    let text = "You scored " + score + " and got " + result.sparkles + " Sparkles!" + (result.lucky ? " Lucky potion doubled them!" : "");
    if (score > oldBest) text += " New high score!";
    toast(text);
    pal.hop = 0.4;
    if (result.achievements.length) {
      const a = ACHIEVEMENTS.find(x => x.id === result.achievements[0]);
      showPopup("Achievement: " + a.name + "!",
        "You scored " + a.score + " in " + GAMES[a.game].name + " and won the " + ITEMS[a.item].name +
        ". Find it in the Wardrobe, it fits every animal.", state.pet.skin);
      const c = $("popup-canvas").getContext("2d");
      c.clearRect(0, 0, 40, 34);
      drawPal(c, state.pet.skin, 10, 12, "happy", false, { [ITEMS[a.item].slot]: a.item });
    }
    if (GAMES[currentGame].after) GAMES[currentGame].after(score);
  }, 1200);
}

function canvasX(event) {
  const rect = canvas.getBoundingClientRect();
  return ((event.clientX - rect.left) / rect.width) * 128;
}

function canvasY(event) {
  const rect = canvas.getBoundingClientRect();
  return ((event.clientY - rect.top) / rect.height) * 72;
}

canvas.addEventListener("pointerdown", e => {
  canvas.setPointerCapture(e.pointerId);
  // fingers are fatter than a mouse, so things are a bit easier to hit with touch
  touching = e.pointerType !== "mouse";
  if (tourActive()) return;
  if (minigame) {
    if (gamePaused) return;
    minigame.pointer(canvasX(e));
    if (minigame.tap) minigame.tap(canvasX(e), canvasY(e));
    return;
  }
  if (talk) {
    nextTalk();
    return;
  }
  if (state && state.pet && !wishTap(canvasX(e), canvasY(e))) roomPointerDown(canvasX(e), canvasY(e));
});
canvas.addEventListener("pointermove", e => {
  if (minigame) {
    if (e.buttons) {
      minigame.pointer(canvasX(e));
      if (minigame.drag) minigame.drag(canvasX(e), canvasY(e));
    }
    return;
  }
  if (state && state.pet) roomPointerMove(canvasX(e), canvasY(e), e.buttons > 0);
});
canvas.addEventListener("pointerup", e => {
  if (minigame) minigame.pointer(null);
  else if (state && state.pet) roomPointerUp(canvasX(e), canvasY(e));
});
// the phone can take the finger away from us (a call, a swipe from the edge)
canvas.addEventListener("pointercancel", () => {
  if (minigame) minigame.pointer(null);
  roomState.lastRub = null;
  roomState.dragging = null;
});
canvas.addEventListener("contextmenu", e => e.preventDefault());

window.addEventListener("keydown", e => {
  if (!minigame) {
    if (e.target.tagName === "INPUT" || !state || !state.pet || tourActive()) return;
    if (talk && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      nextTalk();
      return;
    }
    if (e.key === "ArrowLeft") walk(-1);
    if (e.key === "ArrowRight") walk(1);
    return;
  }
  if (e.key === "Escape" || e.key === "p") {
    pauseGame(!gamePaused);
    return;
  }
  if (gamePaused) return;
  minigame.keyDown(e.key);
  if (e.key === " ") e.preventDefault();
  if (e.key.startsWith("Arrow")) e.preventDefault();
});
window.addEventListener("keyup", e => minigame && minigame.keyUp(e.key));

// ---------- skins, room and codes ----------

function closeBoxes() {
  boxesClosing();
  document.querySelectorAll(".box").forEach(b => b.classList.add("hidden"));
  // photo.js loads after this file, a fast start can get here before it
  if (typeof photoClosed === "function") photoClosed();
}

document.querySelectorAll("[data-close]").forEach(b => (b.onclick = closeBoxes));

function openBox(id) {
  if (id === "room-box" && PLACES[room]) {
    toast("The Shop is for your house. Use the Map to go home first.");
    return;
  }
  closeBoxes();
  $(id).classList.remove("hidden");
  if (id === "fridge-box") fillFridge();
  if (id === "soap-box") fillSoaps();
  if (id === "visitors-box") fillVisitors();
  if (id === "scrapbook-box") {
    fillScrapbook();
    fillAlbum();
  }
  if (id === "room-box") fillRoom();
  if (id === "garden-box") fillGardenBox();
  if (id === "potion-box") fillPotions();
  if (id === "mail-box") fillMail();
  if (id === "news-box") fillNews();
  if (id === "map-box") fillMap();
  if (id === "supermarket-box") fillSupermarket();
  if (id === "boutique-box") fillBoutique();
  if (id === "tricks-box") fillTricks();
  if (id === "premium-box") fillPremium();
  if (id === "season-box") fillSeasonShop();
  if (id === "dye-box") fillDyeBox();
  if (id === "book-box") fillBook();
  if (id === "quests-box") {
    questsSeen();
    fillQuests();
    fillToday();
    loadQuests();
    loadGoal();
  }
}

document.querySelectorAll("[data-open]").forEach(button => {
  button.onclick = () => {
    const id = button.dataset.open;
    if (guest && ACCOUNT_ONLY.includes(id)) {
      toast("Sign up to use this! Guests can't use the Market, Profile or secret codes.");
      return;
    }
    openBox(id);
    if (id === "skins-box") fillSkins();
    if (id === "special-box") fillSpecialShops();
    if (id === "games-box") fillGames();
    if (id === "achievements-box") fillAchievements();
    if (id === "profile-box") fillProfile();
    if (id === "wardrobe-box") fillWardrobe();
    if (id === "market-box") openMarket();
    if (id === "code-box") $("code-msg").textContent = "";
  };
});

function fillSkins() {
  const box = $("skin-list");
  box.innerHTML = "";
  for (const id of Object.keys(SKINS)) {
    const owned = state.skins.includes(id);
    if (SKINS[id].secret && !owned) continue;
    box.append(skinCard(id, !owned, id === state.pet.skin, async () => {
      const result = await act(() => backend.setSkin(id));
      if (result) {
        state = result;
        fillSkins();
      }
    }));
  }
}

function fillRoom() {
  const pet = state.pet;
  const decor = decorFor(pet, room);
  $("decor-title").textContent = "Shop: " + ROOMS[room].name;

  const save = async change => {
    const next = { ...decor, ...change };
    const result = await act(() => backend.setDecor(room, next.wall, next.floor, next.spots, next.curtain));
    if (result) {
      state = result;
      refreshPanel();
      fillRoom();
    }
  };

  const makeButtons = (boxId, list, current, key) => {
    const box = $(boxId);
    box.innerHTML = "";
    for (const id of Object.keys(list)) {
      // seasonal ones come from the seasonal shop
      if (list[id].season && !state.items.includes(id)) continue;
      const b = document.createElement("button");
      b.className = "light" + (id === current ? " picked" : "");
      b.textContent = list[id].name;
      buttonDot(b, isNew(id));
      b.onclick = () => save({ [key]: id });
      box.append(b);
    }
  };
  $("decor-walls").classList.toggle("hidden", !INDOOR.includes(room));
  makeButtons("wall-list", WALLS, decor.wall, "wall");
  makeButtons("floor-list", FLOORS, decor.floor, "floor");
  $("decor-curtains").classList.toggle("hidden", !WINDOWS[room]);
  makeButtons("curtain-list", CURTAINS, decor.curtain, "curtain");
  soapCards($("shop-soap-list"), fillRoom);
  bookStyleCards($("shop-book-list"));

  // one dropdown per spot, with the furniture you own
  const owned = Object.keys(FURNITURE).filter(id =>
    (state.items.includes(id) || isFreeItem(id)) && (room === "garden" || !FURNITURE[id].outdoor));
  const spotBox = $("spot-list");
  spotBox.innerHTML = "";
  ROOM_SPOTS[room].forEach((spot, i) => {
    const row = document.createElement("div");
    row.className = "spot-row";
    const label = document.createElement("span");
    label.textContent = "Spot " + (i + 1);
    const select = document.createElement("select");
    for (const id of ["", ...owned]) {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = id ? (isNew(id) ? "New! " : "") + FURNITURE[id].name : "Nothing";
      option.selected = (decor.spots[i] || "") === id;
      select.append(option);
    }
    select.onchange = () => {
      const spots = ROOM_SPOTS[room].map((_, j) => decor.spots[j] || null);
      spots[i] = select.value || null;
      save({ spots });
    };
    row.append(label, select);
    spotBox.append(row);
  });

  const shop = $("furniture-list");
  shop.innerHTML = "";
  const level = levelFromXp(state.pet.xp);
  const furniture = shopOrder(Object.keys(FURNITURE), id => FURNITURE[id].price,
    id => !state.items.includes(id) && FURNITURE[id].minLevel > level);
  for (const id of furniture) {
    const f = FURNITURE[id];
    if (f.price === 0 || f.season) continue;
    const card = document.createElement("div");
    card.className = "skin-card";
    const small = document.createElement("canvas");
    small.width = 40;
    small.height = 26;
    const c = small.getContext("2d");
    if (f.rug) {
      drawFurniture(c, "living", { spots: [id] }, [{ x: 20, y: 20 }]);
    } else {
      drawGrid(c, f.rows, 20 - Math.floor(f.rows[0].length / 2), 25 - f.rows.length, f.colors);
    }
    const label = document.createElement("div");
    label.textContent = f.name;
    if (f.treasure) addTreasureTag(card, label);
    const button = document.createElement("button");
    const has = state.items.includes(id);
    const locked = f.minLevel && level < f.minLevel;
    button.textContent = has ? "Owned" : locked ? "Unlocks at level " + f.minLevel + " (" + f.price + " Sparkles)" : "Buy " + f.price + " Sparkles";
    button.disabled = has || locked;
    button.onclick = async () => {
      const result = await act(() => backend.buyItem(id));
      if (result) {
        state = result;
        refreshPanel();
        fillRoom();
        toast(f.name + " bought! Pick it for a spot above.");
      }
    };
    card.append(small, label, button);
    shop.append(markNewCard(card, id));
  }
}

// ---------- fridge, soaps, visitor book and scrapbook ----------

function card(drawSmall, text, buttonText, work, picked = false, locked = false, width = 28, height = 28) {
  const el = document.createElement("div");
  el.className = "skin-card" + (picked ? " picked" : "") + (locked ? " locked" : "");
  const small = document.createElement("canvas");
  small.width = width;
  small.height = height;
  drawSmall(small.getContext("2d"));
  const label = document.createElement("div");
  label.textContent = text;
  el.append(small, label);
  if (buttonText) {
    const button = document.createElement("button");
    button.textContent = buttonText;
    button.disabled = !work;
    button.onclick = async () => {
      const result = await act(work);
      if (result) {
        state = result;
        refreshPanel();
        for (const id of ["fridge-box", "soap-box", "scrapbook-box", "garden-box", "potion-box", "supermarket-box", "season-box"]) {
          if (!$(id).classList.contains("hidden")) openBox(id);
        }
        if (!$("room-box").classList.contains("hidden")) fillRoom();
      }
    };
    el.append(button);
  }
  return el;
}

// ---------- garden patch ----------

let gardenPlot = 0;

function plotAt(x, y) {
  const s = hitSlop();
  return PLOTS.findIndex(p => x >= p.x - s && x < p.x + p.w + s && y >= p.y - 6 && y < 72);
}

function tapGarden(x, y) {
  if (inBox(x, y, MAILBOX)) {
    openBox("mail-box");
    return true;
  }
  if (inBox(x, y, CAN_SPOT)) {
    gardenPlot = state.pet.garden.findIndex(p => !p);
    openBox("garden-box");
    return true;
  }
  const i = plotAt(x, y);
  if (i < 0) return false;
  const plot = state.pet.garden[i];
  const now = plotNow(plot);
  if (!now) {
    gardenPlot = i;
    openBox("garden-box");
  } else if (now.grown >= 1) {
    gardenWork(() => backend.harvest(i), () => {
      const seed = SEEDS[plot.seed];
      toast(seed.food ? "You picked " + seed.amount + " " + seed.food + ". They're in the fridge!"
        : "You picked a " + seed.name.toLowerCase() + " and got " + seed.sparkles + " Sparkles!");
      music.sfx("chime");
      pal.floaters.push({ icon: "heart", x: PLOTS[i].x + 5, y: PLOTS[i].y - 8, life: 1 });
    });
  } else if (!now.wet) {
    gardenWork(() => backend.water(i), () => {
      for (let k = 0; k < 8; k++) {
        pal.floaters.push({ icon: "drop", x: PLOTS[i].x + 2 + Math.random() * 10, y: PLOTS[i].y - 12 + Math.random() * 4, life: 0.3, fall: true });
      }
      music.sfx("pop");
      toast("Watered! The soil stays wet for " + hoursText(waterHours(bestCan(state)) * 3600) + ".");
    });
  } else {
    const left = (1 - now.grown) * now.seed.hours * 3600;
    toast(now.seed.name + ": about " + hoursText(left) + " to go while the soil is wet." +
      (weatherNow() === "snow" ? " It's too cold today though!" : ""));
  }
  return true;
}

async function gardenWork(work, done) {
  const result = await act(work);
  if (!result) return;
  state = result;
  refreshPanel();
  done();
}

function hoursText(seconds) {
  const m = Math.max(1, Math.ceil(seconds / 60));
  if (m < 60) return m + " min";
  const h = Math.floor(m / 60);
  return h + " h" + (m % 60 ? " " + (m % 60) + " min" : "");
}

function fillGardenBox() {
  const w = WEATHER[weatherNow()];
  $("weather-text").textContent = "Today's weather: " + w.name + ". " + w.note;
  const level = levelFromXp(state.pet.xp);
  const free = state.pet.garden.some(p => !p);
  const seeds = $("seed-list");
  seeds.innerHTML = "";
  for (const id of shopOrder(Object.keys(SEEDS), id => SEEDS[id].price, id => SEEDS[id].minLevel > level)) {
    const seed = SEEDS[id];
    const locked = seed.minLevel && level < seed.minLevel;
    const gives = seed.food ? seed.amount + " " + seed.food : seed.sparkles + " Sparkles";
    const text = seed.name + ": grows in " + seed.hours + " h, gives " + gives +
      (locked ? ". Unlocks at level " + seed.minLevel : "");
    const plant = () => {
      const i = state.pet.garden[gardenPlot] ? state.pet.garden.findIndex(p => !p) : gardenPlot;
      return backend.plant(i, id).then(r => {
        closeBoxes();
        toast(weatherNow() === "rain" ? "Planted! The rain waters it today." : "Planted! Tap the patch to water it.");
        return r;
      });
    };
    seeds.append(card(c => drawSeedBag(c, id, 10, 8), text, "Plant for " + seed.price,
      locked || !free ? null : plant, false, locked));
  }
  if (!free) $("weather-text").textContent += " All 4 patches are full right now.";

  const cans = $("can-list");
  cans.innerHTML = "";
  const using = bestCan(state);
  for (const id of shopOrder(Object.keys(CANS), id => CANS[id].price, id => !owns(state, id) && CANS[id].minLevel > level)) {
    const can = CANS[id];
    const has = owns(state, id);
    const locked = can.minLevel && level < can.minLevel;
    const text = can.name + ": wet for " + can.hours + " h" + (locked ? ". Unlocks at level " + can.minLevel : "") +
      (id === using ? ". Using this one" : "");
    cans.append(card(c => drawCan(c, id, 9, 10), text, has ? "Yours" : "Buy for " + can.price,
      has || locked ? null : () => backend.buyItem(id), id === using, locked));
  }
}

// ---------- map and places outside ----------

function fillMap() {
  const canvas = $("map-canvas");
  const c = canvas.getContext("2d");
  const draw = () => {
    if ($("map-box").classList.contains("hidden")) return;
    drawMapPicture(c);
    drawWeatherLook(c, "map", 128, canvas.height);
    requestAnimationFrame(draw);
  };
  draw();
  canvas.onclick = e => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 128;
    const y = (e.clientY - r.top) / r.height * canvas.height;
    for (const [id, box] of Object.entries(MAP_SPOTS)) {
      if (inBox(x, y, box)) travel(id === "home" ? "garden" : id);
    }
  };
  document.querySelectorAll("[data-go]").forEach(b => (b.onclick = () => travel(b.dataset.go)));
}

const TRAVEL_TEXTS = {
  garden: ["Walking home...", "Almost there...", "Home sweet home!"],
  park:   ["Walking to the park...", "Hearing the ducks...", "Here we are!"],
  market: ["Walking to the supermarket...", "Grabbing a trolley...", "Here we are!"],
};

// the lantern walk from the loading screen, then the new place
function travel(id) {
  closeBoxes();
  const here = PLACES[room] ? PLACES[room].group : "garden";
  // you arrive at the first screen of a place, its entrance
  const door = PLACE_ORDER[id] ? PLACE_ORDER[id][0] : id;
  if (id === here) {
    if (room !== door && !outsideBusy()) goToRoom(door);
    return;
  }
  if (busy || talk || pal.anim || outsideBusy()) return;
  if (PREMIUM[id] && !hasPlace(id)) return openBox("premium-box");
  $("loading").classList.remove("hidden", "fade");
  showLoading(new Promise(done => setTimeout(done, 900)), TRAVEL_TEXTS[id] || PLACES[id].travel, state.pet.skin, () => {
    goToRoom(door);
    arrivalFilm(id);
    if (TOWN_BOOK[id]) bookArrived(id);
  });
}

// which part of the supermarket the shelves window shows: food, bakery or gifts
let shelf = "food";

function openShelf(kind) {
  shelf = kind;
  openBox("supermarket-box");
}

function placePointerDown(x, y) {
  if (outsideBusy()) return;
  const order = roomOrder(room);
  const index = order.indexOf(room);
  if (y > 28 && y < 44 && ((x < 8 && index > 0) || (x > 120 && index < order.length - 1))) {
    walk(x < 8 ? -1 : 1);
    return;
  }
  const doIt = kind => outsideWork(kind);
  const tapFirst = (boxes, kinds) => kinds.find(kind => inBox(x, y, boxes[kind]));
  if (helpTap(x, y)) return;
  const who = folkAt(x, y);
  if (who) return talkToFolk(who);
  let kind = null;
  if (room === "park") {
    kind = tapFirst(PARK, ["swing", "slide", "icecream", "bench", "sandbox", "ducks"]);
  } else if (room === "park_lake") {
    kind = tapFirst(LAKE, ["fountain", "picnic", "stones", "boat"]);
  } else if (room === "park_meadow") {
    kind = tapFirst(MEADOW, ["kite", "seesaw", "roundabout", "hopscotch"]);
  } else if (room === "market") {
    if (inBox(x, y, MARKET.shelves)) return openShelf("food");
    kind = tapFirst(MARKET, ["trolley", "gumball"]);
  } else if (room === "market_bakery") {
    if (inBox(x, y, BAKERY.baker)) return openShelf("bakery");
    if (inBox(x, y, BAKERY.crates)) return openShelf("food");
    kind = tapFirst(BAKERY, ["sample", "scale"]);
  } else if (room === "market_gifts") {
    if (inBox(x, y, GIFTS.rack)) return openShelf("gifts");
    kind = tapFirst(GIFTS, ["photo", "duckride"]);
  } else if (isTownRoom(room) && (screenPointerDown(x, y) || townPointerDown(x, y))) {
    return;
  } else if (PREMIUM[room] && premiumPointerDown(x, y)) {
    return;
  } else if (isBigRoom(room) && screenPointerDown(x, y)) {
    return;
  }
  if (kind) return doIt(kind);
  if (overPal(x, y)) tickle();
}

const OUTSIDE_TOASTS = {
  icecream: "Yum, ice cream!",
  fountain: "Plink! Your Pal made a wish.",
  picnic: "A little picnic by the lake.",
  boat: "Row, row, row the boat!",
  stones: "Hop, hop, hop! The frog is impressed.",
  kite: "Up, up and away!",
  seesaw: "Up and down with the squirrel!",
  roundabout: "Wheee! Round and round!",
  hopscotch: "One, two, three... nine!",
  sample: "A free sample from the bakery. Tasty!",
  photo: "Click! Click! Click! What a cute photo.",
  duckride: "Quack quack, giddy up!",
};

async function outsideWork(kind) {
  const result = await act(() => backend.outside(kind));
  if (!result) return;
  state = result;
  refreshPanel();
  startOutsideAct(kind);
  music.sfx("pop");
  if (kind === "gumball") {
    const colors = ["#c0504a", "#e8c860", "#6e8aa0", "#7aa060"];
    gumballs.push({ x: MARKET.gumball.x + 5, y: MARKET.gumball.y + 20, life: 1.5, color: colors[Math.floor(Math.random() * 4)] });
    toast("A gumball! It's a candy for the fridge.");
  }
  if (kind === "scale") {
    const kg = 2 + Math.round(((state.pet.hunger || 50) / 100) * 3 + Math.random() * 3);
    toast("The scale says " + kg + " kg of fluff!");
  } else if (OUTSIDE_TOASTS[kind]) toast(OUTSIDE_TOASTS[kind]);
  townDone(kind);
  premiumDone(kind);
  checkBookSoon();
  if (result.justForFun) toast("Just for fun now! " + OUTSIDE[kind].name + " gives no treats until tomorrow, try something else or play a game.");
}

const SHELF_TITLES = {
  food: "Supermarket shelves",
  bakery: "Bakery, only at the supermarket",
  gifts: "Gift corner, only at the supermarket",
};

function fillSupermarket() {
  const deals = todaysDeals();
  const name = f => RULES.foods[f].label || f[0].toUpperCase() + f.slice(1);
  $("supermarket-title").textContent = SHELF_TITLES[shelf];
  const box = $("supermarket-list");
  box.innerHTML = "";
  if (shelf === "gifts") {
    $("deals-text").textContent = "Clothes you can't buy anywhere else. They fit every animal.";
    const ids = Object.keys(ITEMS).filter(id => ITEMS[id].marketOnly);
    for (const id of itemOrder(ids)) box.append(itemCard(id, state.pet.skin, fillSupermarket));
    return;
  }
  $("deals-text").textContent = shelf === "bakery"
    ? "Fresh treats from the baker. You can't buy them anywhere else, they go on the treat shelf in your kitchen."
    : "Today's deals: " + deals.map(name).join(" and ") + " are half price today. Everything goes straight into your fridge.";
  const foods = shopOrder(Object.keys(RULES.foods).filter(f => !RULES.foods[f].season && !!RULES.foods[f].marketOnly === (shelf === "bakery")), marketPrice);
  for (const food of foods) {
    const rule = RULES.foods[food];
    const price = marketPrice(food);
    const deal = deals.includes(food);
    const have = state.pet.pantry[food] || 0;
    const effect = rule.marketOnly ? " Fills " + rule.hunger + ", fun +" + rule.fun + "." : "";
    const el = card(c => drawIcon(c, food, 10, 10), name(food) + (deal ? ", deal!" : "") + effect + " You have " + have,
      "Buy 1 for " + price, () => backend.shopFood(food, 1), deal);
    const five = document.createElement("button");
    five.className = "light";
    five.textContent = "Buy 5 for " + price * 5;
    five.onclick = async () => {
      const result = await act(() => backend.shopFood(food, 5));
      if (result) {
        state = result;
        refreshPanel();
        fillSupermarket();
      }
    };
    el.append(five);
    box.append(el);
  }
}

// ---------- profile ----------

function myProfile() {
  return { ...emptyProfile(), ...(state.profile || {}) };
}

async function saveProfile(change) {
  const p = { ...myProfile(), ...change };
  const result = await act(() => backend.setProfile(p.avatar, p.frame, p.title, p.motto));
  if (result) {
    state = result;
    refreshPanel();
  }
  fillProfile();
}

function fillProfile() {
  const p = myProfile();
  const pet = state.pet;
  const titles = titleChoices(state);
  const card = {
    name: "You", petName: pet.name, avatar: p.avatar || pet.skin, frame: p.frame, motto: p.motto,
    titleName: (titles.find(t => t.id === p.title) || STARTER_TITLE).name,
    level: levelFromXp(pet.xp), animals: state.skins.length,
    visitors: Object.keys(pet.visitors).length, achievements: (state.milestones || []).length,
    dye: (p.avatar || pet.skin) === pet.skin ? activeDye() : null,
  };
  $("profile-preview").replaceChildren(profileCard(card));

  const avatars = $("avatar-list");
  avatars.innerHTML = "";
  for (const id of state.skins) {
    const picked = card.avatar === id;
    avatars.append(card_(c => drawPal(c, id, 4, 10, "happy"), SKINS[id].name, picked ? "Picked" : "Pick",
      picked ? null : () => saveProfile({ avatar: id }), picked));
  }

  const frames = $("frame-list");
  frames.innerHTML = "";
  const level = levelFromXp(pet.xp);
  for (const id of Object.keys(FRAMES)) {
    const f = FRAMES[id];
    const locked = level < f.level;
    const picked = p.frame === id;
    const el = card_(c => {
      px(c, 4, 4, 20, 20, f.color);
      px(c, 7, 7, 14, 14, "#e8dcc4");
    }, f.name + (locked ? ". Unlocks at level " + f.level : ""), picked ? "Picked" : "Pick",
    picked || locked ? null : () => saveProfile({ frame: id }), picked, locked);
    frames.append(el);
  }

  const titlePick = $("title-pick");
  titlePick.innerHTML = "";
  for (const t of titles) titlePick.append(new Option(t.name, t.id, false, t.id === p.title));
  titlePick.onchange = () => saveProfile({ title: titlePick.value });

  const mottoPick = $("motto-pick");
  mottoPick.innerHTML = "";
  mottoPick.append(new Option("No motto", "", false, !p.motto));
  for (const [id, text] of Object.entries(MOTTOS)) mottoPick.append(new Option(text, id, false, id === p.motto));
  mottoPick.onchange = () => saveProfile({ motto: mottoPick.value || null });
}

// a card whose button runs a function itself, it doesn't go through act()
function card_(draw, text, buttonText, onClick, picked = false, locked = false) {
  const el = card(draw, text, null, null, picked, locked);
  const button = document.createElement("button");
  button.textContent = buttonText;
  button.disabled = !onClick;
  if (onClick) button.onclick = onClick;
  el.append(button);
  return el;
}

// ---------- daily quests ----------

// today's quests from the backend: { day, quests: [{ slot, id, goal, sparkles, have, claimed }], bonus }
let questInfo = null;

async function loadQuests() {
  if (!state || !state.pet) return;
  if (typeof loadGoal === "function" && !goalInfo) loadGoal();
  let fresh;
  try {
    fresh = await backend.quests();
  } catch (e) {
    return;
  }
  const before = questInfo && questInfo.day === fresh.day ? questInfo.quests : null;
  questInfo = fresh;
  if (before) {
    for (const q of fresh.quests) {
      const old = before.find(o => o.slot === q.slot);
      if (old && old.have < old.goal && q.have >= q.goal) {
        questPointerDone(q.id);
        toast("Quest done: " + questText(q) + "! Collect your prize in Quests");
        music.sfx("chime");
      }
    }
  }
  showQuestDot();
  if (!$("quests-box").classList.contains("hidden")) {
    fillQuests();
    fillToday();
  }
}

function questsToCollect() {
  if (!questInfo) return 0;
  return questInfo.quests.filter(q => !q.claimed && q.have >= q.goal).length;
}

function showQuestDot() {
  const n = questsToCollect() + (typeof goalReady === "function" && goalReady() ? 1 : 0);
  const fresh = n === 0 && !!state && !!state.pet && questsAreNew();
  $("quests-ready").textContent = fresh ? "!" : n;
  $("quests-ready").title = fresh ? "New quests today!" : "";
  $("quests-ready").classList.toggle("hidden", n === 0 && !fresh);
}

function fillQuests() {
  const list = $("quest-list");
  list.innerHTML = "";
  $("quests-intro").textContent = "4 new quests every day. New ones in " + timeToNewQuests() + ".";
  if (!questInfo) {
    list.textContent = "Looking at today's quests...";
    $("quest-bonus").textContent = "";
    $("quests-claim").classList.add("hidden");
    return;
  }
  for (const q of questInfo.quests) {
    const row = document.createElement("div");
    const done = q.have >= q.goal;
    row.className = "milestone" + (q.claimed ? " done" : "");
    const name = document.createElement("b");
    name.textContent = questText(q);
    const prize = document.createElement("span");
    prize.className = "quest-prize";
    prize.textContent = q.claimed ? "Collected" : q.sparkles + " Sparkles";
    const what = document.createElement("div");
    what.className = "small";
    what.textContent = done ? (q.claimed ? "Done!" : "Done! Collect your prize below") : q.have + " / " + q.goal;
    const bar = document.createElement("i");
    bar.style.width = (Math.min(q.have, q.goal) / q.goal) * 100 + "%";
    const track = document.createElement("div");
    track.className = "milestone-bar";
    track.append(bar);
    if (!done) {
      const go = document.createElement("button");
      go.className = "light quest-go";
      go.textContent = "Go";
      go.onclick = () => goToQuest(q);
      prize.append(go);
    }
    row.append(prize, name, what, track);
    list.append(row);
  }
  const b = questInfo.bonus;
  const food = foodName(b.food);
  $("quest-bonus").textContent = b.claimed
    ? "You did all of today's quests. See you tomorrow!"
    : "Do all 4 for a bonus: " + b.sparkles + " Sparkles and " + b.count + " " + food + " for the fridge.";
  const n = questsToCollect();
  $("quests-claim").classList.toggle("hidden", n === 0);
  $("quests-claim").textContent = n === 1 ? "Collect prize" : "Collect " + n + " prizes";
}

const FOOD_PLURALS = { apple: "apples", carrot: "carrots", cookie: "cookies", pancake: "pancakes", yogurt: "yogurt bowls", milk: "milks", bread: "breads", cheese: "cheeses" };

function foodName(food) {
  return FOOD_PLURALS[food] || food;
}

$("quests-claim").onclick = async () => {
  const result = await act(() => backend.claimQuests());
  if (!result) return;
  state = result.state;
  questInfo = result.quests;
  refreshPanel();
  showQuestDot();
  fillQuests();
  fillToday();
  let text = "You got " + result.sparkles + " Sparkles.";
  if (result.bonus) text += " All quests done, so there's a bonus too, plus " + questInfo.bonus.count + " " + foodName(result.food) + " in the fridge!";
  if (result.bonus) filmThenPopup("quests", {}, "All quests done!", text, state.pet.skin);
  else showPopup("Quest prize!", text, state.pet.skin);
  music.sfx("chime");
};

function fillMail() {
  const mail = todaysMail(Object.keys(state.pet.visitors || {}));
  markMailRead();
  $("mail-date").textContent = mail.date + ". Weather: " + mail.weather;
  const paper = $("mail-paper");
  paper.innerHTML = "";
  const add = (tag, text, cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    paper.append(el);
  };
  if (hasNewVersion()) {
    const r = RELEASES[0];
    add("h3", "What's new in version " + r.version);
    for (const line of r.items) add("p", "- " + line);
    markVersionSeen();
    showVersion();
  }
  add("h3", "News");
  for (const n of mail.news) {
    add("p", n.title, "mail-headline");
    add("p", n.text);
  }
  add("h3", mail.extra.title);
  add("p", mail.extra.text, mail.extra.kind === "letter" ? "mail-letter" : "");
  add("h3", "Tip of the day");
  add("p", mail.tip);
  add("p", "A new Pocket Post comes every day.", "mail-date");
}

function fillNews() {
  markVersionSeen();
  showVersion();
  const list = $("news-list");
  list.innerHTML = "";
  for (const r of RELEASES) {
    const h = document.createElement("h3");
    h.textContent = "Version " + r.version + ", " + releaseDate(r.on);
    list.append(h);
    const ul = document.createElement("ul");
    for (const line of r.items) {
      const li = document.createElement("li");
      li.textContent = line;
      ul.append(li);
    }
    list.append(ul);
  }
}

function showVersion() {
  $("version-label").textContent = "v" + GAME_VERSION;
}
showVersion();

function fillPotions() {
  const left = luckyLeft(state);
  $("lucky-text").textContent = left > 0 ? "Lucky potion: games give double Sparkles for " + hoursText(left / 1000) + " more." : "";
  const box = $("potion-list");
  box.innerHTML = "";
  for (const id of Object.keys(POTIONS)) {
    const p = POTIONS[id];
    const have = (state.pet.potions || {})[id] || 0;
    const draw = c => {
      c.save();
      c.scale(2, 2);
      drawBottle(c, p.color, 5, 3, have > 0);
      c.restore();
    };
    box.append(card(draw, p.name + ", " + have + " left. " + p.text, "Drink",
      have > 0 ? () => backend.drinkPotion(id).then(r => {
        toast("Gulp! Your Pal drank the " + p.name.toLowerCase() + ". " + p.text + ".");
        pal.hop = 0.4;
        return r;
      }) : null, false, have === 0));
  }
}

function fillFridge() {
  const pet = state.pet;
  const taste = TASTES[pet.skin];
  $("taste-text").textContent = "The " + SKINS[pet.skin].name.toLowerCase() + " loves " + taste.likes +
    " and doesn't like " + taste.dislikes + ".";
  const box = $("fridge-list");
  box.innerHTML = "";
  for (const food of shopOrder(Object.keys(RULES.foods), f => RULES.foods[f].price, f => RULES.foods[f].marketOnly)) {
    const rule = RULES.foods[food];
    const have = pet.pantry[food] || 0;
    const name = rule.label || food[0].toUpperCase() + food.slice(1);
    const draw = c => {
      drawIcon(c, food, 6, 8);
      if (have > 1) drawIcon(c, food, 14, 12);
    };
    if (rule.marketOnly) {
      if (have > 0) box.append(card(draw, name + ", " + have + " left", "Only at the supermarket", null));
      continue;
    }
    if (rule.season) {
      if (have > 0) box.append(card(draw, name + ", " + have + " left", "From the " + SEASONS[rule.season].name, null));
      continue;
    }
    const el = card(draw, name + ", " + have + " left", "Buy 1 for " + rule.price,
      () => backend.buyFood(food, 1), taste.likes === food);
    const five = document.createElement("button");
    five.className = "light";
    five.textContent = "Buy 5 for " + rule.price * 5;
    five.onclick = async () => {
      const result = await act(() => backend.buyFood(food, 5));
      if (result) {
        state = result;
        refreshPanel();
        fillFridge();
      }
    };
    el.append(five);
    box.append(el);
  }
}

function fillSoaps() {
  $("soap-count").textContent = ownedSoaps().length + " of " + Object.keys(SOAPS).length +
    " soaps collected. Pick one, then rub your Pal in the tub. Fancy soaps make baths more fun.";
  soapCards($("soap-list"), fillSoaps);
}

function soapCards(box, refresh) {
  const owned = ownedSoaps();
  const picked = pickedSoap();
  box.innerHTML = "";
  for (const id of shopOrder(Object.keys(SOAPS), id => SOAPS[id].price, id => SOAPS[id].gift && !owned.includes(id))) {
    const soap = SOAPS[id];
    const has = owned.includes(id);
    const draw = c => {
      px(c, 8, 12, 12, 7, has ? soap.color : "#3a2c26");
      px(c, 9, 12, 4, 2, "#f4ead8");
      if (has) for (const [bx, by] of [[6, 6], [16, 4], [20, 9]]) px(c, bx, by, 2, 2, soap.color);
    };
    const text = has || !soap.gift ? soap.name : "??? (a present from a visitor)";
    if (has) {
      const el = card(draw, text, id === picked ? "Using" : "Use", null, id === picked);
      const button = el.querySelector("button");
      button.disabled = id === picked;
      button.onclick = () => {
        localStorage.setItem(SOAP_KEY, id);
        refresh();
      };
      box.append(markNewCard(el, id));
    } else if (soap.gift) {
      box.append(card(draw, text, null, null, false, true));
    } else {
      box.append(card(draw, text, "Buy " + soap.price + " Sparkles", () => backend.buyItem(id)));
    }
  }
}

function fillVisitors() {
  const met = state.pet.visitors;
  const ids = Object.keys(VISITORS);
  $("visitor-count").textContent = Object.keys(met).length + " / " + ids.length +
    " met. Visitors come to the garden while you're away. After " + VISITS_FOR_GIFT +
    " visits most of them bring a present that brings new visitors.";
  const box = $("visitor-list");
  box.innerHTML = "";
  for (const id of ids) {
    const v = VISITORS[id];
    const visits = met[id] || 0;
    const tier = VISITOR_TIERS[v.tier];
    const row = document.createElement("div");
    row.className = "visitor-row" + (visits ? "" : " unmet");
    const small = document.createElement("canvas");
    small.width = 12;
    small.height = 8;
    drawVisitor(small.getContext("2d"), id, 6 - Math.floor(v.rows[0].length / 2), 8 - v.rows.length, !visits);
    const text = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = (visits ? v.name : "???") + "  " + tier.name + " " + "*".repeat(tier.stars);
    const info = document.createElement("p");
    if (!visits) {
      info.textContent = "Hint: " + v.hint;
    } else {
      info.textContent = "Visits: " + visits + ". Left you " + v.souvenir + ".";
      if (v.gift) {
        const gift = ITEMS[v.gift].name;
        info.textContent += visits >= VISITS_FOR_GIFT ? " Gave you: " + gift + "." : " Brings a present after " + VISITS_FOR_GIFT + " visits.";
      }
    }
    text.append(title, info);
    if (visits) {
      const friend = document.createElement("p");
      friend.className = "small";
      friend.textContent = friendshipText(friendshipWith(id)) + " Tap to read your chats.";
      text.append(friend);
      row.classList.add("tappable");
      row.onclick = () => showVisitorLog(id);
    }
    row.append(small, text);
    box.append(row);
  }
}

function friendshipText(f) {
  const mood = friendMood(f);
  if (mood === "warm") return "Best friends!";
  if (mood === "grumpy") return "A bit grumpy with you.";
  if (f > 0) return "Friends " + "\u2665".repeat(f);
  if (f < 0) return "Not so happy with you.";
  return "Just met.";
}

// what a visitor and your Pal said, newest chat first
async function showVisitorLog(id) {
  const v = VISITORS[id];
  const box = $("visitor-list");
  box.innerHTML = "";
  $("visitor-count").textContent = v.name + ". " + friendshipText(friendshipWith(id));
  const back = document.createElement("button");
  back.className = "light";
  back.textContent = "Back to the book";
  back.onclick = fillVisitors;
  box.append(back);
  const chats = await act(() => backend.visitorLog(id));
  if (!chats) return;
  if (!chats.length) {
    const p = document.createElement("p");
    p.textContent = "No chats saved yet. Say goodbye at the end of a chat and it gets written down here.";
    box.append(p);
    return;
  }
  for (const chat of [...chats].reverse()) {
    const page = document.createElement("div");
    page.className = "chat-log";
    const when = document.createElement("p");
    when.className = "small";
    when.textContent = new Date(chat.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
    page.append(when);
    for (const line of chat.lines) {
      const p = document.createElement("p");
      const who = document.createElement("b");
      who.textContent = (line.who === "v" ? v.name : state.pet.name) + ": ";
      p.append(who, document.createTextNode(line.text));
      page.append(p);
    }
    box.append(page);
  }
}

function drawBigBook(c, coverId, bookmarkId) {
  const cover = BOOK_STYLES[coverId];
  c.clearRect(0, 0, 48, 24);
  px(c, 12, 2, 24, 20, "#241a18");
  px(c, 13, 2, 22, 19, cover.color);
  px(c, 13, 21, 22, 1, "#d8cfc4");
  px(c, 15, 4, 18, 1, "#241a18");
  px(c, 15, 18, 18, 1, "#241a18");
  if (cover.sticker) {
    px(c, 22, 9, 4, 4, cover.sticker);
    px(c, 15, 6, 2, 2, cover.sticker);
    px(c, 31, 15, 2, 2, cover.sticker);
  }
  px(c, 31, 18, 2, 6, BOOK_STYLES[bookmarkId].color);
}

let bookDream = null;

// plays the dream of a page again, as a little film right under the page you picked
function watchDream(animal, pageNo, pageEl) {
  document.querySelectorAll(".dream-film").forEach(v => v.remove());
  const film = document.createElement("div");
  film.className = "dream-film";
  const view = document.createElement("canvas");
  view.width = DREAM_W;
  view.height = DREAM_H;
  const caption = document.createElement("p");
  caption.id = "dream-caption";
  const buttons = document.createElement("div");
  buttons.className = "row";
  const again = document.createElement("button");
  again.className = "light";
  again.textContent = "Watch again";
  const close = document.createElement("button");
  close.className = "light";
  close.textContent = "Close the dream";
  close.onclick = () => {
    bookDream = null;
    film.remove();
  };
  buttons.append(again, close);
  film.append(view, caption, buttons);
  pageEl.after(film);
  film.scrollIntoView({ behavior: "smooth", block: "nearest" });
  const c = view.getContext("2d");

  function play() {
    const started = performance.now();
    bookDream = started;
    again.disabled = true;
    function frame(now) {
      if (bookDream !== started || $("scrapbook-box").classList.contains("hidden")) return;
      const t = Math.min(DREAM_LENGTH, (now - started) / 1000);
      drawDreamFilm(c, animal, pageNo, t);
      dreamCaption(dreamCaptionAt(animal, pageNo, t));
      if (t >= DREAM_LENGTH) {
        again.disabled = false;
        return;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  again.onclick = play;
  play();
}

function fillScrapbook() {
  const pet = state.pet;
  bookDream = null;
  $("scrapbook-title").textContent = pet.name + "'s scrapbook";
  drawBigBook($("scrapbook-canvas").getContext("2d"), pet.book.cover, pet.book.bookmark);
  const pages = Object.values(pet.pages).reduce((a, b) => a + b, 0);
  $("scrapbook-intro").textContent = "Far away is the Hollow Wood, where the lanterns used to glow all night." +
    " One by one they went dark, and the animals followed the warm windows of your house." +
    " When your Pal sleeps it sometimes dreams of the past. Play as an animal, reach its level and put it to bed" +
    " to find its next page (one new page a day). Pages found: " + pages + ".";

  const list = $("story-list");
  list.innerHTML = "";
  const level = levelFromXp(pet.xp);
  for (const animal of Object.keys(STORIES)) {
    if (!state.skins.includes(animal)) continue;
    const found = pet.pages[animal] || 0;
    const heading = document.createElement("h3");
    heading.textContent = "The " + SKINS[animal].name.toLowerCase() + "'s story (" + found + " / " + STORY_LEVELS.length + ")";
    list.append(heading);
    STORIES[animal].forEach((text, i) => {
      const p = document.createElement("p");
      p.className = "story-page" + (i < found ? "" : " locked");
      if (i < found) {
        p.textContent = (i + 1) + ". " + text + " ";
        const watch = document.createElement("button");
        watch.className = "light";
        watch.textContent = "Watch the dream";
        watch.onclick = () => watchDream(animal, i + 1, p);
        p.append(watch);
      } else {
        const need = STORY_LEVELS[i];
        p.textContent = (i + 1) + ". ??? " + (level >= need && i === found
          ? "Put the " + SKINS[animal].name.toLowerCase() + " to bed to dream it."
          : "Dream it as the " + SKINS[animal].name.toLowerCase() + " at level " + need + ".");
      }
      list.append(p);
    });
  }

  fillFilmList();
  bookStyleCards($("book-style-list"));
}

function bookStyleCards(box) {
  const pet = state.pet;
  box.innerHTML = "";
  for (const id of shopOrder(Object.keys(BOOK_STYLES), id => BOOK_STYLES[id].price)) {
    const style = BOOK_STYLES[id];
    const has = isFreeItem(id) || state.items.includes(id);
    const using = pet.book[style.slot] === id;
    const draw = c => {
      if (style.slot === "cover") drawBookIcon(c, 10, 8, style.color, "#d8cfc4", style.sticker);
      else px(c, 13, 4, 3, 18, style.color);
    };
    let label, work = null;
    if (using) label = "Using";
    else if (has) {
      label = "Use";
      const next = { ...pet.book, [style.slot]: id };
      work = () => backend.setBook(next.cover, next.bookmark);
    } else {
      label = "Buy " + style.price + " Sparkles";
      work = () => backend.buyItem(id);
    }
    box.append(markNewCard(card(draw, style.name, label, work, using), id));
  }
}

$("redeem-btn").onclick = async () => {
  const result = await act(() => backend.redeemCode($("code-input").value));
  if (!result) return;
  if (!result.ok) {
    $("code-msg").textContent = result.message;
    return;
  }
  state = result.state;
  refreshPanel();
  $("code-input").value = "";
  $("code-msg").textContent = "";
  const animal = SKINS[result.skin].name;
  if (result.kind === "skin") {
    const rare = SKINS[result.skin].secret ? " It's a super rare one!" : "";
    filmThenPopup("newfriend", { skin: result.skin }, "New animal!", "You unlocked the " + animal + "." + rare + " Find it in Skins.", result.skin);
  } else {
    const money = currencyName(result.skin);
    showPopup("+" + result.amount + " " + money + "!",
      "You already have the " + animal + ", so this code turned into " + money +
      ". Spend them in the " + animal + " shop (Special shops button).",
      result.skin, SPECIAL_SHOPS[result.skin].icon);
  }
  pal.hop = 0.4;
};

function showPopup(title, text, skinId, icon = null) {
  $("popup-title").textContent = title;
  $("popup-text").textContent = text;
  const c = $("popup-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawPal(c, skinId, 10, 12, "happy");
  if (icon) {
    drawIcon(c, icon, 2, 2);
    drawIcon(c, icon, 33, 6);
  }
  $("popup").classList.remove("hidden");
}

$("popup-ok").onclick = () => $("popup").classList.add("hidden");

function showLevelUp(from, to) {
  let sparkles = 0;
  for (let level = from + 1; level <= to; level++) sparkles += levelReward(level);
  let text = state.pet.name + " is now level " + to + "! You got " + sparkles + " Sparkles.";
  for (let level = from + 1; level <= to; level++) {
    const item = levelItem(level);
    if (item) text += " And a present: the " + ITEMS[item].name + "! It's in the Wardrobe.";
  }
  const unlocked = Object.values(ITEMS).filter(i => i.minLevel > from && i.minLevel <= to);
  if (unlocked.length) text += " New in the shops: " + unlocked.map(i => i.name).join(", ") + ".";
  text += " Next level gives " + levelReward(to + 1) + " Sparkles.";
  filmThenPopup("levelup", { level: to }, "Level up!", text, state.pet.skin);
  pal.hop = 0.4;
}

// treasures are the really pricey things you save up for
function addTreasureTag(card, label) {
  card.classList.add("treasure");
  const tag = document.createElement("div");
  tag.className = "treasure-tag";
  tag.textContent = "Treasure";
  label.append(tag);
}

function itemPrice(item) {
  return item.price + " " + (item.animal ? currencyName(item.animal) : "Sparkles");
}

// clothes you can't get here yet: level presents, game prizes, level locked and supermarket only ones
function itemLocked(id) {
  const item = ITEMS[id];
  if (state.items.includes(id)) return false;
  return !!item.levelReward || item.price === 0 || item.minLevel > levelFromXp(state.pet.xp) ||
    (item.marketOnly && !PLACES[room]);
}

function itemOrder(ids) {
  return shopOrder(ids, id => ITEMS[id].price, itemLocked);
}

// skinId: which animal to draw the item on
function itemCard(id, skinId, refresh) {
  const item = ITEMS[id];
  const pet = state.pet;
  const has = state.items.includes(id);
  const wearing = pet.outfit[item.slot] === id;
  const canWear = !item.animal || item.animal === pet.skin;

  const card = document.createElement("div");
  card.className = "skin-card" + (wearing ? " picked" : "");
  card.dataset.item = id;
  const small = document.createElement("canvas");
  small.width = 28;
  small.height = 28;
  const outfit = skinId === pet.skin ? { ...pet.outfit, [item.slot]: id } : { [item.slot]: id };
  drawPal(small.getContext("2d"), skinId, 4, 10, "happy", false, outfit, skinId === pet.skin ? activeDye() : null);
  const label = document.createElement("div");
  label.textContent = item.name;
  if (item.treasure) addTreasureTag(card, label);
  const button = document.createElement("button");
  let work = null;
  if (wearing) {
    button.textContent = "Take off";
    work = () => backend.takeOff(item.slot);
  } else if (has && canWear) {
    button.textContent = "Wear";
    work = () => backend.wearItem(id);
  } else if (has) {
    button.textContent = "Owned";
    button.disabled = true;
  } else if (item.levelReward) {
    button.textContent = "Level " + item.levelReward + " present";
    button.disabled = true;
  } else if (item.secretPrize) {
    button.textContent = "??? Find every secret";
    button.disabled = true;
  } else if (item.townPrize) {
    button.textContent = "Fill the " + TOWN_BOOK[item.townPrize].book.toLowerCase() + " (" + TOWN_BOOK[item.townPrize].name + ")";
    button.disabled = true;
  } else if (item.price === 0) {
    const a = achievementFor(id);
    button.textContent = "Score " + a.score + " in " + GAMES[a.game].name;
    button.disabled = true;
  } else if (item.minLevel && levelFromXp(pet.xp) < item.minLevel) {
    button.textContent = "Unlocks at level " + item.minLevel + " (" + itemPrice(item) + ")";
    button.disabled = true;
  } else if (item.marketOnly && !PLACES[room]) {
    button.textContent = "Only at the supermarket";
    button.disabled = true;
  } else {
    button.textContent = "Buy " + itemPrice(item);
    work = () => item.marketOnly ? backend.shopItem(id) : backend.buyItem(id);
  }
  button.onclick = async () => {
    const result = await act(work);
    if (result) {
      state = result;
      refreshPanel();
      refresh();
    }
  };
  card.append(small, label, button);
  return markNewCard(card, id);
}

function fillWardrobe() {
  const pet = state.pet;
  const box = $("wardrobe-list");
  box.innerHTML = "";
  for (const slot of Object.keys(SLOTS)) {
    // Sparkle items, plus the special items this animal owns
    const ids = Object.keys(ITEMS).filter(id => {
      const item = ITEMS[id];
      if (item.slot !== slot) return false;
      if (item.levelReward || item.townPrize || item.secretPrize) return true;
      if (item.price === 0) return achievementFor(id) !== undefined;
      if (item.boutique || item.season) return state.items.includes(id);
      return !item.animal || (item.animal === pet.skin && state.items.includes(id));
    });
    const heading = document.createElement("h3");
    heading.textContent = SLOTS[slot];
    const row = document.createElement("div");
    row.className = "skin-grid";
    for (const id of itemOrder(ids)) row.append(itemCard(id, pet.skin, fillWardrobe));
    box.append(heading, row);
  }
}

// one shop for every code animal you have
function fillSpecialShops() {
  const box = $("special-list");
  box.innerHTML = "";
  const animals = Object.keys(SPECIAL_SHOPS).filter(a => state.skins.includes(a));
  if (animals.length === 0) {
    box.textContent = "Unlock an animal with a secret code first. A second code for the same animal gives you its own special money.";
    return;
  }
  for (const animal of animals) {
    const heading = document.createElement("h3");
    heading.textContent = SKINS[animal].name + " shop: you have " + (state.wallets[animal] || 0) + " " + currencyName(animal);
    const row = document.createElement("div");
    row.className = "skin-grid";
    const ids = Object.keys(ITEMS).filter(id => ITEMS[id].animal === animal);
    for (const id of itemOrder(ids)) row.append(itemCard(id, animal, fillSpecialShops));
    box.append(heading, row);
  }
}

$("signout-btn").onclick = async () => {
  await backend.signOut();
  state = null;
  shownLevel = null;
  closeBoxes();
  start();
};


// ---------- main loop ----------

let lastTime = performance.now();
let barTimer = 0;

function loop(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (minigame) {
    canvas.style.cursor = "";
    // the game waits while its how-to-play cards are open
    if (!tourActive() && !gamePaused) minigame.update(dt);
    minigame.draw(ctx);
    drawTourHighlight(ctx);
    if (!minigame.over) $("hud").textContent = minigame.hudText();
  } else if (state && state.pet) {
    updateHome(dt);
    drawHome();
    barTimer -= dt;
    if (barTimer <= 0) {
      barTimer = 1;
      refreshBars();
    }
  }
  requestAnimationFrame(loop);
}

// ---------- loading screen ----------
// a little Pal walks along the bar and lights a lantern every few steps

const LOADING_TEXTS = ["Lighting the lanterns...", "Fluffing the pillows...", "Baking waffles...", "Waking up your Pal..."];
const XMAS_LOADING_TEXTS = ["Hanging the stockings...", "Lighting the lanterns...", "Baking gingerbread...", "Waking up your Pal..."];

// at Christmas every Pal on the loading screen gets a Santa hat, the first one is the cat
const SANTA_HAT = {
  x: 4, y: -5,
  colors: { r: "#b0362c", R: "#d8584a", D: "#8a2a24", w: "#f4ead8", W: "#c8bcaa" },
  rows: [
    ".........ww.",
    ".......DDwW.",
    ".....rrrD...",
    "...rRRrrrD..",
    "..rRrrrrrrr.",
    ".wwwwwwwwww.",
    ".WwwWwwWwwW.",
  ],
};

function drawLoadingPal(c, skin, x, y) {
  drawPal(c, skin, x, y, "happy");
  if (currentSeason() === "christmas") drawGrid(c, SANTA_HAT.rows, Math.round(x) + SANTA_HAT.x, Math.round(y) + SANTA_HAT.y, SANTA_HAT.colors);
}

function showLoading(work, texts = LOADING_TEXTS, skin = "dog", onDone = null) {
  const c = $("loading-canvas").getContext("2d");
  const started = performance.now();
  const seconds = 1.8;
  let finished = false;
  work.finally(() => (finished = true));

  function frame(now) {
    const t = Math.min(1, (now - started) / 1000 / seconds);
    const progress = finished ? t : Math.min(t, 0.9);
    c.clearRect(0, 0, 128, 40);

    // lanterns light up when the Pal walks past
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 25;
      const lit = progress * 108 + 8 > x;
      px(c, x, 4, 1, 4, "#4a3220");
      px(c, x - 2, 8, 5, 6, "#3e2818");
      px(c, x - 1, 9, 3, 4, lit ? "#e8c860" : "#5a4a30");
      if (lit) {
        c.fillStyle = "rgba(232, 200, 96, 0.18)";
        c.fillRect(x - 5, 5, 11, 12);
      }
    }

    // the bar
    px(c, 8, 32, 112, 6, "#6e5440");
    px(c, 9, 33, 110, 4, "#3a2c26");
    px(c, 9, 33, Math.round(110 * progress), 4, "#d8b060");

    const walkX = 2 + progress * 100;
    const step = Math.floor(now / 150) % 2;
    drawLoadingPal(c, skin, walkX, 15 + step);

    $("loading-text").textContent = texts[Math.min(texts.length - 1, Math.floor(progress * texts.length))];
    if (progress >= 1) {
      if (onDone) onDone();
      $("loading").classList.add("fade");
      setTimeout(() => $("loading").classList.add("hidden"), 400);
      return;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (currentSeason() === "christmas") {
  $("loading-text").textContent = XMAS_LOADING_TEXTS[0];
  showLoading(start(), XMAS_LOADING_TEXTS, "cat");
} else {
  showLoading(start());
}
// the scripts after this one (hotspots, market, photo...) must be loaded before the first frame draws
document.addEventListener("DOMContentLoaded", () => requestAnimationFrame(loop));
