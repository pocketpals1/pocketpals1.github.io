// Little surprises at home, so sitting in the house never gets boring.
// Every couple of minutes something happens in the room you're in (a mouse runs by, a sock goes
// missing, popcorn jumps out of the pot...) and you have a few seconds to tap it.
// A parcel also rings the doorbell now and then and waits at the front door for a bit.
// Catching one gives a few Sparkles and fun, only the first SURPRISE_PER_DAY a day and at most one a
// minute (the database checks, sql/032_surprises.sql has the same numbers). After that they still come, just for fun

const SURPRISE_PER_DAY = 6;
const SURPRISE_GAP = 60;

// rooms: where it can happen ("house" = any room of the house but the garden)
// need: how many taps, time: seconds you have
const SURPRISES = {
  mouse:     { sparkles: 8,  fun: 6, time: 7,  need: 1, rooms: "house",
               start: "Eek! A little mouse! Catch it!", win: "Gotcha! The mouse giggles and gives you a shiny button", lose: "Whoosh, the mouse got away!" },
  sock:      { sparkles: 8,  fun: 4, time: 15, need: 1, rooms: "house",
               start: "Your Pal lost a sock! Can you find it?", win: "Found it! Your Pal is so happy", lose: "The sock is still lost... it'll turn up" },
  butterfly: { sparkles: 6,  fun: 8, time: 9,  need: 1, rooms: ["living", "bedroom", "garden", "greenhouse", "attic"], day: true,
               start: "A butterfly flew in! Tap it!", win: "The butterfly lands on your Pal's nose!", lose: "The butterfly fluttered away" },
  bubbles:   { sparkles: 6,  fun: 8, time: 10, need: 5, rooms: ["bathroom"],
               start: "Bubbles everywhere! Pop 5!", win: "Pop pop pop! All popped", lose: "The bubbles floated away" },
  popcorn:   { sparkles: 6,  fun: 6, time: 10, need: 6, rooms: ["kitchen"],
               start: "Popcorn is popping all over the kitchen! Catch 6!", win: "Yum! Popcorn for everyone", lose: "Oops, popcorn all over the floor" },
  star:      { sparkles: 12, fun: 8, time: 3,  need: 1, rooms: ["garden", "observatory"], night: true,
               start: "A shooting star! Tap it quick and make a wish!", win: "Your wish is on its way!", lose: "Too quick! Maybe next time" },
  parcel:    { sparkles: 10, fun: 4, time: 40, need: 1,
               start: "Ding dong! A parcel at the front door!", win: "", lose: "The postman took the parcel back. It'll come again soon" },
};

const PARCEL_NAMES = ["Little parcel", "Squishy parcel", "Big box", "Round parcel", "Parcel with a bow", "Crinkly parcel"];
const PARCEL_INSIDE = ["a thank you note", "a drawing of your Pal", "a funny postcard", "a pressed flower", "a jar of buttons", "a tiny knitted hat for a teacup"];
const PARCEL_SPOT = { x: 13, y: 51, w: 11, h: 9 };
const PARCELS_KEY = "pocket-pals-parcels";

let surprise = null;
let surpriseClock = 75 + Math.random() * 45;
let lastSurprise = null;
let parcels = loadParcels();

function loadParcels() {
  let p = null;
  try {
    p = JSON.parse(localStorage.getItem(PARCELS_KEY) || "null");
  } catch (e) {}
  const today = new Date().toISOString().slice(0, 10);
  if (!p || p.day !== today) p = { day: today, opened: [], next: null, waiting: null };
  return p;
}

function saveParcels() {
  localStorage.setItem(PARCELS_KEY, JSON.stringify(parcels));
}

// the next parcel comes a few minutes after you start playing and after each one
function planParcel(minutes) {
  parcels.next = {
    name: pickOne(PARCEL_NAMES),
    from: pickOne(Object.values(typeof FOLK === "object" ? FOLK : {}).map(f => f.name).concat(["the post office"])),
    at: Date.now() + minutes * 60000,
  };
  saveParcels();
}

function surpriseTest() {
  const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  return local ? new URLSearchParams(location.search).get("surprise") : null;
}

function homeRoom() {
  return !PLACES[room];
}

