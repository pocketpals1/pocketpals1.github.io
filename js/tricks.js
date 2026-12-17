// Tricks your Pal learns at Pawprint school (js/school.js) and then shows off at home,
// in town and in photo mode. Learned lessons live in pets.decor._tricks = { spin: 2, ... }.
// Levels, lessons and the prize are in sql/043_pal_school.sql too, change both!

const TRICK_LESSONS = 3;
const TRICK_PASS = 60;
const TRICK_PRIZE = 15;

const easeUp = k => Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
// 0 to 1 while k goes from a to b
const span = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));

// move(k) says where the Pal is while k goes from 0 to 1:
// dx, dy move it, rot turns it (around the middle when center is set, else the feet),
// sx, sy stretch it, paws are extra paws in Pal pixels, flip turns it around
const TRICKS = {
  sit: {
    name: "Sit", level: 1, length: 1.6, photo: 0.5,
    how: "Sits down nice and still with both paws in front.",
    say: n => n + " sits down nicely. Good Pal!",
    move: k => {
      const down = Math.min(span(k, 0, 0.2), 1 - span(k, 0.8, 1));
      return { sy: 1 - down * 0.15, paws: down > 0.5 ? [[3, 12], [13, 12]] : [] };
    },
  },
  paw: {
    name: "Give a paw", level: 1, length: 1.8, photo: 0.45,
    how: "Holds out a paw to shake. Pleased to meet you!",
    say: n => n + " holds out a paw. Shake shake!",
    move: k => {
      const up = k > 0.15 && k < 0.85;
      const shake = Math.floor(k * 10) % 2;
      return { paws: up ? [[18, 3 + shake]] : [], face: "happy" };
    },
  },
  spin: {
    name: "Spin", level: 2, length: 1.4, photo: 0.25,
    how: "Twirls round and round, twice!",
    say: n => n + " spins round and round. Wheee!",
    move: k => {
      const turn = Math.cos(Math.PI * 4 * k);
      return { sx: Math.abs(turn) < 0.2 ? 0.2 : Math.abs(turn), flip: turn < 0, dy: -2 * easeUp(k), face: "happy" };
    },
  },
  jump: {
    name: "Big jump", level: 3, length: 1.4, photo: 0.5,
    how: "Crouches down and jumps up high.",
    say: n => n + " jumps up high. Boing!",
    move: k => {
      if (k < 0.2) return { sy: 1 - span(k, 0, 0.2) * 0.15, sx: 1 + span(k, 0, 0.2) * 0.1 };
      if (k > 0.8) return { sy: 0.85 + span(k, 0.8, 1) * 0.15, sx: 1.1 - span(k, 0.8, 1) * 0.1, fx: "dust" };
      const air = span(k, 0.2, 0.8);
      return { dy: -14 * easeUp(air), sy: 1.08, sx: 0.95, paws: [[-2, 0], [18, 0]], face: "happy" };
    },
  },
  bow: {
    name: "Bow", level: 4, length: 1.8, photo: 0.5,
    how: "Stretches its front paws out and takes a bow. Ta-da!",
    say: n => n + " takes a deep bow. Ta-da!",
    move: k => {
      const down = Math.min(span(k, 0, 0.25), 1 - span(k, 0.75, 1));
      return { sy: 1 - down * 0.25, sx: 1 + down * 0.1, paws: down > 0.5 ? [[-3, 12], [19, 12]] : [], face: "happy", fx: down > 0.9 ? "sparkle" : null };
    },
  },
  nap: {
    name: "Pretend nap", level: 5, length: 2.4, photo: 0.5,
    how: "Flops over on its side and pretends to snore.",
    say: n => n + " flops over and pretends to snore. Zzz... just kidding!",
    move: k => {
      const lie = Math.min(span(k, 0, 0.2), 1 - span(k, 0.85, 1));
      return { center: true, rot: (Math.PI / 2) * lie, dy: 3 * lie, face: lie > 0.5 && k < 0.85 ? "sleep" : "happy", fx: lie > 0.9 ? "zzz" : null };
    },
  },
  roll: {
    name: "Roll over", level: 6, length: 1.6, photo: 0.35,
    how: "Rolls all the way over and pops back up.",
    say: n => n + " rolls all the way over. Roly poly!",
    move: k => {
      const r = span(k, 0.1, 0.9);
      return { center: true, rot: Math.PI * 2 * r, dy: -3 * easeUp(r), dx: Math.round(4 * easeUp(r)), face: "happy" };
    },
  },
  dance: {
    name: "Happy dance", level: 7, length: 2.4, photo: 0.32,
    how: "Wiggles from side to side to a song only it can hear.",
    say: n => n + " does a happy dance. Wiggle wiggle!",
    move: k => {
      const beat = Math.sin(Math.PI * 6 * k);
      return { rot: 0.18 * beat, dx: Math.round(2 * beat), dy: -Math.round(2 * Math.abs(beat)), flip: Math.floor(k * 6) % 2 === 1,
               paws: [[-2, 2 + (beat > 0 ? 0 : 2)], [18, 2 + (beat > 0 ? 2 : 0)]], face: "happy", fx: "notes" };
    },
  },
  beg: {
    name: "Sit pretty", level: 8, length: 2, photo: 0.5,
    how: "Sits up tall on its back legs with its paws up. So polite!",
    say: n => n + " sits up tall with its paws up. Pretty please?",
    move: k => {
      const up = Math.min(span(k, 0, 0.2), 1 - span(k, 0.8, 1));
      const wobble = up > 0.9 ? Math.sin(k * 20) * 0.04 : 0;
      return { sy: 1 + up * 0.15, sx: 1 - up * 0.08, rot: wobble, paws: up > 0.5 ? [[0, 5 + Math.floor(k * 8) % 2], [16, 5 + Math.floor(k * 8 + 1) % 2]] : [], face: "happy" };
    },
  },
  handstand: {
    name: "Handstand", level: 10, length: 2.4, photo: 0.5,
    how: "Flips onto its front paws and stands upside down!",
    say: n => n + " does a handstand. Everything looks upside down!",
    move: k => {
      const over = Math.min(span(k, 0.05, 0.25), 1 - span(k, 0.8, 1));
      const wobble = over > 0.95 ? Math.sin(k * 14) * 0.1 : 0;
      return { center: true, rot: Math.PI * over + wobble, dy: -8 * easeUp(span(k, 0.05, 0.25)) - 8 * easeUp(span(k, 0.8, 1)) + 1, face: "happy",
               paws: over > 0.9 ? [[3, 14], [13, 14]] : [] };
    },
  },
  flip: {
    name: "Backflip", level: 12, length: 1.6, photo: 0.42,
    how: "Jumps up and does a whole flip in the air. Wow!",
    say: n => n + " does a backflip! The crowd goes wild!",
    move: k => {
      if (k < 0.15) return { sy: 1 - span(k, 0, 0.15) * 0.15 };
      if (k > 0.85) return { sy: 0.85 + span(k, 0.85, 1) * 0.15, fx: "dust" };
      const air = span(k, 0.15, 0.85);
      return { center: true, rot: -Math.PI * 2 * air, dy: -16 * easeUp(air) - 1, face: "happy", fx: air > 0.3 && air < 0.7 ? "sparkle" : null };
    },
  },
};

