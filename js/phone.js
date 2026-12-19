// The phone: a button under the game opens a little phone with apps.
// Chat with friends and the town chat (phrases and Pal stickers only, no typing, players are kids),
// Photos (send room photos to friends, camera photos never leave the device),
// Ads for code animals and places in town, News, and Parcels (from js/surprises.js when it's there).
// The database side is sql/037_phone.sql

const phone = {
  open: false,
  app: "home",
  view: null,        // phone_view: code, friends, askedMe, iAsked, blocked
  chatWith: null,    // friend code of the open chat, or "town"
  messages: [],
  friend: null,
  draft: { phrase: null, sticker: null, photo: null },
  picker: null,      // "words", "stickers" or null
  wordGroup: "hi",
  stickerSkin: null,
  unread: 0,
  asks: 0,
  photoUrls: {},
  poll: null,
  busy: false,
  lastSeenUnread: 0,
};

const PHONE_APPS = [
  { id: "chat",    name: "Chats" },
  { id: "town",    name: "Town chat", account: true },
  { id: "camera",  name: "Camera" },
  { id: "photos",  name: "Photos" },
  { id: "ads",     name: "Pawgram" },
  { id: "news",    name: "News" },
  { id: "parcels", name: "Paw Express" },
  { id: "weather", name: "Weather" },
  { id: "calendar", name: "Calendar" },
  { id: "trails", name: "Trails" },
  { id: "settings", name: "Settings" },
];

// 12x12 pixel app icons
const PHONE_ICONS = {
  chat: { bg: "#6e8a4a", colors: { w: "#f4ead8", k: "#241a18", p: "#c98a7e" }, rows: [
    "............",
    ".wwwwwwwww..",
    ".wwwwwwwww..",
    ".wkwkwkwww..",
    ".wwwwwwwww..",
    ".wwwwwwwww..",
    "..ww........",
    "..w..ppppp..",
    "....ppppppp.",
    "....ppppppp.",
    "........pp..",
    "............",
  ]},
  town: { bg: "#8a5a3a", colors: { w: "#f4ead8", r: "#a8443a", y: "#e8c860", k: "#241a18" }, rows: [
    "............",
    ".....rr.....",
    "....rrrr....",
    "...rrrrrr...",
    "..rrrrrrrr..",
    "..wwwwwwww..",
    "..wywwwwyw..",
    "..wwwkkwww..",
    "..wwwkkwww..",
    "..wwwkkwww..",
    "............",
    "............",
  ]},
  camera: { bg: "#a8443a", colors: { k: "#241a18", b: "#6a4a32", u: "#4a6a8a", w: "#f4ead8", y: "#e8c050" }, rows: [
    "............",
    "...kkkk.....",
    "..kbbbbk....",
    "kkkkkkkkkkkk",
    "kbbbbkkbbbyk",
    "kbbbkuukbbbk",
    "kbbkuwuukbbk",
    "kbbkuuuukbbk",
    "kbbbkuukbbbk",
    "kbbbbkkbbbbk",
    "kkkkkkkkkkkk",
    "............",
  ]},
  photos: { bg: "#4e6a8a", colors: { k: "#241a18", g: "#8a8a84", w: "#f4ead8", b: "#80aad8" }, rows: [
    "............",
    "....kkk.....",
    ".kkkkkkkkkk.",
    ".kgggggggwk.",
    ".kggwwwgggk.",
    ".kgwbbbwggk.",
    ".kgwbbbwggk.",
    ".kggwwwgggk.",
    ".kggggggggk.",
    ".kkkkkkkkkk.",
    "............",
    "............",
  ]},
  ads: { bg: "#c45a6a", colors: { w: "#f4ead8", p: "#f4b0b8" }, rows: [
    "............",
    ".wwwwwwwwww.",
    ".w........w.",
    ".w.pp..pp.w.",
    ".w.pppppp.w.",
    ".w.pppppp.w.",
    ".w..pppp..w.",
    ".w...pp...w.",
    ".w........w.",
    ".w..www...w.",
    ".wwwwwwwwww.",
    "............",
  ]},
  news: { bg: "#c8b89a", colors: { k: "#241a18", w: "#f4ead8", g: "#8a7a6a" }, rows: [
    "............",
    ".kkkkkkkkkk.",
    ".kwwwwwwwwk.",
    ".kwkkkkkkwk.",
    ".kwwwwwwwwk.",
    ".kwgggwgggk.",
    ".kwgggwgggk.",
    ".kwgggwgggk.",
    ".kwwwwwwwwk.",
    ".kkkkkkkkkk.",
    "............",
    "............",
  ]},
  settings: { bg: "#5a5a64", colors: { w: "#d8d8e0", g: "#9a9aa8", k: "#241a18" }, rows: [
    "............",
    ".....ww.....",
    "..w.wwww.w..",
    "..wwwwwwww..",
    "...wwkkww...",
    ".wwwk..kwww.",
    ".wwwk..kwww.",
    "...wwkkww...",
    "..wwwwwwww..",
    "..w.wwww.w..",
    ".....ww.....",
    "............",
  ]},
  weather: { bg: "#6a9ac8", colors: { y: "#e8c860", w: "#f4ead8" }, rows: [
    "............",
    "...y........",
    ".y.yyy.y....",
    "..yyyyy.....",
    ".yyyyyyy....",
    "..yyyywww...",
    ".y.yywwwwww.",
    "...wwwwwwwww",
    "..wwwwwwwww.",
    "............",
    "............",
    "............",
  ]},
  calendar: { bg: "#e8dcc4", colors: { r: "#a8443a", k: "#241a18", w: "#f8f2e6", g: "#8a7a6a" }, rows: [
    "............",
    "..k.....k...",
    ".rrrrrrrrrr.",
    ".rrrrrrrrrr.",
    ".wwwwwwwwww.",
    ".wgwgwgwgww.",
    ".wwwwwwwwww.",
    ".wgwgwrrgww.",
    ".wwwwwrrwww.",
    ".wgwgwgwgww.",
    ".wwwwwwwwww.",
    "............",
  ]},
  trails: { bg: "#6e8a4a", colors: { r: "#c4405a", w: "#f4ead8", b: "#5a8ad8", g: "#8aa05a" }, rows: [
    "............",
    "....rrr.....",
    "...rrwrr....",
    "...rrrrr....",
    "....rrr.....",
    ".....r......",
    "..b..r......",
    ".b.b........",
    "b...b..bb...",
    ".....bb..b..",
    "..........b.",
    "............",
  ]},
  parcels: { bg: "#6e4e30", colors: { b: "#c8904a", d: "#8a5a2a", r: "#a8443a", k: "#241a18" }, rows: [
    "............",
    "....r..r....",
    ".....rr.....",
    ".kkkkrrkkkk.",
    ".kbbbrrbbbk.",
    ".kbbbrrbbbk.",
    ".krrrrrrrrk.",
    ".kdddrrdddk.",
    ".kdddrrdddk.",
    ".kkkkkkkkkk.",
    "............",
    "............",
  ]},
};

function phoneIcon(id) {
  const icon = PHONE_ICONS[id];
  const c = document.createElement("canvas");
  c.width = 12;
  c.height = 12;
  const g = c.getContext("2d");
  drawGrid(g, icon.rows, 0, 0, icon.colors);
  c.className = "phone-icon-art";
  c.style.background = icon.bg;
  return c;
}