function surpriseFits(kind, id = room) {
  const s = SURPRISES[kind];
  if (!s.rooms) return false;
  if (s.rooms === "house" ? id === "garden" : !s.rooms.includes(id)) return false;
  if (s.night && !isNight()) return false;
  if (s.day && isNight()) return false;
  return true;
}

// nothing starts while a window is open, you're chatting, moving furniture or in the tour
function surpriseCanStart() {
  if (!homeRoom() || talk || moving || tourActive() || document.hidden || busy) return false;
  if (pal.anim || roomState.dragging || roomState.lightsOff || roomState.rinse > 0) return false;
  return !windowOpen();
}

function windowOpen() {
  return !!document.querySelector(".box:not(.hidden)") || !$("popup").classList.contains("hidden") || !$("film").classList.contains("hidden");
}

function startSurprise(kind) {
  const s = SURPRISES[kind];
  surprise = { kind, room: kind === "parcel" ? "hallway" : room, left: s.time, got: 0, t: 0, things: [] };
  lastSurprise = kind;
  pal.surpriseMark = 1.2;
  if (kind === "mouse") {
    const fromLeft = Math.random() < 0.5;
    surprise.things.push({ x: fromLeft ? -8 : 134, y: 63, dir: fromLeft ? 1 : -1, rest: 0 });
    music.sfx("squeak");
  }
  if (kind === "sock") {
    let x;
    do x = 10 + Math.random() * 100; while (Math.abs(x - (pal.x + 10)) < 16);
    surprise.things.push({ x: Math.round(x), y: 58 + Math.round(Math.random() * 7) });
    music.sfx("click");
  }
  if (kind === "butterfly") {
    surprise.things.push({ cx: 30 + Math.random() * 60, x: 0, y: 0, phase: Math.random() * 6 });
  }
  if (kind === "star") {
    surprise.things.push({ x: 120, y: 4 + Math.random() * 6 });
    music.sfx("whistle");
  }
  if (kind === "parcel") {
    parcels.waiting = parcels.next || { name: pickOne(PARCEL_NAMES), from: "the post office" };
    parcels.next = null;
    saveParcels();
    music.sfx("dingdong");
    toast(room === "hallway" ? s.start : s.start + " Hurry to the hallway!");
    return;
  }
  toast(s.start);
}

function endSurprise(won) {
  const s = SURPRISES[surprise.kind];
  const kind = surprise.kind;
  surprise = null;
  surpriseClock = 100 + Math.random() * 100;
  if (kind === "parcel") {
    const p = parcels.waiting;
    parcels.waiting = null;
    if (won && p) parcels.opened.push({ name: p.name, from: p.from, at: Date.now() });
    planParcel(won ? 5 + Math.random() * 5 : 3);
    if (!won) {
      if (homeRoom()) toast(s.lose);
      return;
    }
  }
  if (!won) {
    if (homeRoom()) toast(s.lose);
    return;
  }
  pal.hop = 0.4;
  for (let i = 0; i < 3; i++) {
    pal.floaters.push({ icon: "heart", x: pal.x + 3 + i * 5, y: pal.y - 2 - i * 2, life: 1.2 });
  }
  music.sfx("chime");
  catchSurprise(kind);
}

async function catchSurprise(kind) {
  const s = SURPRISES[kind];
  let text = s.win;
  if (kind === "parcel") {
    const p = parcels.opened[parcels.opened.length - 1];
    text = "A " + p.name.toLowerCase() + " from " + p.from + "! Inside: " + pickOne(PARCEL_INSIDE);
  }
  const result = await act(() => backend.surpriseCaught(kind));
  if (!result) return;
  if (result.state) {
    state = result.state;
    refreshPanel();
  }
  if (!/[.!?]$/.test(text)) text += ".";
  if (result.justForFun) toast(text + " That's all the surprise Sparkles for today, but there's always more fun!");
  else toast(text + " +" + result.sparkles + " Sparkles");
}