const TRICK_ORDER = Object.keys(TRICKS);
const TRICK_PAW = [".oo.", "ollo", "ollo", ".oo."];

function trickLessons(id, pet = state.pet) {
  return Math.min(TRICK_LESSONS, Number(((pet.decor || {})._tricks || {})[id]) || 0);
}

function knowsTrick(id, pet = state.pet) {
  return trickLessons(id, pet) >= TRICK_LESSONS;
}

function learnedTricks(pet = state.pet) {
  return TRICK_ORDER.filter(id => knowsTrick(id, pet));
}

// the next trick to work on: one you started, else the first one open at your level
function nextTrick() {
  const level = levelFromXp(state.pet.xp);
  const open = TRICK_ORDER.filter(id => !knowsTrick(id) && TRICKS[id].level <= level);
  return open.find(id => trickLessons(id) > 0) || open[0] || null;
}

// the Pal is drawn on its own little canvas first, so it can turn and stretch
// and still stay crisp pixels on the big one
const trickCanvas = document.createElement("canvas");
trickCanvas.width = 44;
trickCanvas.height = 44;
const TRICK_AT = { x: 12, y: 18 };

function drawTrickPal(ctx, id, k, x, y, skin, face, flip, outfit, dye) {
  const m = TRICKS[id].move(Math.min(1, Math.max(0, k)));
  const g = trickCanvas.getContext("2d");
  g.clearRect(0, 0, 44, 44);
  const f = m.flip ? !flip : flip;
  drawPal(g, skin, TRICK_AT.x, TRICK_AT.y, m.face || face, f, outfit, dye);
  const colors = dyedColors(SKINS[skin].colors, dye);
  for (const [pxX, pxY] of m.paws || []) drawGrid(g, TRICK_PAW, TRICK_AT.x + (f ? 16 - pxX : pxX), TRICK_AT.y + pxY, colors);

  const footY = m.center ? 8 : 16;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x) + 10 + Math.round(m.dx || 0), Math.round(y) + footY + Math.round(m.dy || 0));
  if (m.rot) ctx.rotate(m.rot);
  ctx.scale(m.sx || 1, m.sy || 1);
  ctx.drawImage(trickCanvas, -(TRICK_AT.x + 10), -(TRICK_AT.y + footY));
  ctx.restore();
  drawTrickFx(ctx, m, k, x + (m.dx || 0), y + (m.dy || 0));
  return m;
}

