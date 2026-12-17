// Photo mode: pose your Pal, add stickers and a frame, snap a picture
// The background is the room you're in, or the camera if you allow it
// Photos go into an album in IndexedDB on this device and you can save them as a file.
// Room photos also keep a small png that can be sent to a friend on the phone (js/phone.js),
// camera photos never leave the device

const PHOTO_DB = "pocket-pals-photos";
const MAX_PHOTOS = 60;
const MAX_STICKERS = 30;

const PHOTO_POSES = [
  // every pose moves the body or adds something, so it still shows when glasses hide the eyes
  // glassesUp pushes glasses onto the head so the face can be seen
  { id: "smile", name: "Smile", face: "happy", fx: "sparkles" },
  { id: "hello", name: "Hello", face: "happy", fx: "wave" },
  { id: "wink", name: "Wink", face: "wink", glassesUp: true, tilt: 0.14, fx: "twinkle" },
  { id: "love", name: "Love", face: "happy", paws: ["hug", "hug"], fx: "hearts" },
  { id: "jump", name: "Jump", face: "happy", jump: true, paws: ["up", "up"] },
  { id: "silly", name: "Silly", face: "eat", glassesUp: true, tilt: -0.22, fx: "dizzy" },
  { id: "yum", name: "Yum", face: "yum", tilt: 0.12, paws: ["hold"], fx: "cookie" },
  { id: "sleepy", name: "Sleepy", face: "sleep", glassesUp: true, tilt: 0.18, fx: "zzz" },
  { id: "grumpy", name: "Grumpy", face: "sad", glassesUp: true, paws: ["cross"], fx: "cloud" },
];

const PHOTO_FILTERS = [
  { id: "none", name: "Normal" },
  { id: "old", name: "Old photo" },
  { id: "bw", name: "Black and white" },
  { id: "cozy", name: "Cozy" },
  { id: "moon", name: "Moonlight" },
  { id: "candy", name: "Candy" },
  { id: "pixel", name: "Pixels" },
];

// color filters as a 3x3 color mix plus an added amount, per channel
const FILTER_MIX = {
  old: [[0.39, 0.77, 0.19], [0.35, 0.69, 0.17], [0.27, 0.53, 0.13], [10, 0, -10]],
  bw: [[0.3, 0.59, 0.11], [0.3, 0.59, 0.11], [0.3, 0.59, 0.11], [0, 0, 0]],
  cozy: [[1.12, 0.05, 0], [0.02, 1.02, 0], [0, 0, 0.82], [8, 2, -6]],
  moon: [[0.62, 0.1, 0.05], [0.08, 0.72, 0.1], [0.1, 0.15, 0.95], [-6, 4, 26]],
  candy: [[1.25, -0.15, 0.1], [-0.1, 1.1, 0], [0.05, -0.1, 1.25], [18, 0, 14]],
};

const PAW_ROWS = [".oo.", "obbo", "obbo", ".oo."];
const WAVE_ROWS = [".oo.", "obbo", "obpo", "obbo", ".obo", "..ob"];

const PHOTO_ICONS = {
  cloud: { colors: { c: "#6e6a7a", C: "#8a8698", d: "#8aa0a8" }, rows: [
    "..CCC...",
    ".CcccCC.",
    "cccccccc",
    ".cccccc.",
    "d..d..d.",
    ".d..d..d",
  ]},
  star: { colors: { s: "#e8c860", o: "#b08a3a" }, rows: [
    "..s..",
    ".sss.",
    "sssss",
    ".sos.",
    "s...s",
  ]},
  sparkle: { colors: { w: "#f4ead8", s: "#e8c860" }, rows: [
    "..w..",
    "..s..",
    "wsSsw",
    "..s..",
    "..w..",
  ]},
  note: { colors: { n: "#6a5a9a" }, rows: [
    "..nnn",
    "..n.n",
    "..n.n",
    "nnn.n",
    "nn.nn",
  ]},
  flower: { colors: { p: "#c98a9e", y: "#e8c860", g: "#6e8a4a" }, rows: [
    ".p.p.",
    "ppypp",
    ".ppp.",
    "..g..",
    ".gg..",
  ]},
  crown: { colors: { s: "#e8c860", r: "#a8443a", o: "#b08a3a" }, rows: [
    "s.s.s",
    "sssss",
    "srsrs",
    "ooooo",
  ]},
  lantern: { colors: { k: "#4a3220", l: "#e8c860", o: "#c0703a" }, rows: [
    "..k..",
    ".kkk.",
    ".lol.",
    ".lll.",
    ".kkk.",
  ]},
};
PHOTO_ICONS.sparkle.colors.S = "#f4ead8";