function pel(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function phoneButton(text, onclick, cls = "light") {
  const b = pel("button", cls, text);
  b.onclick = onclick;
  return b;
}

function needsAccount() {
  return guest;
}

// ---------- opening and closing ----------

function openPhone(app = "home") {
  if (typeof minigame !== "undefined" && minigame) return;
  closeBoxes();
  $("phone-box").classList.remove("hidden");
  phone.open = true;
  music.sfx("pop");
  showApp(app === "home" ? "lock" : app);
  phoneClock();
}

function phoneIsOpen() {
  return phone.open && !$("phone-box").classList.contains("hidden");
}

// ---------- how the phone looks: wallpapers, the Pal on it, the lock screen ----------
// Kept in this browser only (localStorage), one per account, like the photo album

const PHONE_WALLS = {
  plum:    { name: "Plum",      css: "linear-gradient(#3a2c40, #6e4e30 70%, #8a5a3a)" },
  night:   { name: "Night sky", css: "radial-gradient(circle at 20% 15%, #f4ead8 0 1px, transparent 2px) 0 0 / 37px 41px, radial-gradient(circle at 70% 60%, #e8c860 0 1px, transparent 2px) 0 0 / 53px 47px, linear-gradient(#101830, #2e2a4a)" },
  forest:  { name: "Forest",    css: "linear-gradient(#2a3a24, #4e5a30 60%, #6e8a4a)" },
  ocean:   { name: "Ocean",     css: "linear-gradient(#80aad8, #30506a 60%, #1c2a40)" },
  sunset:  { name: "Sunset",    css: "linear-gradient(#e8a070, #c86a5a 45%, #5a3a4e)" },
  berry:   { name: "Berry",     css: "linear-gradient(#d88a9a, #8a4a68)" },
  mint:    { name: "Mint",      css: "linear-gradient(#c8e8d0, #8cc8a8)" },
  cocoa:   { name: "Cocoa",     css: "linear-gradient(#8a5a3a, #3a2418)" },
  snow:    { name: "Snow",      css: "radial-gradient(circle, #fff 0 2px, transparent 3px) 0 0 / 22px 22px, linear-gradient(#a8b8d0, #e0e8f0)" },
  hearts:  { name: "Hearts",    css: "radial-gradient(circle at 35% 40%, #e88a9a 0 3px, transparent 4px) 0 0 / 28px 28px, radial-gradient(circle at 65% 40%, #e88a9a 0 3px, transparent 4px) 0 0 / 28px 28px, linear-gradient(#f4d8dc, #e8b0b8)" },
  dots:    { name: "Dots",      css: "radial-gradient(circle, #e8c860 0 4px, transparent 5px) 0 0 / 26px 26px, #6a4a5e" },
  stripes: { name: "Stripes",   css: "repeating-linear-gradient(45deg, #8cc8a8 0 14px, #f4ead8 14px 28px)" },
  checks:  { name: "Picnic",    css: "repeating-conic-gradient(#c45a6a 0 25%, #f4ead8 0 50%) 0 0 / 32px 32px" },
  rainbow: { name: "Rainbow",   css: "linear-gradient(#e88a9a, #e8c860, #8cc8a8, #80aad8, #a890c8)" },
};

const LOOK_DEFAULT = { lock: { wall: "night", photo: null }, home: { wall: "plum", photo: null }, pal: null, mood: "hi", battery: 100, batteryAt: 0 };

function lookKey() {
  return "pocket-pals-phone-" + (typeof albumOwner === "function" ? albumOwner() : "local");
}

function phoneLook() {
  if (phone.look && phone.lookKey === lookKey()) return phone.look;
  let look = null;
  try { look = JSON.parse(localStorage.getItem(lookKey()) || "null"); } catch (e) {}
  phone.look = { ...LOOK_DEFAULT, ...(look || {}) };
  phone.lookKey = lookKey();
  return phone.look;
}

function saveLook() {
  try {
    localStorage.setItem(lookKey(), JSON.stringify(phone.look));
  } catch (e) {
    toast("This browser is full, the photo didn't fit. Try a colour instead!");
    phone.look.lock.photo = phone.look.home.photo = null;
  }
}

// "none", or a sticker id. The default is the animal you're playing as
function lookPal() {
  const look = phoneLook();
  if (look.pal === "none") return null;
  const skin = look.pal && (state.skins || []).includes(look.pal) ? look.pal : state.pet.skin;
  return skin + ":" + (STICKER_MOODS.some(m => m.id === look.mood) ? look.mood : "hi");
}

function paintPhoneWall(screen, which) {
  const w = phoneLook()[which];
  if (w.photo) {
    screen.style.background = "url(" + w.photo + ") center / cover, #241a18";
  } else {
    screen.style.background = (PHONE_WALLS[w.wall] || PHONE_WALLS.plum).css;
  }
}

// a pretend battery, just for fun: goes down while the phone is open, never runs out,
// fills up again slowly while it's closed
function batteryNow() {
  const look = phoneLook();
  const now = Date.now();
  const mins = look.batteryAt ? (now - look.batteryAt) / 60000 : 0;
  let b = look.battery;
  b += phoneIsOpen() ? -mins / 1.5 : mins / 3;
  b = Math.max(3, Math.min(100, b));
  look.battery = b;
  look.batteryAt = now;
  return Math.round(b);
}

function showBattery() {
  const b = batteryNow();
  const box = $("phone-battery");
  box.querySelector("b").textContent = b + "%";
  const fill = box.querySelector("i");
  fill.style.width = b + "%";
  fill.style.background = b <= 15 ? "#c4504a" : b <= 35 ? "#e8c860" : "#8cc8a8";
  saveLook();
}

function drawLock(screen) {
  paintPhoneWall(screen, "lock");
  const d = new Date();
  const lock = pel("div", "phone-lock");
  lock.append(pel("div", "phone-lock-time", String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0")));
  lock.append(pel("div", "phone-lock-date", d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })));
  const pal = lookPal();
  if (pal) {
    const img = pel("img", "phone-wall-pal");
    img.src = stickerCanvas(pal, 96).toDataURL();
    img.alt = "";
    lock.append(img);
  }
  const notes = pel("div", "phone-lock-notes");
  const note = text => notes.append(pel("div", "phone-lock-note", text));
  if (phone.asks) note(phone.asks === 1 ? "Someone wants to be your friend" : phone.asks + " friend asks");
  if (phone.unread) note(phone.unread === 1 ? "1 new message" : phone.unread + " new messages");
  if (parcelsWaiting()) note("A parcel is at your door!");
  for (const id of folkContacts()) {
    const n = folkUnread(id);
    if (n) note(FOLK[id].name + ": " + previewOf(folkLast(id)));
  }
  lock.append(notes);
  lock.append(pel("div", "phone-lock-hint", "Tap to open"));
  screen.append(lock);
  screen.onclick = () => {
    screen.onclick = null;
    music.sfx("click");
    showApp("home");
  };
}

function drawSettings(screen) {
  const look = phoneLook();
  appHeader(screen, "Settings");
  const body = pel("div", "phone-body");
  screen.append(body);
  const which = phone.settingsFor || "lock";

  const tabs = pel("div", "phone-groups");
  for (const [id, name] of [["lock", "Lock screen"], ["home", "Home screen"]]) {
    tabs.append(phoneButton(name, () => { phone.settingsFor = id; showApp("settings"); }, "light small-btn" + (which === id ? " picked" : "")));
  }
  body.append(tabs);

  const preview = pel("div", "phone-preview");
  const w = look[which];
  preview.style.background = w.photo ? "url(" + w.photo + ") center / cover" : (PHONE_WALLS[w.wall] || PHONE_WALLS.plum).css;
  const pal = lookPal();
  if (pal) {
    const img = pel("img");
    img.src = stickerCanvas(pal, 72).toDataURL();
    preview.append(img);
  }
  body.append(preview);

  body.append(pel("h4", null, "Wallpaper"));
  const walls = pel("div", "phone-walls");
  for (const [id, wall] of Object.entries(PHONE_WALLS)) {
    const b = pel("button", "phone-wall-pick" + (!w.photo && w.wall === id ? " picked" : ""));
    b.style.background = wall.css;
    b.title = wall.name;
    b.append(pel("span", null, wall.name));
    b.onclick = () => {
      look[which] = { wall: id, photo: null };
      saveLook();
      showApp("settings");
    };
    walls.append(b);
  }
  body.append(walls);
  body.append(phoneButton(w.photo ? "Pick another photo" : "Use one of my photos", () => pickWallPhoto(which), "light"));
  body.append(phoneButton("Same on both screens", () => {
    look[which === "lock" ? "home" : "lock"] = { ...look[which] };
    saveLook();
    toast("Lock screen and home screen match now!");
  }, "light"));

  body.append(pel("h4", null, "Pal on the screen"));
  const skins = pel("div", "phone-groups");
  const none = phoneButton("None", () => { look.pal = "none"; saveLook(); showApp("settings"); }, "light small-btn" + (look.pal === "none" ? " picked" : ""));
  skins.append(none);
  for (const s of STICKER_SKINS.filter(s => (state.skins || []).includes(s))) {
    const shown = look.pal !== "none" && (look.pal || state.pet.skin) === s;
    const b = pel("button", "light small-btn phone-skin" + (shown ? " picked" : ""));
    const c = document.createElement("canvas");
    c.width = 20;
    c.height = 22;
    drawPal(c.getContext("2d"), s, 0, 5, "happy");
    b.append(c);
    b.title = SKINS[s].name;
    b.onclick = () => { look.pal = s; saveLook(); showApp("settings"); };
    skins.append(b);
  }
  body.append(skins);
  if (look.pal !== "none") {
    const moods = pel("div", "phone-sticker-grid");
    const skin = (lookPal() || "dog:hi").split(":")[0];
    for (const m of STICKER_MOODS) {
      const b = pel("button", "phone-sticker-pick" + (look.mood === m.id ? " picked" : ""));
      const img = pel("img");
      img.src = stickerCanvas(skin + ":" + m.id, 72).toDataURL();
      img.alt = m.word;
      b.append(img);
      b.onclick = () => { look.mood = m.id; saveLook(); showApp("settings"); };
      moods.append(b);
    }
    body.append(moods);
  }
  body.append(pel("p", "phone-note", "Battery " + batteryNow() + "%. Don't worry, it never runs out and charges by itself while the phone is closed."));
}

// any album photo can be a wallpaper, camera ones too: it stays in this browser
async function pickWallPhoto(which) {
  let photos = [];
  try {
    photos = await albumList();
  } catch (e) {}
  if (!photos.length) {
    toast("No photos yet. Tap Camera on the phone to take one!");
    return;
  }
  const over = pel("div", "phone-over");
  const box = pel("div", "phone-menu");
  box.append(pel("b", null, "Pick a photo"));
  const grid = pel("div", "phone-photo-grid");
  for (const p of photos.slice(0, 20)) {
    const url = URL.createObjectURL(p.blob);
    const cell = pel("button", "phone-photo-cell");
    const img = pel("img");
    img.src = url;
    cell.append(img);
    cell.onclick = async () => {
      over.remove();
      phoneLook()[which] = { wall: phoneLook()[which].wall, photo: await smallPhoto(url) };
      saveLook();
      showApp("settings");
    };
    grid.append(cell);
  }
  box.append(grid, phoneButton("Never mind", () => over.remove(), "light"));
  over.append(box);
  $("phone-screen").append(over);
}

// a phone screen is tall, so keep the middle of the photo, small enough for localStorage
function smallPhoto(url) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const h = Math.min(480, img.height);
      const w = Math.round(h * 9 / 16);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      const sh = img.height;
      const sw = sh * 9 / 16;
      g.drawImage(img, (img.width - sw) / 2, 0, sw, sh, 0, 0, w, h);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function phoneClock() {
  if (!phoneIsOpen()) {
    phone.open = false;
    stopChatPoll();
    return;
  }
  const d = new Date();
  $("phone-clock").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  showBattery();
  setTimeout(phoneClock, 5000);
}

function showApp(app, arg) {
  phone.app = app;
  stopChatPoll();
  const screen = $("phone-screen");
  screen.className = "phone-screen app-" + app;
  screen.innerHTML = "";
  screen.style.background = "";
  screen.onclick = null;
  const draw = {
    lock: drawLock, settings: drawSettings,
    home: drawPhoneHome, chat: drawFriends, talk: drawChat, town: drawChat,
    photos: drawPhotos, ads: drawAds, post: drawNewPost, news: drawNews, parcels: drawExpress,
    weather: drawWeatherApp, calendar: drawCalendar, trails: drawTrails,
  }[app];
  draw(screen, arg);
}

function appHeader(screen, title, back = "home") {
  const h = pel("div", "phone-head");
  const b = phoneButton("<", () => showApp(back), "light phone-back");
  b.title = "Back";
  h.append(b, pel("b", null, title));
  screen.append(h);
  return h;
}

// ---------- home screen ----------

function drawPhoneHome(screen) {
  paintPhoneWall(screen, "home");
  const wall = pel("div", "phone-wall");
  const pal = lookPal();
  if (pal) {
    const img = pel("img", "phone-wall-pal");
    img.src = stickerCanvas(pal, 96).toDataURL();
    img.alt = "";
    wall.append(img);
  }
  screen.append(wall);
  const grid = pel("div", "phone-apps");
  for (const app of PHONE_APPS) {
    const b = pel("button", "phone-app");
    b.append(phoneIcon(app.id), pel("span", null, app.name));
    const count = app.id === "chat" ? phone.unread + phone.asks + folkUnreadAll() : app.id === "parcels" ? parcelsWaiting() : app.id === "ads" ? pawgramNew() : 0;
    if (count > 0) b.append(pel("i", "phone-badge", String(count > 9 ? "9+" : count)));
    b.onclick = () => app.id === "camera" ? openPhoto() : showApp(app.id);
    grid.append(b);
  }
  screen.append(grid);
}

function signUpNote(screen, what) {
  screen.append(pel("p", "phone-note", what + " needs an account, so other players know it's you. Sign up and you also get 100 free Sparkles!"));
}

// ---------- friends ----------

async function loadPhoneView() {
  phone.view = await backend.phoneView();
  phone.asks = phone.view.askedMe.length;
  phone.unread = phone.view.friends.reduce((n, f) => n + (f.unread || 0), 0);
  phoneDot();
}

function personRow(p, ...buttons) {
  const row = pel("div", "phone-person");
  if (p.avatar) {
    const c = document.createElement("canvas");
    c.width = 24;
    c.height = 24;
    c.getContext("2d").drawImage(p.avatar, 0, 0);
    c.className = "phone-folk-face";
    row.append(c);
  } else {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    drawProfilePicture(c, p.card);
    row.append(c);
  }
  const who = pel("div", "phone-who");
  who.append(pel("b", null, p.card.name), pel("small", null, p.preview != null ? p.preview : p.card.petName + ", level " + p.card.level));
  row.append(who);
  if (p.unread) row.append(pel("i", "phone-badge", String(p.unread)));
  for (const b of buttons) row.append(b);
  return row;
}

// ---------- profiles on the phone ----------

function myPhoneCard() {
  const p = myProfile();
  const pet = state.pet;
  return {
    name: guest ? "You (guest)" : "You", petName: pet.name, avatar: p.avatar || pet.skin, frame: p.frame, motto: p.motto,
    titleName: (titleChoices(state).find(t => t.id === p.title) || STARTER_TITLE).name,
    level: levelFromXp(pet.xp), animals: state.skins.length,
    visitors: Object.keys(pet.visitors).length, achievements: (state.milestones || []).length,
    dye: (p.avatar || pet.skin) === pet.skin ? activeDye() : null, mine: true,
  };
}

function showProfile(card) {
  const over = pel("div", "phone-over");
  const box = pel("div", "phone-menu phone-profile");
  const big = document.createElement("canvas");
  big.width = 32;
  big.height = 32;
  drawProfilePicture(big, card);
  big.className = "phone-profile-pic";
  box.append(big, profileCard(card));
  if (card.mine && !guest) box.append(phoneButton("Change my profile", () => { over.remove(); openBox("profile-box"); fillProfile(); }, "big"));
  box.append(phoneButton("Close", () => over.remove(), "light"));
  over.append(box);
  over.onclick = e => { if (e.target === over) over.remove(); };
  $("phone-screen").append(over);
}

function myProfileRow() {
  const card = myPhoneCard();
  const row = personRow({ card, preview: card.titleName + " \u00b7 " + card.petName + ", level " + card.level });
  row.classList.add("tap", "phone-me");
  row.onclick = () => showProfile(card);
  return row;
}

function previewOf(m) {
  if (!m) return "";
  const text = m.text || (m.phrase ? phraseText(m.phrase) : m.photo ? "Photo" : m.sticker ? "Sticker" : "");
  return (m.mine ? "You: " : "") + text;
}

async function drawFriends(screen) {
  appHeader(screen, "Chats");
  const body = pel("div", "phone-body");
  screen.append(body);
  body.append(myProfileRow());

  // the townsfolk, newest chat first
  folkDailyTexts();
  const folkRows = folkContacts().map(id => ({ id, last: folkLast(id) }))
    .sort((a, b) => ((b.last && b.last.at) || 0) - ((a.last && a.last.at) || 0));
  const folkBox = pel("div");
  folkBox.append(pel("h4", null, "Townsfolk"));
  for (const { id, last } of folkRows) {
    const row = personRow({ card: folkCard(id), avatar: folkAvatar(id), unread: folkUnread(id), preview: previewOf(last) || FOLK[id].job });
    row.classList.add("tap");
    row.onclick = () => showApp("talk", "folk:" + id);
    folkBox.append(row);
  }
  folkBox.append(pel("p", "phone-note", "Chat with someone in town and they get your number too."));

  if (needsAccount()) {
    body.append(folkBox);
    body.append(pel("h4", null, "Friends"));
    signUpNote(body, "Chatting with other players");
    return;
  }
  const loading = pel("p", "phone-note", "Loading...");
  body.append(loading, folkBox);
  try {
    await loadPhoneView();
  } catch (e) {
    loading.textContent = e.message;
    return;
  }
  if (phone.app !== "chat") return;
  loading.remove();
  const v = phone.view;
  const top = pel("div");

  if (v.askedMe.length) {
    top.append(pel("h4", null, "Want to be your friend"));
    for (const p of v.askedMe) {
      top.append(personRow(p,
        phoneButton("Yes", () => phoneDo(() => backend.phoneAnswer(p.code, true), "chat"), "big small-btn"),
        phoneButton("No", () => phoneDo(() => backend.phoneAnswer(p.code, false), "chat"), "light small-btn")));
    }
  }
  top.append(pel("h4", null, "Friends"));
  top.prepend(myProfileRow());
  body.firstChild.remove();
  if (!v.friends.length) top.append(pel("p", "phone-note", "No friends yet. Add someone with their friend code below, or say hi in the Town chat!"));
  for (const p of v.friends) {
    const row = personRow(p);
    row.classList.add("tap");
    row.onclick = () => showApp("talk", p.code);
    top.append(row);
  }
  body.prepend(top);

  const more = pel("div");
  more.append(pel("h4", null, "Add a friend"));
  const mine = pel("div", "phone-code");
  mine.append(pel("small", null, "My friend code"), pel("b", null, v.code));
  mine.append(pel("small", null, "Tell it to a friend you know, and they can add you."));
  more.append(mine);
  const add = pel("div", "phone-add");
  const input = pel("input");
  input.placeholder = "Friend code";
  input.maxLength = 8;
  input.autocapitalize = "characters";
  input.spellcheck = false;
  input.oninput = () => (input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
  add.append(input, phoneButton("Add", () => phoneDo(() => backend.phoneAsk(input.value), "chat"), "big"));
  more.append(add);
  if (v.iAsked.length) {
    more.append(pel("h4", null, "Waiting for a yes"));
    for (const p of v.iAsked) {
      more.append(personRow(p, phoneButton("Cancel", () => phoneDo(() => backend.phoneUnfriend(p.code), "chat"), "light small-btn")));
    }
  }
  if (v.blocked.length) {
    const d = pel("details", "phone-blocked");
    d.append(pel("summary", null, "Blocked (" + v.blocked.length + ")"));
    for (const p of v.blocked) d.append(personRow(p, phoneButton("Unblock", () => phoneDo(() => backend.phoneUnblock(p.code), "chat"), "light small-btn")));
    more.append(d);
  }
  body.append(more);
}

// runs a phone call to the database, shows its message and draws the app again
async function phoneDo(fn, app, arg) {
  if (phone.busy) return;
  phone.busy = true;
  try {
    const r = await fn();
    if (r && r.message) toast(r.message);
    if (app) showApp(app, arg);
    return r;
  } catch (e) {
    toast(e.message);
  } finally {
    phone.busy = false;
  }
}

// ---------- a chat, with a friend or the whole town ----------

function drawChat(screen, code) {
  const town = phone.app === "town";
  phone.chatWith = town ? "town" : code;
  phone.messages = [];
  const head = appHeader(screen, town ? "Town chat" : "...", town ? "home" : "chat");
  if (town && needsAccount()) return signUpNote(screen, "The town chat");
  const folkId = !town && String(code).startsWith("folk:") ? code.slice(5) : null;
  if (!town && !folkId) {
    const more = phoneButton("...", () => friendMenu(), "light phone-more");
    more.title = "More";
    head.append(more);
  }
  const list = pel("div", "phone-messages");
  list.id = "phone-messages";
  if (town) list.append(pel("p", "phone-note", "Everyone in town can see this. Tap someone's message to add them as a friend, block or report them."));
  screen.append(list);
  screen.append(composer());
  phone.draft = { phrase: null, sticker: null, photo: phone.draft.photo && !town ? phone.draft.photo : null };
  fillDraft();
  refreshChat(true);
  phone.poll = setInterval(() => refreshChat(false), online && !folkId ? 5000 : 1500);
}

function stopChatPoll() {
  if (phone.poll) clearInterval(phone.poll);
  phone.poll = null;
}

async function refreshChat(first) {
  if (!phoneIsOpen()) return stopChatPoll();
  const who = phone.chatWith;
  let r;
  try {
    r = who === "town" ? await backend.phoneTown()
      : who.startsWith("folk:") ? folkChatView(who.slice(5))
      : await backend.phoneChat(who);
  } catch (e) {
    if (first) toast(e.message);
    if (first && who !== "town") showApp("chat");
    return;
  }
  if (phone.chatWith !== who) return;
  showMessages(r);
}

function showMessages(r) {
  const list = $("phone-messages");
  if (!list) return;
  if (r.friend) {
    phone.friend = r.friend;
    const title = document.querySelector(".phone-head b");
    if (title) title.textContent = r.friend.card.name;
  }
  const last = phone.messages.length ? phone.messages[phone.messages.length - 1].id : 0;
  const lastNew = r.messages.length ? r.messages[r.messages.length - 1].id : 0;
  if (last === lastNew && phone.messages.length === r.messages.length) return;
  const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
  phone.messages = r.messages;
  list.querySelectorAll(".phone-msg").forEach(m => m.remove());
  for (const m of r.messages) list.append(messageBubble(m, m.id > last && last > 0));
  if (nearBottom || !last) list.scrollTop = list.scrollHeight;
  if (lastNew > last && last > 0 && !r.messages[r.messages.length - 1].mine) music.sfx("pop");
  if (phone.chatWith !== "town") loadUnread();
  phoneDot();
}

function messageBubble(m, fresh) {
  const town = phone.chatWith === "town";
  const b = pel("div", "phone-msg " + (m.mine ? "mine" : "theirs"));
  if (town && !m.mine && m.card) {
    const who = pel("div", "phone-msg-who");
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    drawProfilePicture(c, m.card);
    who.append(c, pel("b", null, m.card.name));
    who.onclick = e => {
      e.stopPropagation();
      showProfile(m.card);
    };
    b.append(who);
  }
  if (m.photo) {
    const img = pel("img", "phone-photo");
    img.alt = "A photo";
    (typeof m.photo === "string" ? Promise.resolve(m.photo) : phonePhotoUrl(m.photo)).then(url => {
      if (url) img.src = url;
      else img.replaceWith(pel("small", null, "(photo is gone)"));
    });
    img.onclick = e => {
      e.stopPropagation();
      bigPhoto(img.src);
    };
    b.append(img);
  }
  if (m.sticker && stickerValid(m.sticker)) {
    const s = stickerImg(m.sticker, 120);
    if (!fresh) s.classList.add("calm");
    b.append(s);
  }
  if (m.phrase) b.append(pel("p", "phone-text", phraseText(m.phrase)));
  if (m.text) b.append(pel("p", "phone-text", m.text));
  b.append(pel("small", "phone-time", new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
  if (!m.mine && !String(phone.chatWith).startsWith("folk:")) b.onclick = () => messageMenu(m);
  return b;
}

async function phonePhotoUrl(id) {
  if (phone.photoUrls[id]) return phone.photoUrls[id];
  try {
    const png = await backend.phonePhoto(id);
    if (png) phone.photoUrls[id] = png;
    return png;
  } catch (e) {
    return null;
  }
}

function bigPhoto(src) {
  if (!src) return;
  const over = pel("div", "phone-over");
  const img = pel("img", "phone-big-photo");
  img.src = src;
  over.append(img, pel("small", null, "Tap to close"));
  over.onclick = () => over.remove();
  $("phone-screen").append(over);
}

// a little menu over the phone screen
function phoneMenu(title, items) {
  const over = pel("div", "phone-over");
  const box = pel("div", "phone-menu");
  box.append(pel("b", null, title));
  for (const [text, fn, cls] of items) box.append(phoneButton(text, () => { over.remove(); fn(); }, cls || "light"));
  box.append(phoneButton("Never mind", () => over.remove(), "light"));
  over.append(box);
  over.onclick = e => { if (e.target === over) over.remove(); };
  $("phone-screen").append(over);
}

function messageMenu(m) {
  if (phone.chatWith === "town") {
    phoneMenu(m.card ? m.card.name : "Someone", [
      ["See profile", () => m.card && showProfile(m.card)],
      ["Ask to be friends", () => phoneDo(() => backend.phoneAskTown(m.id))],
      ["Block them", () => {
        if (!confirm("Block them? You won't see each other's messages any more.")) return;
        phoneDo(() => backend.phoneBlockTown(m.id)).then(r => r && showMessages(r));
      }],
      ["Report this message", () => phoneDo(() => backend.phoneReport(m.id))],
    ]);
    return;
  }
  phoneMenu("This message", [["Report it to a grown up", () => phoneDo(() => backend.phoneReport(m.id))]]);
}

function friendMenu() {
  const f = phone.friend;
  if (!f) return;
  phoneMenu(f.card.name + " (" + f.card.petName + ")", [
    ["See profile", () => showProfile(f.card)],
    ["Stop being friends", () => {
      if (!confirm("Stop being friends with " + f.card.name + "?")) return;
      phoneDo(() => backend.phoneUnfriend(f.code), "chat");
    }],
    ["Block " + f.card.name, () => {
      if (!confirm("Block " + f.card.name + "? You stop being friends and they can't ask again.")) return;
      phoneDo(() => backend.phoneBlock(f.code), "chat");
    }],
  ]);
}

// ---------- writing a message: pick words, a sticker and maybe a photo ----------

function composer() {
  const box = pel("div", "phone-compose");
  box.id = "phone-compose";
  const picker = pel("div", "phone-picker hidden");
  picker.id = "phone-picker";
  const draft = pel("div", "phone-draft");
  draft.id = "phone-draft";
  const tabs = pel("div", "phone-tabs");
  tabs.append(
    phoneButton("Words", () => togglePicker("words"), "light"),
    phoneButton("Stickers", () => togglePicker("stickers"), "light"));
  if (phone.chatWith !== "town") tabs.append(phoneButton("Photo", () => showApp("photos", phone.chatWith), "light"));
  const send = phoneButton("Send", sendDraft, "big phone-send");
  send.id = "phone-send";
  tabs.append(send);
  box.append(picker, draft, tabs);
  phone.picker = null;
  return box;
}

function togglePicker(kind) {
  phone.picker = phone.picker === kind ? null : kind;
  fillPicker();
}

function fillPicker() {
  const p = $("phone-picker");
  if (!p) return;
  p.innerHTML = "";
  p.classList.toggle("hidden", !phone.picker);
  if (phone.picker === "words") {
    const groups = pel("div", "phone-groups");
    for (const g of PHONE_GROUPS) {
      const b = phoneButton(g.name, () => { phone.wordGroup = g.id; fillPicker(); }, "light small-btn" + (phone.wordGroup === g.id ? " picked" : ""));
      groups.append(b);
    }
    p.append(groups);
    const words = pel("div", "phone-words");
    for (const [id, w] of Object.entries(PHONE_PHRASES)) {
      if (w.group !== phone.wordGroup) continue;
      const b = phoneButton(w.text, () => {
        phone.draft.phrase = Number(id);
        phone.picker = null;
        fillPicker();
        fillDraft();
      }, "phone-word" + (phone.draft.phrase === Number(id) ? " picked" : ""));
      words.append(b);
    }
    p.append(words);
  }
  if (phone.picker === "stickers") {
    if (!phone.stickerSkin) phone.stickerSkin = state.pet.skin;
    const skins = pel("div", "phone-groups");
    for (const s of STICKER_SKINS) {
      const b = pel("button", "light small-btn phone-skin" + (phone.stickerSkin === s ? " picked" : ""));
      const c = document.createElement("canvas");
      c.width = 20;
      c.height = 22;
      drawPal(c.getContext("2d"), s, 0, 5, "happy");
      b.append(c);
      b.title = SKINS[s].name;
      b.onclick = () => { phone.stickerSkin = s; fillPicker(); };
      skins.append(b);
    }
    p.append(skins);
    const grid = pel("div", "phone-sticker-grid");
    for (const m of STICKER_MOODS) {
      const id = phone.stickerSkin + ":" + m.id;
      const b = pel("button", "phone-sticker-pick");
      const img = pel("img");
      img.src = stickerCanvas(id, 72).toDataURL();
      img.alt = m.word;
      b.append(img);
      b.onclick = () => {
        phone.draft.sticker = id;
        phone.picker = null;
        fillPicker();
        fillDraft();
      };
      grid.append(b);
    }
    p.append(grid);
  }
}

function fillDraft() {
  const d = $("phone-draft");
  if (!d) return;
  d.innerHTML = "";
  const { phrase, sticker, photo } = phone.draft;
  const chip = (content, clear) => {
    const c = pel("span", "phone-chip");
    c.append(content);
    const x = phoneButton("x", () => { clear(); fillDraft(); }, "light phone-x");
    x.title = "Take it out";
    c.append(x);
    d.append(c);
  };
  if (photo) {
    const img = pel("img", "phone-chip-photo");
    img.src = photo;
    chip(img, () => (phone.draft.photo = null));
  }
  if (sticker) {
    const img = pel("img", "phone-chip-sticker");
    img.src = stickerCanvas(sticker, 72).toDataURL();
    chip(img, () => (phone.draft.sticker = null));
  }
  if (phrase) chip(document.createTextNode(phraseText(phrase)), () => (phone.draft.phrase = null));
  if (!phrase && !sticker && !photo) d.append(pel("small", "phone-hint", "Pick some words, a sticker or both"));
  const send = $("phone-send");
  if (send) send.disabled = phone.chatWith === "post" ? !sticker && !photo : !phrase && !sticker && !photo;
  if (phone.chatWith === "post") fillPostPreview();
}

async function sendDraft() {
  if (phone.chatWith === "post") return sendPost();
  const { phrase, sticker, photo } = phone.draft;
  if (!phrase && !sticker && !photo) return;
  const to = phone.chatWith === "town" ? null : phone.chatWith;
  const r = await phoneDo(async () => String(to).startsWith("folk:") ? folkSend(to.slice(5), phrase, sticker, photo) : backend.phoneSend(to, phrase, sticker, photo));
  if (!r) return;
  phone.draft = { phrase: null, sticker: null, photo: null };
  fillDraft();
  music.sfx("chime");
  phone.messages = phone.messages.slice(0, -1);
  showMessages(r);
  const list = $("phone-messages");
  if (list) list.scrollTop = list.scrollHeight;
}

// ---------- photos ----------

async function drawPhotos(screen, sendTo) {
  appHeader(screen, sendTo ? "Pick a photo" : "Photos", sendTo ? null : "home");
  if (sendTo) {
    const back = screen.querySelector(".phone-back");
    back.onclick = () => showApp(sendTo === "post" ? "post" : "talk", sendTo);
  }
  const body = pel("div", "phone-body");
  screen.append(body);
  body.append(phoneButton("Take a photo", () => openPhoto(), "big"));
  body.append(pel("p", "phone-note", "Room photos can go to your friends. Photos with the camera stay on this device, they never get sent."));
  let photos = [];
  try {
    photos = await albumList();
  } catch (e) {
    body.append(pel("p", "phone-note", "This browser can't keep photos, sorry."));
    return;
  }
  if (!photos.length) body.append(pel("p", "phone-note", "No photos yet."));
  const grid = pel("div", "phone-photo-grid");
  for (const p of photos) {
    const url = URL.createObjectURL(p.blob);
    const cell = pel("button", "phone-photo-cell" + (p.share ? "" : " camera"));
    const img = pel("img");
    img.src = url;
    img.alt = p.pal || "Photo";
    cell.append(img);
    if (!p.share) cell.append(pel("small", null, p.camera ? "camera" : "old photo"));
    cell.onclick = () => photoMenu(p, url, sendTo);
    grid.append(cell);
  }
  body.append(grid);
}

function photoMenu(p, url, sendTo) {
  if (!p.share) {
    phoneMenu(p.camera ? "Camera photo" : "Old photo", [
      ["See it big", () => bigPhoto(url)],
    ]);
    toast(p.camera ? "Camera photos stay on your device. Take one in a room to send it!" : "Only new room photos can be sent. Take a new one!");
    return;
  }
  const send = async code => {
    if (needsAccount() && !String(code).startsWith("folk:")) return toast("Sign up to send photos to friends!");
    if (code === "post") {
      phone.draft.photo = await blobToDataUrl(p.share);
      return showApp("post");
    }
    phone.draft = { phrase: null, sticker: null, photo: await blobToDataUrl(p.share) };
    showApp("talk", code);
  };
  if (sendTo) return send(sendTo);
  const items = [["See it big", () => bigPhoto(url)]];
  if (!needsAccount()) items.push(["Send to a friend", () => pickFriendFor(send)], ["Post on Pawgram", () => {
    phone.draft = { phrase: null, sticker: null, photo: null };
    send("post");
  }]);
  phoneMenu("Photo", items);
}

async function pickFriendFor(send) {
  try {
    await loadPhoneView();
  } catch (e) {
    return toast(e.message);
  }
  if (!phone.view.friends.length) return toast("Add a friend first, in the Friends app!");
  phoneMenu("Send to...", phone.view.friends.slice(0, 8).map(f => [f.card.name, () => send(f.code)]));
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

// ---------- ads ----------

function adPal(skin, face = "happy", dye = null, outfit = {}) {
  return g => drawPal(g, skin, 22, 14, face, false, outfit, dye);
}

function silhouette(skin) {
  return g => {
    drawPal(g, skin, 22, 14, "normal");
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = "#2a2018";
    g.fillRect(0, 0, 64, 36);
    g.globalCompositeOperation = "source-over";
    px(g, 31, 22, 1, 1, "#e8c860");
    px(g, 35, 22, 1, 1, "#e8c860");
  };
}

function goPlace(id) {
  return () => {
    closeBoxes();
    travel(id);
  };
}

function openFromPhone(box) {
  return () => {
    if (guest && ["market-box", "code-box", "profile-box"].includes(box)) {
      toast("Sign up to use this! Guests can't use the Market or secret codes.");
      return;
    }
    openBox(box);
    if (box === "market-box" && typeof openMarket === "function") openMarket();
  };
}

function phoneAds() {
  const ads = [];
  const has = s => state.skins.includes(s);
  const codeAnimals = [
    ["raccoon", "Raccoon", "Shiny things? The Raccoon finds them all. Comes with its own Bottle cap shop!"],
    ["snowleopard", "Snow leopard", "Fluffy, spotty and never cold. Snowflake shop included!"],
    ["redfox", "Red fox", "Quick, clever and very orange. Has its own Ember shop!"],
    ["monkey", "Monkey", "Swings in with a Banana chip shop. Cheeky!"],
  ];
  for (const [id, name, line] of codeAnimals) {
    ads.push({
      tag: has(id) ? "You have it!" : "Secret code",
      title: has(id) ? name + " fan club" : "Meet the " + name + "!",
      text: has(id) ? "Got a spare " + name + " code? You get 100 of its own money for the special shop." : line + " Find a Pocket Pals code card and type it in.",
      pic: adPal(id, "happy"),
      button: ["Type a code", openFromPhone("code-box")],
      color: "#5a3a4e",
    });
  }
  ads.push(has("waffledeer")
    ? { tag: "Shh!", title: "You found the Waffle deer!", text: "Only a few players ever find it. Keep the secret!", pic: adPal("waffledeer", "happy"), color: "#6e4e30" }
    : { tag: "Rumour", title: "Who's in the bush?", text: "Something hides in the garden bushes and smells a bit like waffles. Some codes are rarer than others...", pic: silhouette("waffledeer"), color: "#2e2a1e" });

  const boutique = Object.keys(ITEMS).filter(id => ITEMS[id].boutique);
  if (boutique.length) {
    const pick = boutique[Math.floor(Date.now() / 86400000) % boutique.length];
    ads.push({
      tag: "Boutique", title: "Moth & Velvet", text: "The " + ITEMS[pick].name.toLowerCase() + " and more clothes you can't buy anywhere else in town.",
      pic: adPal(state.pet.skin, "happy", null, { [ITEMS[pick].slot]: pick }), button: ["Go there", goPlace("boutique")], color: "#4a3a5a",
    });
  }
  const dyes = Object.keys(DYE_COLORS);
  const dye = dyes[Math.floor(Date.now() / 86400000) % dyes.length];
  ads.push({
    tag: "Salon", title: "New fur, who's this?", text: DYE_COLORS[dye].name + " fur for a day at Fluff & Puff. All over, streaks or tips, from 15 Sparkles.",
    pic: adPal(state.pet.skin, "happy", { color: dye, style: "all", until: Date.now() + 86400000 }), button: ["Go to the salon", goPlace("salon")], color: "#6a4a5e",
  });
  ads.push({
    tag: "Café", title: "Crumb Café", text: "Hot cocoa warms your Pal right up. Cake, cookies and a cozy terrace.",
    pic: g => { drawPal(g, state.pet.skin, 14, 14, "yum"); drawIcon(g, "cocoa", 40, 22); }, button: ["Go to the café", goPlace("cafe")], color: "#6e4e30",
  });
  if (typeof todaysDeals === "function") {
    const deals = todaysDeals();
    if (deals.length) {
      ads.push({
        tag: "Half price", title: "Supermarket deals", text: "Today only: " + deals.map(f => f.replace(/_/g, " ")).join(" and ") + " for half price!",
        pic: g => deals.slice(0, 3).forEach((f, i) => ICONS[f] && drawIcon(g, f, 16 + i * 12, 16)), button: ["Go shopping", goPlace("market")], color: "#4e5a30",
      });
    }
  }
  if (typeof seasonOpen === "function" && seasonOpen("christmas")) {
    ads.push({
      tag: "Christmas", title: "The Christmas market is open!", text: "Hot chestnuts, the carousel and a wish tree, until " + SEASONS.christmas.until + ".",
      pic: adPal(state.pet.skin, "happy", null, { hat: ITEMS.antlers ? "antlers" : null }), button: ["Go to the market", goPlace("xmas")], color: "#6a2a24",
    });
  }
  ads.push({
    tag: "Market", title: "Trade with other players", text: "Sell a spare animal or swap clothes. Every sale fills the weekly prize pot!",
    pic: g => { drawPal(g, "cat", 6, 14, "happy"); drawPal(g, "dog", 38, 14, "happy", true); }, button: ["Open the Market", openFromPhone("market-box")], color: "#4a3220",
  });
  if (typeof PREMIUM !== "undefined") {
    for (const id of PREMIUM_BUILDINGS) {
      const p = PREMIUM[id];
      const mine = typeof hasPlace === "function" && hasPlace(id);
      ads.push({
        tag: mine ? "Yours" : "Save up", title: p.name, text: mine ? "Your Pal misses it. Pop by!" : p.about + " " + p.price + " Sparkles, level " + p.level + ".",
        pic: adPal(state.pet.skin, mine ? "happy" : "normal"), button: [mine ? "Go there" : "See it", mine ? goPlace(id) : openFromPhone("premium-box")], color: "#2e2a4a",
      });
    }
  }
  ads.push({
    tag: "Pond", title: typeof pondFrozen === "function" && pondFrozen() ? "Skating on Willow pond" : "Fishing at Willow pond",
    text: typeof pondFrozen === "function" && pondFrozen() ? "The pond froze! Grab your Pal and go skating." : "The fish are biting. Bring a snack and sit on the dock.",
    pic: g => { drawPal(g, state.pet.skin, 14, 14, "happy"); drawIcon(g, "fish", 42, 20); }, button: ["Go to the pond", goPlace("pond")], color: "#30506a",
  });
  // a different order every day
  const day = Math.floor(Date.now() / 86400000);
  return ads.map((a, i) => [((i + 1) * 2654435761 + day * 97) % 1000, a]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
}

// who posts what on Pawgram: a townsfolk id, or a shop account
const PAWGRAM_BY = {
  "Secret code": "@pocketpals", "You have it!": "@pocketpals", "Shh!": "@pocketpals", "Rumour": "@pocketpals",
  Boutique: "keeper", Salon: "alpaca", "Café": "bear", "Half price": "cashier", Christmas: "hedgehog",
  Market: "@townmarket", Yours: "@pixelpaws", "Save up": "@pixelpaws", Pond: "frog",
};

const PAWGRAM_CHATTY = ["goose", "otter", "lamb", "owl", "ferret", "rabbit", "doctor"];

function pawgramPosts() {
  const day = Math.floor(Date.now() / 86400000);
  const posts = phoneAds().map(a => ({ ...a, by: PAWGRAM_BY[a.tag] || "@pocketpals" }));
  // a few townsfolk just post about their day
  for (let i = 0; i < 3; i++) {
    const id = PAWGRAM_CHATTY[(day + i * 3) % PAWGRAM_CHATTY.length];
    const f = FOLK_PHONE[id];
    posts.splice(1 + i * 3, 0, {
      by: id, title: "", text: f.texts[(day + i) % f.texts.length], color: "#4a3a30",
      pic: g => {
        g.imageSmoothingEnabled = false;
        g.drawImage(folkAvatar(id), 0, 0, 24, 24, 20, 0, 36, 36);
      },
    });
  }
  return posts.map((p, i) => ({ ...p, key: day + ":" + i + ":" + (p.title || p.by) }));
}

function drawAds(screen) {
  const head = appHeader(screen, "Pawgram");
  const body = pel("div", "phone-body phone-feed");
  screen.append(body);
  const look = phoneLook();
  look.likes = look.likes || {};
  look.pawSeen = Date.now();
  saveLook();
  phoneDot();
  const me = pel("div", "phone-ad phone-me-card");
  me.append(pel("small", null, "Your profile"), myProfileRow());
  if (!needsAccount()) {
    const post = phoneButton("+ Post", () => {
      phone.draft = { phrase: null, sticker: null, photo: null };
      showApp("post");
    }, "phone-new-post");
    head.append(post);
  }
  body.append(me);
  const shops = pawgramPosts().map((a, i) => ({ ...a, at: Date.now() - (1 + (i * 7) % 11) * 3600000 - i * 60000 }));
  const fill = players => {
    body.querySelectorAll(".phone-ad:not(.phone-me-card)").forEach(c => c.remove());
    const all = [...shops.map(a => ({ shop: a })), ...players.map(p => ({ player: p }))]
      .sort((x, y) => (y.shop || y.player).at - (x.shop || x.player).at);
    all.forEach((x, i) => body.append(x.player ? playerPostCard(x.player) : shopPostCard(x.shop, shops.indexOf(x.shop), look)));
  };
  fill(pawgram.feed || []);
  if (!needsAccount()) loadPawgram().then(posts => phone.app === "ads" && fill(posts)).catch(e => toast(e.message));
}

function shopPostCard(a, i, look) {
  const card = pel("div", "phone-ad");
  const head = pel("div", "phone-post-head");
  const folk = FOLK[a.by] && FOLK_PHONE[a.by] && folkInSeason(a.by) ? a.by : null;
  const face = document.createElement("canvas");
  face.width = 24;
  face.height = 24;
  face.className = "phone-folk-face";
  if (folk) face.getContext("2d").drawImage(folkAvatar(folk), 0, 0);
  else {
    px(face.getContext("2d"), 0, 0, 24, 24, "#d8b060");
    drawPal(face.getContext("2d"), a.by === "@townmarket" ? "cat" : state.pet.skin, 2, 6, "happy");
  }
  const handle = folk ? "@" + FOLK[folk].name.toLowerCase().replace(/[^a-z]/g, "") : a.by;
  head.append(face, pel("b", null, handle), pel("small", null, timeAgo(a.at)));
  card.append(head);
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 36;
  const g = c.getContext("2d");
  px(g, 0, 0, 64, 36, a.color);
  for (let x = 0; x < 64; x += 8) px(g, x, 33, 4, 3, "rgba(255,255,255,0.08)");
  a.pic(g);
  card.append(c);
  const likes = 3 + ((i * 37 + Math.floor(Date.now() / 86400000) * 11) % 90);
  const liked = !!look.likes[a.key];
  const heart = phoneButton((liked ? "\u2665 " : "\u2661 ") + (likes + (liked ? 1 : 0)), () => {
    look.likes[a.key] = !look.likes[a.key];
    if (look.likes[a.key]) music.sfx("pop");
    saveLook();
    const on = look.likes[a.key];
    heart.textContent = (on ? "\u2665 " : "\u2661 ") + (likes + (on ? 1 : 0));
    heart.classList.toggle("liked", on);
  }, "light phone-like" + (liked ? " liked" : ""));
  card.append(heart);
  const cap = pel("p");
  cap.append(pel("b", null, handle + " "), (a.title ? a.title + " " : "") + a.text);
  card.append(cap);
  if (a.button) card.append(phoneButton(a.button[0], a.button[1], "big small-btn"));
  return card;
}

// ---------- news ----------

function drawNews(screen) {
  appHeader(screen, "Pocket News");
  const body = pel("div", "phone-body phone-paper");
  screen.append(body);
  body.append(pel("div", "phone-masthead", "THE POCKET NEWS"));
  if (typeof seasonOpen === "function" && seasonOpen("christmas")) {
    const end = new Date(Date.UTC(new Date().getUTCMonth() === 0 ? new Date().getUTCFullYear() : new Date().getUTCFullYear() + 1, 0, 7));
    const days = Math.max(0, Math.ceil((end - Date.now()) / 86400000));
    body.append(pel("h4", null, "Christmas in town!"));
    body.append(pel("p", null, "The Christmas market and the Christmas shop are open for " + days + " more day" + (days === 1 ? "" : "s") + ". Everything you buy stays yours."));
  }
  for (const r of RELEASES.slice(0, 6)) {
    body.append(pel("h4", null, "Version " + r.version + (typeof releaseDate === "function" ? ", " + releaseDate(r.on) : "")));
    const ul = pel("ul");
    for (const line of r.items) ul.append(pel("li", null, line));
    body.append(ul);
  }
  body.append(phoneButton("All the news", () => openBox("news-box"), "light"));
}

// ---------- parcels, js/surprises.js fills them in ----------

function phoneParcels() {
  try {
    return typeof window.PARCELS_FOR_PHONE === "function" ? window.PARCELS_FOR_PHONE() || [] : [];
  } catch (e) {
    return [];
  }
}

function parcelsWaiting() {
  return phoneParcels().filter(p => p.status === "at the door").length + (typeof expressWaiting === "function" ? expressWaiting() : 0);
}

function drawParcelRows(body, list) {
  list.forEach((p, i) => {
    const row = pel("div", "phone-parcel " + p.status.replace(/ /g, "-"));
    const c = phoneIcon("parcels");
    row.append(c);
    const info = pel("div", "phone-who");
    info.append(pel("b", null, p.name || "A parcel"));
    if (p.from) info.append(pel("small", null, "From " + p.from));
    let status = p.status;
    if (p.status === "on the way" && p.eta) {
      const mins = Math.max(1, Math.round((p.eta - Date.now()) / 60000));
      status = "On the way, about " + (mins >= 60 ? Math.round(mins / 60) + " h" : mins + " min");
    } else if (p.status === "at the door") {
      status = "At your door now!";
    } else if (p.status === "opened") {
      status = "Opened";
    }
    info.append(pel("small", "phone-status", status));
    row.append(info);
    if (p.status === "at the door" && typeof window.goToParcel === "function") {
      row.append(phoneButton("Go get it", () => { closeBoxes(); window.goToParcel(i); }, "big small-btn"));
    }
    body.append(row);
  });
}

// ---------- the red dot on the Phone button ----------

function phoneDot() {
  const folkNew = typeof folkUnreadAll === "function" ? folkUnreadAll() : 0;
  if (phone.folkSeen != null && folkNew > phone.folkSeen && !phoneIsOpen()) toast("Someone in town texted you! Look on your phone");
  phone.folkSeen = folkNew;
  const pawNew = typeof pawgramNew === "function" ? pawgramNew() : 0;
  if (phone.pawSeen != null && pawNew > phone.pawSeen && !phoneIsOpen()) toast("Someone in town commented on your Pawgram post!");
  phone.pawSeen = pawNew;
  const n = phone.unread + phone.asks + parcelsWaiting() + folkNew + pawNew;
  $("phone-dot").classList.toggle("hidden", n === 0);
}

async function loadUnread() {
  if (guest || !backend.phoneUnread) return phoneDot();
  if (online && backend.needsSignIn && backend.needsSignIn()) return;
  try {
    const r = await backend.phoneUnread();
    const before = phone.unread + phone.asks;
    const asksBefore = phone.asks;
    phone.unread = r.messages;
    phone.asks = r.asks;
    if (phone.unread + phone.asks > before && !phoneIsOpen()) {
      toast(phone.asks > asksBefore ? "Someone wants to be your friend! Look on your phone" : "New message on your phone!");
    }
  } catch (e) {}
  phoneDot();
}

setInterval(() => {
  if (document.hidden || typeof state === "undefined" || !state || !state.pet) return;
  loadUnread();
}, online ? 45000 : 15000);

$("phone-btn").onclick = () => openPhone();
$("phone-home").onclick = () => showApp("home");
