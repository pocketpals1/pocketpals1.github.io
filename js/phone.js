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
  { id: "chat",    name: "Friends",   account: true },
  { id: "town",    name: "Town chat", account: true },
  { id: "photos",  name: "Photos" },
  { id: "ads",     name: "Ads" },
  { id: "news",    name: "News" },
  { id: "parcels", name: "Parcels" },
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
  ads: { bg: "#a8443a", colors: { y: "#e8c860", w: "#f4ead8", k: "#241a18" }, rows: [
    "............",
    "........kk..",
    "......kkyk..",
    "..kkkkyyyk..",
    ".kwwwyyyyk..",
    ".kwwwyyyyk..",
    "..kkkkyyyk..",
    "...k..kkyk..",
    "...k....kk..",
    "...kk.......",
    "............",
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
  showApp(app);
  phoneClock();
}

function phoneIsOpen() {
  return phone.open && !$("phone-box").classList.contains("hidden");
}

function phoneClock() {
  if (!phoneIsOpen()) {
    phone.open = false;
    stopChatPoll();
    return;
  }
  const d = new Date();
  $("phone-clock").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  setTimeout(phoneClock, 5000);
}

function showApp(app, arg) {
  phone.app = app;
  stopChatPoll();
  const screen = $("phone-screen");
  screen.className = "phone-screen app-" + app;
  screen.innerHTML = "";
  const draw = {
    home: drawPhoneHome, chat: drawFriends, talk: drawChat, town: drawChat,
    photos: drawPhotos, ads: drawAds, news: drawNews, parcels: drawParcels,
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
  const wall = pel("div", "phone-wall");
  const skin = state && state.pet ? state.pet.skin : "dog";
  const pic = stickerCanvas(skin + ":hi", 96);
  const img = pel("img", "phone-wall-pal");
  img.src = pic.toDataURL();
  img.alt = "";
  wall.append(img);
  screen.append(wall);
  const grid = pel("div", "phone-apps");
  for (const app of PHONE_APPS) {
    const b = pel("button", "phone-app");
    b.append(phoneIcon(app.id), pel("span", null, app.name));
    const count = app.id === "chat" ? phone.unread + phone.asks : app.id === "parcels" ? parcelsWaiting() : 0;
    if (count > 0) b.append(pel("i", "phone-badge", String(count > 9 ? "9+" : count)));
    b.onclick = () => showApp(app.id);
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
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  drawProfilePicture(c, p.card);
  row.append(c);
  const who = pel("div", "phone-who");
  who.append(pel("b", null, p.card.name), pel("small", null, p.card.petName + ", level " + p.card.level));
  row.append(who);
  if (p.unread) row.append(pel("i", "phone-badge", String(p.unread)));
  for (const b of buttons) row.append(b);
  return row;
}

async function drawFriends(screen) {
  appHeader(screen, "Friends");
  if (needsAccount()) return signUpNote(screen, "Chatting with friends");
  const body = pel("div", "phone-body");
  screen.append(body);
  body.append(pel("p", "phone-note", "Loading..."));
  try {
    await loadPhoneView();
  } catch (e) {
    body.innerHTML = "";
    body.append(pel("p", "phone-note", e.message));
    return;
  }
  if (phone.app !== "chat") return;
  body.innerHTML = "";
  const v = phone.view;

  const mine = pel("div", "phone-code");
  mine.append(pel("small", null, "My friend code"), pel("b", null, v.code));
  mine.append(pel("small", null, "Tell it to a friend you know, and they can add you."));
  body.append(mine);

  const add = pel("div", "phone-add");
  const input = pel("input");
  input.placeholder = "Friend code";
  input.maxLength = 8;
  input.autocapitalize = "characters";
  input.spellcheck = false;
  input.oninput = () => (input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, ""));
  add.append(input, phoneButton("Add", () => phoneDo(() => backend.phoneAsk(input.value), "chat"), "big"));
  body.append(add);

  if (v.askedMe.length) {
    body.append(pel("h4", null, "Want to be your friend"));
    for (const p of v.askedMe) {
      body.append(personRow(p,
        phoneButton("Yes", () => phoneDo(() => backend.phoneAnswer(p.code, true), "chat"), "big small-btn"),
        phoneButton("No", () => phoneDo(() => backend.phoneAnswer(p.code, false), "chat"), "light small-btn")));
    }
  }

  body.append(pel("h4", null, "Friends"));
  if (!v.friends.length) body.append(pel("p", "phone-note", "No friends yet. Add someone with their friend code, or say hi in the Town chat!"));
  for (const p of v.friends) {
    const row = personRow(p);
    row.classList.add("tap");
    row.onclick = () => showApp("talk", p.code);
    body.append(row);
  }

  if (v.iAsked.length) {
    body.append(pel("h4", null, "Waiting for a yes"));
    for (const p of v.iAsked) {
      body.append(personRow(p, phoneButton("Cancel", () => phoneDo(() => backend.phoneUnfriend(p.code), "chat"), "light small-btn")));
    }
  }
  if (v.blocked.length) {
    const d = pel("details", "phone-blocked");
    d.append(pel("summary", null, "Blocked (" + v.blocked.length + ")"));
    for (const p of v.blocked) d.append(personRow(p, phoneButton("Unblock", () => phoneDo(() => backend.phoneUnblock(p.code), "chat"), "light small-btn")));
    body.append(d);
  }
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
  if (!town) {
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
  phone.poll = setInterval(() => refreshChat(false), online ? 5000 : 2000);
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
    r = who === "town" ? await backend.phoneTown() : await backend.phoneChat(who);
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
    b.append(who);
  }
  if (m.photo) {
    const img = pel("img", "phone-photo");
    img.alt = "A photo";
    phonePhotoUrl(m.photo).then(url => {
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
  b.append(pel("small", "phone-time", new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })));
  if (!m.mine) b.onclick = () => messageMenu(m);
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
  if (send) send.disabled = !phrase && !sticker && !photo;
}

async function sendDraft() {
  const { phrase, sticker, photo } = phone.draft;
  if (!phrase && !sticker && !photo) return;
  const to = phone.chatWith === "town" ? null : phone.chatWith;
  const r = await phoneDo(() => backend.phoneSend(to, phrase, sticker, photo));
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
    back.onclick = () => showApp("talk", sendTo);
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
    if (needsAccount()) return toast("Sign up to send photos to friends!");
    phone.draft = { phrase: null, sticker: null, photo: await blobToDataUrl(p.share) };
    showApp("talk", code);
  };
  if (sendTo) return send(sendTo);
  const items = [["See it big", () => bigPhoto(url)]];
  if (!needsAccount()) items.push(["Send to a friend", () => pickFriendFor(send)]);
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

function drawAds(screen) {
  appHeader(screen, "Ads");
  const body = pel("div", "phone-body phone-feed");
  screen.append(body);
  for (const a of phoneAds()) {
    const card = pel("div", "phone-ad");
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 36;
    const g = c.getContext("2d");
    px(g, 0, 0, 64, 36, a.color);
    for (let i = 0; i < 64; i += 8) px(g, i, 33, 4, 3, "rgba(255,255,255,0.08)");
    a.pic(g);
    card.append(c);
    card.append(pel("span", "phone-tag", a.tag), pel("b", null, a.title), pel("p", null, a.text));
    if (a.button) card.append(phoneButton(a.button[0], a.button[1], "big small-btn"));
    body.append(card);
  }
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
  return phoneParcels().filter(p => p.status === "at the door").length;
}

function drawParcels(screen) {
  appHeader(screen, "Parcels");
  const body = pel("div", "phone-body");
  screen.append(body);
  const list = phoneParcels();
  if (!list.length) {
    body.append(pel("p", "phone-note", "No parcels yet. Sometimes a parcel comes to your door, check back later!"));
    return;
  }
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
  const n = phone.unread + phone.asks + parcelsWaiting();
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