const PHOTO_STICKERS = ["heart", "star", "sparkle", "flower", "crown", "note", "lantern", "zzz", "ball", "apple", "cookie", "fish", "acorn", "snowflake", "bubble"];

const PHOTO_FRAMES = [
  { id: "none", name: "No frame" },
  { id: "wood", name: "Wood" },
  { id: "snapshot", name: "Snapshot" },
  { id: "hearts", name: "Hearts" },
  { id: "stars", name: "Night stars" },
  { id: "lanterns", name: "Lanterns" },
];

const photo = {
  open: false,
  where: "room",
  facing: "environment",
  stream: null,
  roomSnap: null,
  pose: "smile",
  flip: false,
  size: 1,
  pal: { x: 0.5, y: 0.6 },
  stickers: [],
  frame: "none",
  filter: "none",
  drag: null,
  lastBlob: null,
};

function stickerGrid(name) {
  return PHOTO_ICONS[name] || ICONS[name];
}

// ---------- the album, kept in IndexedDB on this device only ----------

function albumDb() {
  if (albumDb.promise) return albumDb.promise;
  albumDb.promise = new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error("no IndexedDB"));
    const req = indexedDB.open(PHOTO_DB, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
      store.createIndex("owner", "owner");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  albumDb.promise.catch(() => (albumDb.promise = null));
  return albumDb.promise;
}