function updateSurprise(dt) {
  if (pal.surpriseMark > 0) pal.surpriseMark -= dt;
  if (!state || !state.pet) return;
  if (!parcels.next && !parcels.waiting) planParcel(2 + Math.random() * 3);

  if (!surprise) {
    if (!surpriseCanStart()) return;
    const test = surpriseTest();
    if (test && !updateSurprise.tested) {
      updateSurprise.tested = true;
      surpriseClock = test === "parcel" ? 999 : 2;
      if (test === "parcel") parcels.next.at = Date.now();
    }
    if (parcels.next && Date.now() >= parcels.next.at && !parcels.waiting) {
      startSurprise("parcel");
      return;
    }
    surpriseClock -= dt;
    if (surpriseClock > 0) return;
    let kinds = Object.keys(SURPRISES).filter(k => surpriseFits(k));
    if (test && SURPRISES[test] && surpriseFits(test)) kinds = [test];
    if (kinds.length > 1) kinds = kinds.filter(k => k !== lastSurprise);
    if (!kinds.length) {
      surpriseClock = 20;
      return;
    }
    startSurprise(pickOne(kinds));
    return;
  }

  const s = SURPRISES[surprise.kind];
  // the parcel waits at the door even if you go out, everything else is gone when you leave the room
  if (surprise.kind !== "parcel" && room !== surprise.room) {
    surprise = null;
    surpriseClock = 60 + Math.random() * 60;
    return;
  }
  // the clock stops while a window is open, so a pop-up never makes you miss one
  if (windowOpen() || talk || tourActive()) return;
  surprise.t += dt;
  surprise.left -= dt;

  if (room === surprise.room && !roomState.inBed && !roomState.inTub && !roomState.onCouch && !pal.anim) {
    const target = surprisePoint();
    if (target) pal.facingLeft = target.x < pal.x + 10;
  }

  const k = surprise.kind;
  if (k === "mouse") {
    const m = surprise.things[0];
    if (m.rest > 0) m.rest -= dt;
    else {
      m.x += m.dir * 26 * dt;
      if (Math.random() < dt * 0.8) m.rest = 0.3 + Math.random() * 0.5;
    }
    if (m.x < -10 || m.x > 136) surprise.left = 0;
  }
  if (k === "butterfly") {
    const b = surprise.things[0];
    const t = surprise.t + b.phase;
    b.x = b.cx + Math.sin(t * 1.1) * 28;
    b.y = 22 + Math.sin(t * 2.3) * 9;
    if (surprise.left < 1.5) b.y -= (1.5 - surprise.left) * 30;
  }
  if (k === "star") {
    const st = surprise.things[0];
    st.x -= 40 * dt;
    st.y += 7 * dt;
  }
  if (k === "bubbles") {
    if (surprise.things.filter(b => !b.popped).length < 4 && surprise.left > 2 && Math.random() < dt * 3) {
      surprise.things.push({ x: 50 + Math.random() * 40, y: 52, speed: 8 + Math.random() * 6, phase: Math.random() * 6 });
    }
    for (const b of surprise.things) {
      b.y -= b.speed * dt;
      b.x += Math.sin(surprise.t * 3 + b.phase) * 6 * dt;
    }
    surprise.things = surprise.things.filter(b => b.y > -6 && !(b.popped && surprise.t - b.popped > 0.3));
  }
  if (k === "popcorn") {
    if (surprise.left > 1.5 && Math.random() < dt * 1.8) {
      surprise.things.push({ x: 40 + Math.random() * 30, y: 34, vx: (Math.random() - 0.5) * 50, vy: -40 - Math.random() * 20, landed: 0 });
      music.sfx("pop");
    }
    for (const p of surprise.things) {
      if (p.y < 66) {
        p.vy += 70 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.x = clamp(p.x, 2, 123);
      } else {
        p.y = 66;
        p.landed += dt;
      }
    }
    surprise.things = surprise.things.filter(p => p.landed < 1.5);
  }

  if (surprise.left <= 0) endSurprise(false);
}

// where your Pal looks while it's on
function surprisePoint() {
  const k = surprise.kind;
  if (k === "parcel") return PARCEL_SPOT;
  if (k === "bubbles" || k === "popcorn") return surprise.things[surprise.things.length - 1] || null;
  return surprise.things[0] || null;
}

function surpriseBoxes() {
  if (!surprise || room !== surprise.room) return [];
  const k = surprise.kind;
  if (k === "parcel") return [PARCEL_SPOT];
  if (k === "mouse") return surprise.things.map(m => ({ x: m.x - 3, y: m.y - 3, w: 13, h: 9 }));
  if (k === "sock") return surprise.things.map(s => ({ x: s.x - 2, y: s.y - 2, w: 9, h: 10 }));
  if (k === "butterfly") return surprise.things.map(b => ({ x: b.x - 3, y: b.y - 3, w: 13, h: 10 }));
  if (k === "star") return surprise.things.map(s => ({ x: s.x - 4, y: s.y - 4, w: 12, h: 10 }));
  return surprise.things.filter(t => !t.popped).map(t => ({ x: t.x - 2, y: t.y - 2, w: 9, h: 9, thing: t }));
}