function drawTrickFx(ctx, m, k, x, y) {
  if (m.fx === "sparkle") {
    for (const [sx, sy] of [[-4, 0], [22, -2], [24, 10]]) {
      if ((Math.floor(k * 12) + sx) % 3 === 0) continue;
      px(ctx, x + sx + 1, y + sy, 1, 3, "#e8c860");
      px(ctx, x + sx, y + sy + 1, 3, 1, "#e8c860");
    }
  }
  if (m.fx === "dust") {
    px(ctx, x - 1, y + 15, 3, 1, "#c8b890");
    px(ctx, x + 18, y + 15, 3, 1, "#c8b890");
  }
  if (m.fx === "zzz") drawIcon(ctx, "zzz", x + 18, y - 4 - Math.floor(k * 6) % 3);
  if (m.fx === "notes") {
    const up = Math.floor(k * 16) % 4;
    for (const [nx, ny] of [[-4, 2], [22, -2]]) {
      px(ctx, x + nx, y + ny - up, 2, 2, "#ece4d8");
      px(ctx, x + nx + 1, y + ny - up - 3, 1, 3, "#ece4d8");
      px(ctx, x + nx + 2, y + ny - up - 3, 1, 1, "#ece4d8");
    }
  }
}

// ---------- showing off at home and in town ----------

let nextIdleTrick = performance.now() + 25000;

function canShowTrick() {
  return state && state.pet && !minigame && !busy && !talk && !pal.anim && !moving &&
    !(PLACES[room] && outsideBusy()) && !roomState.inBed && !roomState.inTub && !roomState.onCouch;
}

function showTrick(id, quiet = false) {
  if (!knowsTrick(id) || !canShowTrick()) return false;
  const t = TRICKS[id];
  pal.trick = { id, at: performance.now() };
  pal.targetX = pal.x;
  pal.wanderTimer = Math.max(pal.wanderTimer, t.length + 1);
  pal.idleTime = 0;
  pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 6, life: 1 });
  if (!quiet) toast(t.say(state.pet.name));
  return true;
}

// now and then a Pal that knows tricks shows one off all by itself
function maybeIdleTrick() {
  const t = performance.now();
  if (t < nextIdleTrick) return;
  nextIdleTrick = t + 20000 + Math.random() * 25000;
  const known = learnedTricks();
  if (!known.length || PLACES[room] || pal.idleTime < 4 || pal.idleTime > 25) return;
  showTrick(known[Math.floor(Math.random() * known.length)], true);
}

// game.js draws your Pal through this, so a trick can take over for a moment
function drawHomePal(ctx, pet, x, y, face) {
  const tr = pal.trick;
  if (tr && !pal.anim) {
    const k = (performance.now() - tr.at) / 1000 / TRICKS[tr.id].length;
    if (k < 1) {
      drawTrickPal(ctx, tr.id, k, x, pal.y, pet.skin, face, pal.facingLeft, pet.outfit, activeDye(pet));
      return;
    }
  }
  pal.trick = null;
  if (!PLACES[room]) maybeIdleTrick();
  drawPal(ctx, pet.skin, x, y, face, pal.facingLeft, pet.outfit, activeDye(pet));
}