function idbDone(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// every account on this computer gets its own album
function albumOwner() {
  if (guest) return "guest";
  try {
    if (online && backend.session) return JSON.parse(atob(backend.session.accessToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;
  } catch (e) {}
  return "local";
}

async function albumList() {
  const db = await albumDb();
  const store = db.transaction("photos").objectStore("photos");
  const all = await idbDone(store.index("owner").getAll(albumOwner()));
  return all.sort((a, b) => b.at - a.at);
}

// share: a small png of a room photo that can be sent to friends on the phone (js/phone.js).
// Camera photos never get one, they stay on this device
async function albumAdd(blob, palName, share = null, camera = false) {
  const db = await albumDb();
  const store = db.transaction("photos", "readwrite").objectStore("photos");
  await idbDone(store.add({ owner: albumOwner(), at: Date.now(), pal: palName, blob, share, camera }));
}

// the room photo again at 256x144, twice the game's own pixels, so it stays small and sharp
function sharePhotoBlob() {
  if (photo.where !== "room") return Promise.resolve(null);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 144;
  renderPhoto(c.getContext("2d"));
  return new Promise(resolve => c.toBlob(resolve, "image/png"));
}

async function albumDelete(id) {
  const db = await albumDb();
  await idbDone(db.transaction("photos", "readwrite").objectStore("photos").delete(id));
}

function downloadPhoto(blob, at) {
  const d = new Date(at || Date.now());
  const name = "pocket-pals-" + d.toISOString().slice(0, 19).replace(/[:T]/g, "-") + ".jpg";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// the album page in the scrapbook
let albumUrls = [];

async function fillAlbum() {
  const grid = $("album-list");
  const note = $("album-count");
  albumUrls.forEach(u => URL.revokeObjectURL(u));
  albumUrls = [];
  grid.innerHTML = "";
  $("album-view").classList.add("hidden");
  let photos;
  try {
    photos = await albumList();
  } catch (e) {
    note.textContent = "This browser can't keep photos, sorry. You can still take them and save them as a file.";
    return;
  }
  note.textContent = photos.length
    ? photos.length + " photo" + (photos.length === 1 ? "" : "s") + ". They're only on this device."
    : "No photos yet. Tap Photo under the game to take one!";
  for (const p of photos) {
    const url = URL.createObjectURL(p.blob);
    albumUrls.push(url);
    const img = document.createElement("img");
    img.src = url;
    img.alt = (p.pal || "Pal") + ", " + new Date(p.at).toLocaleDateString();
    img.onclick = () => showAlbumPhoto(p, url);
    grid.append(img);
  }
}

function showAlbumPhoto(p, url) {
  const view = $("album-view");
  view.classList.remove("hidden");
  $("album-big").src = url;
  $("album-date").textContent = (p.pal ? p.pal + ", " : "") + new Date(p.at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  $("album-save").onclick = () => downloadPhoto(p.blob, p.at);
  $("album-delete").onclick = async () => {
    if (!confirm("Delete this photo? It can't come back.")) return;
    await albumDelete(p.id);
    fillAlbum();
  };
  view.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("album-close").onclick = () => $("album-view").classList.add("hidden");
$("album-take").onclick = () => openPhoto();

// ---------- the photo window ----------

function openPhoto() {
  if (minigame) return;
  if (talk) {
    toast("Wait until the chat is over, then take a photo!");
    return;
  }
  photo.roomSnap = snapRoom();
  photo.pose = "smile";
  photo.stickers = [];
  photo.size = 1;
  photo.flip = pal.facingLeft;
  photo.pal = { x: (pal.x + 10) / 128, y: (pal.y + 8) / 72 };
  photo.lastBlob = null;
  $("photo-done").classList.add("hidden");
  openBox("photo-box");
  photo.open = true;
  setWhere("room");
  fillPhotoButtons();
  requestAnimationFrame(photoFrame);
}

// draws the room once without the Pal, arrows or bubbles
function snapRoom() {
  const snap = document.createElement("canvas");
  snap.width = 128;
  snap.height = 72;
  photoSnap = true;
  try {
    drawHome();
  } finally {
    photoSnap = false;
  }
  snap.getContext("2d").drawImage(canvas, 0, 0);
  return snap;
}

function photoClosed() {
  if (!photo.open) return;
  photo.open = false;
  photo.drag = null;
  stopCamera();
}

function stopCamera() {
  if (photo.stream) photo.stream.getTracks().forEach(t => t.stop());
  photo.stream = null;
  const video = $("photo-video");
  video.srcObject = null;
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast("This browser can't use the camera here. The room works great too!");
    return false;
  }
  stopCamera();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: photo.facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    if (!photo.open) {
      stream.getTracks().forEach(t => t.stop());
      return false;
    }
    photo.stream = stream;
    const video = $("photo-video");
    video.srcObject = stream;
    await video.play().catch(() => {});
    if (!video.videoWidth) await new Promise(r => video.addEventListener("loadedmetadata", r, { once: true }));
    return true;
  } catch (e) {
    toast(e && e.name === "NotAllowedError"
      ? "No camera, that's fine! Your Pal can pose in the room instead."
      : "The camera didn't start. Your Pal can pose in the room instead.");
    return false;
  }
}

async function setWhere(where) {
  if (where === "camera") {
    $("photo-camera").disabled = true;
    const ok = await startCamera();
    $("photo-camera").disabled = false;
    if (!ok) where = "room";
  } else {
    stopCamera();
  }
  if (where !== photo.where) {
    photo.size = where === "camera" ? 2 : 1;
    photo.pal = where === "camera" ? { x: 0.5, y: 0.62 } : { x: (pal.x + 10) / 128, y: (pal.y + 8) / 72 };
  }
  photo.where = where;
  $("photo-room").classList.toggle("picked", where === "room");
  $("photo-camera").classList.toggle("picked", where === "camera");
  $("photo-switch").classList.toggle("hidden", where !== "camera");
  resizePhotoCanvas();
}

function resizePhotoCanvas() {
  const c = $("photo-canvas");
  const video = $("photo-video");
  if (photo.where === "camera" && video.videoWidth) {
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    c.width = Math.round(video.videoWidth * scale);
    c.height = Math.round(video.videoHeight * scale);
  } else {
    c.width = 1024;
    c.height = 576;
  }
}

function fillPhotoButtons() {
  const poses = $("photo-poses");
  poses.innerHTML = "";
  for (const p of allPhotoPoses()) {
    const b = document.createElement("button");
    b.className = "light" + (p.id === photo.pose ? " picked" : "");
    b.textContent = p.name;
    b.onclick = () => {
      photo.pose = p.id;
      fillPhotoButtons();
    };
    poses.append(b);
  }

  const stickers = $("photo-stickers");
  if (!stickers.childElementCount) {
    for (const name of PHOTO_STICKERS) {
      const b = document.createElement("button");
      b.className = "light sticker-btn";
      b.title = name;
      const c = document.createElement("canvas");
      c.width = 7;
      c.height = 7;
      const grid = stickerGrid(name);
      drawGrid(c.getContext("2d"), grid.rows, 1, 1, grid.colors);
      b.append(c);
      b.onclick = () => addSticker(name);
      stickers.append(b);
    }
  }

  const filters = $("photo-filters");
  filters.innerHTML = "";
  for (const f of PHOTO_FILTERS) {
    const b = document.createElement("button");
    b.className = "light" + (f.id === photo.filter ? " picked" : "");
    b.textContent = f.name;
    b.onclick = () => {
      photo.filter = f.id;
      fillPhotoButtons();
    };
    filters.append(b);
  }

  const frames = $("photo-frames");
  frames.innerHTML = "";
  for (const f of PHOTO_FRAMES) {
    const b = document.createElement("button");
    b.className = "light" + (f.id === photo.frame ? " picked" : "");
    b.textContent = f.name;
    b.onclick = () => {
      photo.frame = f.id;
      fillPhotoButtons();
    };
    frames.append(b);
  }
}

function addSticker(name) {
  if (photo.stickers.length >= MAX_STICKERS) {
    toast("That's a lot of stickers! Drag one off the photo to make room.");
    return;
  }
  const n = photo.stickers.length;
  photo.stickers.push({
    name,
    x: 0.2 + ((n * 0.27) % 0.6),
    y: 0.2 + ((n * 0.19) % 0.3),
    size: 1,
  });
  music.sfx("pop");
}

$("photo-room").onclick = () => setWhere("room");
$("photo-camera").onclick = () => setWhere("camera");
$("photo-switch").onclick = () => {
  photo.facing = photo.facing === "environment" ? "user" : "environment";
  setWhere("camera");
};
$("photo-turn").onclick = () => (photo.flip = !photo.flip);
$("photo-smaller").onclick = () => (photo.size = Math.max(1, photo.size - 1));
$("photo-bigger").onclick = () => (photo.size = Math.min(6, photo.size + 1));
$("photo-undo").onclick = () => photo.stickers.pop();
$("photo-clear").onclick = () => (photo.stickers = []);
$("photo-snap").onclick = snapPhoto;
$("photo-download").onclick = () => photo.lastBlob && downloadPhoto(photo.lastBlob);
$("photo-album").onclick = () => {
  openBox("scrapbook-box");
  $("album-title").scrollIntoView({ block: "start" });
};

document.addEventListener("visibilitychange", () => {
  if (document.hidden && photo.stream) setWhere("room");
});

// ---------- drawing ----------

// one art pixel in canvas pixels
function photoUnit(w, h) {
  return photo.where === "camera" ? Math.min(w, h) / 72 : w / 128;
}

// draws in the Pal's own space, so turning around flips it too
function inPalSpace(g, x, fn) {
  g.save();
  if (photo.flip) {
    g.translate(x * 2 + 20, 0);
    g.scale(-1, 1);
  }
  fn();
  g.restore();
}

const PAW_SPOTS = {
  up: [{ x: -2, y: 0 }, { x: 18, y: 0 }],
  hug: [{ x: 3, y: 9 }, { x: 13, y: 9 }],
  hold: [{ x: 12, y: 9 }],
  cross: [{ x: 6, y: 10 }, { x: 10, y: 10 }],
};

function palSprite(pose) {
  if (pose.trick) return trickSprite(pose.trick, photo.flip);
  const pet = state.pet;
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const g = c.getContext("2d");
  const dye = activeDye(pet);
  const colors = dyedColors(SKINS[pet.skin].colors, dye);
  const lift = pose.jump ? 5 : 0;
  const x = 14;
  const y = 16 - lift;
  const glasses = pose.glassesUp ? ITEMS[pet.outfit && pet.outfit.eyes] : null;
  const outfit = glasses ? { ...pet.outfit, eyes: null } : pet.outfit;
  const face = pose.face === "wink" ? "normal" : pose.face;
  drawPal(g, pet.skin, x, y, face, photo.flip, outfit, dye);
  if (pose.face === "wink") {
    // borrow one closed eye from a blinking Pal
    const blink = document.createElement("canvas");
    blink.width = 48;
    blink.height = 48;
    drawPal(blink.getContext("2d"), pet.skin, x, y, "blink", photo.flip, outfit, dye);
    const ex = x + (photo.flip ? 12 : 4);
    g.clearRect(ex, y + 4, 4, 4);
    g.drawImage(blink, ex, y + 4, 4, 4, ex, y + 4, 4, 4);
  }

  inPalSpace(g, x, () => {
    // glasses pushed up on top of the head
    if (glasses) drawGrid(g, glasses.rows, x + glasses.x, y + glasses.y - 5, glasses.colors);
    const paws = pose.paws || [];
    if (pose.fx === "wave") {
      drawGrid(g, WAVE_ROWS, x - 3, y + 1, colors);
      px(g, x - 6, y + 1, 1, 2, "#f4ead8");
      px(g, x - 8, y + 4, 2, 1, "#f4ead8");
      px(g, x - 7, y - 1, 1, 1, "#f4ead8");
    }
    paws.forEach((kind, i) => {
      const spot = PAW_SPOTS[kind][i] || PAW_SPOTS[kind][0];
      drawGrid(g, PAW_ROWS, x + spot.x, y + spot.y, colors);
    });
    if (pose.fx === "cookie") drawIcon(g, "cookie", x + 13, y + 10);
    if (pose.fx === "twinkle") {
      const tx = x - 5;
      const ty = y + 1;
      px(g, tx + 2, ty, 1, 5, "#e8c860");
      px(g, tx, ty + 2, 5, 1, "#e8c860");
      px(g, tx + 2, ty + 2, 1, 1, "#f4ead8");
    }
  });

  if (pose.jump) {
    px(g, 16, 31, 3, 1, "#e6cfa8");
    px(g, 29, 31, 3, 1, "#e6cfa8");
    px(g, 22, 33, 4, 1, "#e6cfa8");
  }
  if (pose.fx === "sparkles") {
    for (const [sx, sy] of [[7, 12], [38, 9], [40, 26]]) {
      px(g, sx + 1, sy, 1, 3, "#e8c860");
      px(g, sx, sy + 1, 3, 1, "#e8c860");
    }
  }
  if (pose.fx === "hearts") {
    drawIcon(g, "heart", 6, 8);
    drawIcon(g, "heart", 37, 4);
    drawIcon(g, "heart", 22, 3);
  }
  if (pose.fx === "zzz") drawIcon(g, "zzz", photo.flip ? 8 : 35, 7);
  if (pose.fx === "dizzy") {
    for (const [dx, dy, col] of [[16, 9, "#e8c860"], [22, 7, "#c98a9e"], [28, 9, "#8aa0a8"], [33, 6, "#e8c860"]]) px(g, dx, dy, 2, 2, col);
  }
  if (pose.fx === "cloud") {
    const cloud = PHOTO_ICONS.cloud;
    drawGrid(g, cloud.rows, 20, 2, cloud.colors);
  }
  return c;
}

function drawStickerAt(g, s, unit) {
  const grid = stickerGrid(s.name);
  const scale = unit * 2 * s.size;
  const w = grid.rows[0].length * scale;
  const h = grid.rows.length * scale;
  const x0 = s.x * g.canvas.width - w / 2;
  const y0 = s.y * g.canvas.height - h / 2;
  for (let r = 0; r < grid.rows.length; r++) {
    for (let col = 0; col < grid.rows[r].length; col++) {
      const color = grid.colors[grid.rows[r][col]] || FIXED_COLORS[grid.rows[r][col]];
      if (!color) continue;
      g.fillStyle = color;
      g.fillRect(Math.floor(x0 + col * scale), Math.floor(y0 + r * scale), Math.ceil(scale), Math.ceil(scale));
    }
  }
  return { x: x0, y: y0, w, h };
}

function palBox(w, h) {
  const s = photoUnit(w, h) * photo.size;
  return { x: photo.pal.x * w - 24 * s, y: photo.pal.y * h - 24 * s, w: 48 * s, h: 48 * s, s };
}

function renderPhoto(g) {
  const w = g.canvas.width;
  const h = g.canvas.height;
  g.imageSmoothingEnabled = false;
  const video = $("photo-video");
  if (photo.where === "camera" && photo.stream && video.videoWidth) {
    g.save();
    if (photo.facing === "user") {
      g.translate(w, 0);
      g.scale(-1, 1);
    }
    g.imageSmoothingEnabled = true;
    g.drawImage(video, 0, 0, w, h);
    g.restore();
    g.imageSmoothingEnabled = false;
  } else {
    g.drawImage(photo.roomSnap, 0, 0, w, h);
  }
  if (photo.filter === "pixel") pixelateBackground(g, w, h);

  const pose = allPhotoPoses().find(p => p.id === photo.pose) || PHOTO_POSES[0];
  const box = palBox(w, h);
  g.save();
  g.translate(photo.pal.x * w, photo.pal.y * h);
  if (pose.tilt) g.rotate(photo.flip ? -pose.tilt : pose.tilt);
  if (photo.where === "camera") {
    // a soft shadow so the Pal stands on the real floor
    g.fillStyle = "rgba(0, 0, 0, 0.28)";
    g.beginPath();
    g.ellipse(0, 16 * box.s, 9 * box.s, 2.2 * box.s, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.drawImage(palSprite(pose), -box.w / 2, -box.h / 2, box.w, box.h);
  g.restore();

  const unit = photoUnit(w, h);
  for (const s of photo.stickers) drawStickerAt(g, s, unit);
  applyPhotoFilter(g, w, h);
  drawPhotoFrame(g, w, h);
}

let pixelCanvas = null;

// Pixels: only the background gets chunky, on the game's own pixel grid
// so the Pal and stickers stay sharp. The camera picture turns into game pixels with fewer colors
function pixelateBackground(g, w, h) {
  const camera = photo.where === "camera" && photo.stream;
  const block = Math.max(2, Math.round(photoUnit(w, h) * (camera ? 1 : 2)));
  const sw = Math.ceil(w / block);
  const sh = Math.ceil(h / block);
  pixelCanvas = pixelCanvas || document.createElement("canvas");
  pixelCanvas.width = sw;
  pixelCanvas.height = sh;
  const pc = pixelCanvas.getContext("2d");
  pc.imageSmoothingEnabled = !!camera;
  pc.imageSmoothingQuality = "high";
  pc.drawImage(g.canvas, 0, 0, sw * block, sh * block, 0, 0, sw, sh);
  if (camera) {
    const img = pc.getImageData(0, 0, sw, sh);
    const d = img.data;
    const step = 255 / 5;
    for (let i = 0; i < d.length; i += 4) {
      for (let k = 0; k < 3; k++) d[i + k] = Math.round(d[i + k] / step) * step;
    }
    pc.putImageData(img, 0, 0);
  }
  g.imageSmoothingEnabled = false;
  g.drawImage(pixelCanvas, 0, 0, sw, sh, 0, 0, sw * block, sh * block);
}

function applyPhotoFilter(g, w, h) {
  const f = photo.filter;
  if (f === "none") return;
  if (f === "pixel") return;
  const mix = FILTER_MIX[f];
  if (!mix) return;
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const [r, gr, b, add] = mix;
  for (let i = 0; i < d.length; i += 4) {
    const R = d[i], G = d[i + 1], B = d[i + 2];
    d[i] = R * r[0] + G * r[1] + B * r[2] + add[0];
    d[i + 1] = R * gr[0] + G * gr[1] + B * gr[2] + add[1];
    d[i + 2] = R * b[0] + G * b[1] + B * b[2] + add[2];
  }
  g.putImageData(img, 0, 0);
  if (f === "old" || f === "moon") {
    const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
    v.addColorStop(0, "rgba(20, 12, 8, 0)");
    v.addColorStop(1, f === "old" ? "rgba(40, 24, 10, 0.55)" : "rgba(10, 14, 40, 0.5)");
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
  }
}

function drawPhotoFrame(g, w, h) {
  const b = Math.max(2, Math.round(Math.min(w, h) / 72));
  const ring = (t, color) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, t);
    g.fillRect(0, h - t, w, t);
    g.fillRect(0, 0, t, h);
    g.fillRect(w - t, 0, t, h);
  };
  const icons = (name, step, inset) => {
    const grid = stickerGrid(name);
    for (let x = inset; x < w - inset - 5 * b; x += step) {
      stamp(grid, x, inset);
      stamp(grid, x, h - inset - grid.rows.length * b);
    }
    for (let y = inset + step; y < h - inset - step; y += step) {
      stamp(grid, inset, y);
      stamp(grid, w - inset - 5 * b, y);
    }
  };
  const stamp = (grid, x, y) => {
    for (let r = 0; r < grid.rows.length; r++) {
      for (let c = 0; c < grid.rows[r].length; c++) {
        const color = grid.colors[grid.rows[r][c]];
        if (!color) continue;
        g.fillStyle = color;
        g.fillRect(x + c * b, y + r * b, b, b);
      }
    }
  };

  if (photo.frame === "wood") {
    ring(4 * b, "#6e4e30");
    ring(3 * b, "#4a3220");
    ring(b, "#2a1e18");
    g.fillStyle = "#8a6440";
    for (let x = 6 * b; x < w; x += 14 * b) {
      g.fillRect(x, b, 4 * b, b);
      g.fillRect(x + 5 * b, h - 2 * b, 4 * b, b);
    }
  }
  if (photo.frame === "snapshot") {
    const side = 4 * b;
    const bottom = 14 * b;
    g.fillStyle = "#efe4d0";
    g.fillRect(0, 0, w, side);
    g.fillRect(0, 0, side, h);
    g.fillRect(w - side, 0, side, h);
    g.fillRect(0, h - bottom, w, bottom);
    g.fillStyle = "#4a3220";
    g.font = "bold " + 5 * b + "px 'Courier New', monospace";
    g.textBaseline = "middle";
    g.fillText(state.pet.name + " " + new Date().toLocaleDateString(), side + 2 * b, h - bottom / 2);
  }
  if (photo.frame === "hearts") {
    ring(8 * b, "#c98a7e");
    ring(b, "#8a4a48");
    icons("heart", 9 * b, 1.5 * b);
  }
  if (photo.frame === "stars") {
    ring(8 * b, "#241a30");
    ring(b, "#14101c");
    icons("star", 11 * b, 1.5 * b);
  }
  if (photo.frame === "lanterns") {
    ring(3 * b, "#4a3220");
    for (const x of [9 * b, w - 9 * b]) {
      const glow = g.createRadialGradient(x, 9 * b, 0, x, 9 * b, 22 * b);
      glow.addColorStop(0, "rgba(232, 200, 96, 0.45)");
      glow.addColorStop(1, "rgba(232, 200, 96, 0)");
      g.fillStyle = glow;
      g.fillRect(x - 22 * b, 0, 44 * b, 31 * b);
    }
    const lantern = PHOTO_ICONS.lantern;
    const big = (x, y) => {
      for (let r = 0; r < lantern.rows.length; r++) {
        for (let c = 0; c < lantern.rows[r].length; c++) {
          const color = lantern.colors[lantern.rows[r][c]];
          if (!color) continue;
          g.fillStyle = color;
          g.fillRect(x + c * 2 * b, y + r * 2 * b, 2 * b, 2 * b);
        }
      }
    };
    big(4 * b, 3 * b);
    big(w - 14 * b, 3 * b);
  }
}

function photoFrame() {
  if (!photo.open) return;
  if ($("photo-box").classList.contains("hidden")) {
    photoClosed();
    return;
  }
  const c = $("photo-canvas");
  const video = $("photo-video");
  if (photo.where === "camera" && video.videoWidth) {
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    if (c.width !== Math.round(video.videoWidth * scale) || c.height !== Math.round(video.videoHeight * scale)) resizePhotoCanvas();
  }
  renderPhoto(c.getContext("2d"));
  requestAnimationFrame(photoFrame);
}

// ---------- dragging the Pal and stickers ----------

// the canvas keeps its shape inside its box (object-fit: contain), so we work out where the picture really is
function photoPoint(e) {
  const c = $("photo-canvas");
  const r = c.getBoundingClientRect();
  const scale = Math.min(r.width / c.width, r.height / c.height);
  const shownW = c.width * scale;
  const shownH = c.height * scale;
  const left = r.left + (r.width - shownW) / 2;
  const top = r.top + (r.height - shownH) / 2;
  return { x: (e.clientX - left) / shownW, y: (e.clientY - top) / shownH };
}

$("photo-canvas").addEventListener("pointerdown", e => {
  const c = $("photo-canvas");
  const p = photoPoint(e);
  const unit = photoUnit(c.width, c.height);
  const px_ = p.x * c.width;
  const py_ = p.y * c.height;
  let target = null;
  for (let i = photo.stickers.length - 1; i >= 0 && !target; i--) {
    const s = photo.stickers[i];
    const half = (5 * unit * 2 * s.size) / 2 + unit * 2;
    if (Math.abs(px_ - s.x * c.width) < half && Math.abs(py_ - s.y * c.height) < half) target = s;
  }
  if (!target) {
    const box = palBox(c.width, c.height);
    const body = { x: box.x + 12 * box.s, y: box.y + 8 * box.s, w: 24 * box.s, h: 28 * box.s };
    if (px_ > body.x && px_ < body.x + body.w && py_ > body.y && py_ < body.y + body.h) target = photo.pal;
  }
  if (!target) return;
  if (target !== photo.pal) {
    photo.stickers.splice(photo.stickers.indexOf(target), 1);
    photo.stickers.push(target);
  }
  photo.drag = { target, dx: target.x - p.x, dy: target.y - p.y };
  c.setPointerCapture(e.pointerId);
  e.preventDefault();
});

$("photo-canvas").addEventListener("pointermove", e => {
  const c = $("photo-canvas");
  const p = photoPoint(e);
  if (!photo.drag) {
    const box = palBox(c.width, c.height);
    const over = p.x * c.width > box.x + 12 * box.s && p.x * c.width < box.x + 36 * box.s &&
      p.y * c.height > box.y + 8 * box.s && p.y * c.height < box.y + 36 * box.s;
    c.style.cursor = over ? "grab" : "";
    return;
  }
  const d = photo.drag;
  d.target.x = p.x + d.dx;
  d.target.y = p.y + d.dy;
  if (d.target === photo.pal) {
    photo.pal.x = Math.max(0, Math.min(1, photo.pal.x));
    photo.pal.y = Math.max(0, Math.min(1, photo.pal.y));
  }
});

function endPhotoDrag() {
  const d = photo.drag;
  photo.drag = null;
  if (!d || d.target === photo.pal) return;
  const s = d.target;
  if (s.x < -0.02 || s.x > 1.02 || s.y < -0.02 || s.y > 1.02) {
    photo.stickers.splice(photo.stickers.indexOf(s), 1);
    music.sfx("tick");
  }
}

$("photo-canvas").addEventListener("pointerup", endPhotoDrag);
$("photo-canvas").addEventListener("pointercancel", endPhotoDrag);

// ---------- snap ----------

function snapPhoto() {
  const c = document.createElement("canvas");
  const shown = $("photo-canvas");
  c.width = shown.width;
  c.height = shown.height;
  renderPhoto(c.getContext("2d"));
  music.sfx("chime");
  const flash = $("photo-flash");
  flash.classList.remove("go");
  void flash.offsetWidth;
  flash.classList.add("go");

  const camera = photo.where === "camera";
  const sharing = sharePhotoBlob();
  c.toBlob(async blob => {
    if (!blob) {
      toast("The photo didn't work, try again!");
      return;
    }
    photo.lastBlob = blob;
    $("photo-done").classList.remove("hidden");
    try {
      const old = await albumList();
      if (old.length >= MAX_PHOTOS) {
        $("photo-done-text").textContent = "Your album is full (" + MAX_PHOTOS + " photos). Delete some in the scrapbook, or save this one to your device.";
        return;
      }
      await albumAdd(blob, state.pet.name, await sharing, camera);
      $("photo-done-text").textContent = "Snap! It's in the photo album in your scrapbook.";
    } catch (e) {
      $("photo-done-text").textContent = "This browser can't keep photos in the album, but you can save it to your device.";
    }
  }, "image/jpeg", 0.9);
}

$("photo-btn").onclick = openPhoto;