// for the hand cursor and the twinkles in hotspots.js
function surpriseSpots() {
  return surprise && surprise.kind === "parcel" ? surpriseBoxes() : [];
}

function tapSurprise(x, y) {
  if (!surprise || room !== surprise.room) return false;
  const box = surpriseBoxes().find(b => inBox(x, y, b));
  if (!box) return false;
  if (box.thing) {
    box.thing.popped = surprise.t;
    surprise.got++;
    music.sfx("pop");
  } else {
    surprise.got = SURPRISES[surprise.kind].need;
  }
  if (surprise.got >= SURPRISES[surprise.kind].need) endSurprise(true);
  return true;
}

function drawMouse(ctx, x, y, dir, step) {
  x = Math.round(x);
  const at = (dx, w) => (dir > 0 ? x + dx : x + 7 - dx - w);
  px(ctx, at(-3, 3), y + 2, 3, 1, "#c98a7e");
  px(ctx, at(0, 6), y, 6, 4, "#241a18");
  px(ctx, at(1, 5), y + 1, 5, 2, "#8e8478");
  px(ctx, at(5, 2), y + 1, 2, 2, "#8e8478");
  px(ctx, at(3, 2), y - 1, 2, 2, "#c98a7e");
  px(ctx, at(6, 1), y + 1, 1, 1, "#241a18");
  px(ctx, at(7, 1), y + 2, 1, 1, "#c98a7e");
  px(ctx, at(step ? 1 : 2, 1), y + 4, 1, 1, "#241a18");
  px(ctx, at(step ? 4 : 5, 1), y + 4, 1, 1, "#241a18");
}

function drawSock(ctx, x, y, wiggle) {
  y += wiggle;
  px(ctx, x - 1, y - 1, 5, 7, "#241a18");
  px(ctx, x, y, 3, 5, "#e8d8c0");
  px(ctx, x, y + 1, 3, 1, "#a8443a");
  px(ctx, x, y + 3, 3, 1, "#a8443a");
  px(ctx, x + 2, y + 4, 3, 2, "#241a18");
  px(ctx, x + 2, y + 4, 2, 1, "#e8d8c0");
}

function drawButterfly(ctx, x, y, open) {
  x = Math.round(x);
  y = Math.round(y);
  if (open) {
    px(ctx, x, y, 3, 3, "#d89a4a");
    px(ctx, x + 4, y, 3, 3, "#d89a4a");
    px(ctx, x + 1, y + 3, 2, 2, "#a8644a");
    px(ctx, x + 4, y + 3, 2, 2, "#a8644a");
    px(ctx, x + 1, y + 1, 1, 1, "#f4ead8");
    px(ctx, x + 5, y + 1, 1, 1, "#f4ead8");
  } else {
    px(ctx, x + 2, y, 1, 4, "#d89a4a");
    px(ctx, x + 4, y, 1, 4, "#d89a4a");
  }
  px(ctx, x + 3, y, 1, 5, "#241a18");
}

function drawSurpriseBubble(ctx, x, y, popped) {
  x = Math.round(x);
  y = Math.round(y);
  if (popped) {
    px(ctx, x, y, 1, 1, "#bcd8e0");
    px(ctx, x + 4, y, 1, 1, "#bcd8e0");
    px(ctx, x, y + 4, 1, 1, "#bcd8e0");
    px(ctx, x + 4, y + 4, 1, 1, "#bcd8e0");
    return;
  }
  px(ctx, x + 1, y, 3, 1, "#bcd8e0");
  px(ctx, x, y + 1, 1, 3, "#bcd8e0");
  px(ctx, x + 4, y + 1, 1, 3, "#bcd8e0");
  px(ctx, x + 1, y + 4, 3, 1, "#bcd8e0");
  px(ctx, x + 1, y + 1, 1, 1, "#f4ead8");
}