// ---------- the Tricks window ----------

function trickPicture(id, size = 2) {
  const c = document.createElement("canvas");
  c.width = 44;
  c.height = 40;
  c.style.width = 44 * size + "px";
  c.style.height = 40 * size + "px";
  c.className = "trick-pic";
  const g = c.getContext("2d");
  const pet = state.pet;
  const known = knowsTrick(id);
  const m = TRICKS[id].move(TRICKS[id].photo);
  const lift = Math.min(0, (m.dy || 0) + 4);
  drawTrickPal(g, id, TRICKS[id].photo, 12, 18 - lift, pet.skin, "happy", false, pet.outfit, activeDye(pet));
  if (!known) {
    // a chalk outline only, until your Pal knows it
    const d = g.getImageData(0, 0, 44, 40);
    for (let i = 0; i < d.data.length; i += 4) {
      if (!d.data[i + 3]) continue;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 70;
      d.data[i + 3] = 150;
    }
    g.putImageData(d, 0, 0);
  }
  return c;
}

function atSchool() {
  return !!(PLACES[room] && PLACES[room].group === "school");
}

function fillTricks() {
  const list = $("tricks-list");
  list.innerHTML = "";
  const level = levelFromXp(state.pet.xp);
  const known = learnedTricks().length;
  $("tricks-intro").textContent = atSchool()
    ? "Pick a trick and take a lesson with Miss Clover. Copy her signs in Trick Class and score " + TRICK_PASS +
      " or more for the lesson to count. " + TRICK_LESSONS + " lessons and " + state.pet.name + " knows the trick!"
    : known
      ? state.pet.name + " knows " + known + " of " + TRICK_ORDER.length + " tricks. Tap Show me! and watch. Learn more at Pawprint school on the Map."
      : state.pet.name + " doesn't know any tricks yet. Go to Pawprint school on the Map and take a lesson with Miss Clover!";
  for (const id of TRICK_ORDER) {
    const t = TRICKS[id];
    const done = trickLessons(id);
    const has = done >= TRICK_LESSONS;
    const open = t.level <= level;
    const card = document.createElement("div");
    card.className = "trick-card" + (has ? " known" : open ? "" : " locked");
    const name = document.createElement("b");
    name.textContent = t.name;
    const how = document.createElement("p");
    how.className = "small";
    how.textContent = open ? t.how : "Opens at level " + t.level + ".";
    const stars = document.createElement("div");
    stars.className = "trick-stars";
    stars.textContent = "★".repeat(done) + "☆".repeat(TRICK_LESSONS - done);
    stars.title = done + " of " + TRICK_LESSONS + " lessons";
    card.append(trickPicture(id), name, stars, how);
    if (has) {
      const b = document.createElement("button");
      b.className = "big";
      b.textContent = "Show me!";
      b.onclick = () => {
        closeBoxes();
        showTrick(id);
      };
      card.append(b);
    } else if (open && atSchool()) {
      const b = document.createElement("button");
      b.className = "big";
      b.textContent = "Take a lesson";
      b.onclick = () => {
        lessonTrick = id;
        closeBoxes();
        askToPlay("school");
      };
      card.append(b);
    } else if (open) {
      const p = document.createElement("p");
      p.className = "small";
      p.textContent = "Learn it at Pawprint school.";
      card.append(p);
    }
    list.append(card);
  }
}

// ---------- photo mode ----------

function allPhotoPoses() {
  const tricks = state && state.pet ? learnedTricks() : [];
  return PHOTO_POSES.concat(tricks.map(id => ({ id: "trick:" + id, name: TRICKS[id].name, trick: id })));
}

function trickSprite(id, flip) {
  const pet = state.pet;
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 48;
  const t = TRICKS[id];
  const m = t.move(t.photo);
  const lift = Math.min(0, (m.dy || 0) + 6);
  drawTrickPal(c.getContext("2d"), id, t.photo, 14, 16 - lift, pet.skin, "happy", flip, pet.outfit, activeDye(pet));
  return c;
}