function drawPopcorn(ctx, x, y) {
  x = Math.round(x);
  y = Math.round(y);
  px(ctx, x, y + 1, 4, 2, "#f4ead8");
  px(ctx, x + 1, y, 2, 4, "#f4ead8");
  px(ctx, x + 1, y + 1, 1, 1, "#e8c860");
}

function drawParcel(ctx, b, t) {
  const y = b.y + (Math.floor(t * 2) % 2);
  px(ctx, b.x, y + 2, b.w, b.h - 2, "#241a18");
  px(ctx, b.x + 1, y + 3, b.w - 2, b.h - 4, "#a8744a");
  px(ctx, b.x + 5, y + 3, 1, b.h - 4, "#e8c860");
  px(ctx, b.x + 1, y + 5, b.w - 2, 1, "#e8c860");
  px(ctx, b.x + 3, y, 2, 2, "#a8443a");
  px(ctx, b.x + 6, y, 2, 2, "#a8443a");
  px(ctx, b.x + 5, y + 1, 1, 2, "#a8443a");
}

function drawSurprise(ctx) {
  if (pal.surpriseMark > 0 && !roomState.inBed) {
    const x = Math.round(pal.x + 9);
    const y = Math.round(pal.y - 12);
    px(ctx, x - 1, y - 1, 4, 10, "#241a18");
    px(ctx, x, y, 2, 5, "#f4e2b8");
    px(ctx, x, y + 6, 2, 2, "#f4e2b8");
  }
  if (!surprise) return;
  const k = surprise.kind;
  const t = surprise.t;
  if (room !== surprise.room) {
    // the parcel waits, a little bell blinks at the top so you know
    if (k === "parcel" && homeRoom() && Math.floor(t * 2) % 2 === 0) {
      px(ctx, 60, 2, 8, 7, "#241a18");
      px(ctx, 61, 3, 6, 4, "#e8c860");
      px(ctx, 63, 7, 2, 1, "#e8c860");
    }
    return;
  }
  if (k === "mouse") for (const m of surprise.things) drawMouse(ctx, m.x, m.y, m.dir, m.rest <= 0 && Math.floor(t * 8) % 2);
  if (k === "sock") for (const s of surprise.things) drawSock(ctx, s.x, s.y, t % 1.5 < 0.3 ? -1 : 0);
  if (k === "butterfly") for (const b of surprise.things) drawButterfly(ctx, b.x, b.y, Math.floor(t * 6) % 2);
  if (k === "bubbles") for (const b of surprise.things) drawSurpriseBubble(ctx, b.x, b.y, b.popped);
  if (k === "popcorn") for (const p of surprise.things) drawPopcorn(ctx, p.x, p.y);
  if (k === "parcel") drawParcel(ctx, PARCEL_SPOT, t);
  if (k === "star") {
    for (const s of surprise.things) {
      for (let i = 1; i <= 6; i++) {
        ctx.globalAlpha = 0.6 - i * 0.09;
        px(ctx, Math.round(s.x + i * 3), Math.round(s.y - i * 0.5), 2, 1, "#f4e2b8");
      }
      ctx.globalAlpha = 1;
      px(ctx, Math.round(s.x), Math.round(s.y), 2, 2, "#f4ead8");
    }
  }

  // how much time is left, and how many are still to catch
  const s = SURPRISES[k];
  px(ctx, 44, 1, s.need > 1 ? 48 : 40, 4, "#241a18");
  px(ctx, 45, 2, Math.max(0, Math.round((surprise.left / s.time) * 38)), 2, surprise.left < 3 ? "#c86a4a" : "#e8c860");
  if (s.need > 1) drawSmallNumber(ctx, s.need - surprise.got, 86, 1, "#f4e2b8");
}

// for the phone: parcels on the way, at the door and opened today
window.PARCELS_FOR_PHONE = () => {
  const list = parcels.opened.map(p => ({ name: p.name, from: p.from, status: "opened", eta: null }));
  if (parcels.waiting) list.unshift({ name: parcels.waiting.name, from: parcels.waiting.from, status: "at the door", eta: null });
  if (parcels.next) list.unshift({ name: parcels.next.name, from: parcels.next.from, status: "on the way", eta: parcels.next.at });
  return list;
};

window.goToParcel = () => {
  if (!state || !state.pet) return;
  closeBoxes();
  goToRoom("hallway");
};
