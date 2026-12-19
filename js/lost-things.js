// Lost and found: every day somebody in town loses something, and it's hidden somewhere
// on one of the town screens. They tell you where they were, you go and look (it twinkles
// now and then), tap it, and give it back to them for Sparkles. New every day at midnight UTC,
// the same for everyone, picked from the day number like the quests.
// The database only keeps if you found and gave it back today (sql/049_adventures.sql)

const LOST_RULES = { sparkles: 25 };

// who can lose things: the helpers from the town book, the places you don't have to buy
const LOST_OWNERS = ["cafe", "salon", "library", "pond", "boutique", "vet", "market", "park"];

const LOST_THINGS = {
  glasses:  { name: "reading glasses", them: true, colors: { k: "#3a2c26", g: "#c8e0e8" }, rows: [
    ".......", "kkk.kkk", "kgk.kgk", "kkkkkkk", ".......",
  ] },
  mitten:   { name: "red mitten", colors: { r: "#b0443a", w: "#f4ead8" }, rows: [
    ".rrr...", "rrrr.r.", "rrrrrr.", "rrrrrr.", ".wwww..",
  ] },
  key:      { name: "door key", colors: { y: "#e8c860", o: "#a8843a" }, rows: [
    ".yy....", "y..yyyy", ".yy.y.y", ".......", ".......",
  ] },
  locket:   { name: "heart locket", colors: { y: "#e8c860", p: "#d88a9a" }, rows: [
    "..y.y..", ".y...y.", "..ppp..", ".ppppp.", "..ppp..",
  ] },
  teddy:    { name: "tiny teddy", colors: { b: "#a8784a", k: "#241a18" }, rows: [
    "b.bb.b.", ".bbbb..", ".bkkb..", "bbbbbb.", ".b..b..",
  ] },
  notebook: { name: "notebook", colors: { u: "#4a6a8a", w: "#f4ead8" }, rows: [
    "uuuuuu.", "uwwwwu.", "uwuuwu.", "uwwwwu.", "uuuuuu.",
  ] },
  whistle:  { name: "silver whistle", colors: { s: "#b8c0c8", k: "#5e646a" }, rows: [
    ".......", "kssssss", "ksskss.", ".sss...", ".......",
  ] },
  ribbon:   { name: "blue ribbon", colors: { b: "#5a8ac0", B: "#3a5a8a" }, rows: [
    "bb.bb..", "bBbBb..", ".bBb...", ".b.b...", "b...b..",
  ] },
  watch:    { name: "pocket watch", colors: { y: "#e8c860", w: "#f4ead8", k: "#3a2c26" }, rows: [
    "..y....", ".yyy...", "ywkwy..", "ywwwy..", ".yyy...",
  ] },
  toycar:   { name: "toy car", colors: { r: "#c0443a", g: "#c8e0e8", k: "#241a18" }, rows: [
    ".......", "..rgr..", "rrrrrrr", ".k...k.", ".......",
  ] },
};

// where things get lost: a town screen, a spot on it and what the owner remembers
const LOST_SPOTS = [
  { room: "park", x: 106, y: 47, said: "I sat on a bench in the play park and felt something slip out of my pocket..." },
  { room: "park_lake", x: 24, y: 46, said: "I was throwing a coin in the wishing fountain by the park lake when I lost it!" },
  { room: "park_meadow", x: 2, y: 58, said: "I was watching the kites in the meadow, behind the play park. Maybe it's there?" },
  { room: "market", x: 8, y: 62, said: "I had a gumball at the supermarket, it must have rolled away near the door." },
  { room: "market_bakery", x: 80, y: 48, said: "I tried a free sample at the supermarket bakery and then it was gone!" },
  { room: "market_gifts", x: 106, y: 62, said: "I had a go on the duck ride in the supermarket gift corner. Did I drop it there?" },
  { room: "cafe", x: 10, y: 58, said: "I sat at a table in Crumb Café with a cocoa. Maybe under the table?" },
  { room: "salon", x: 28, y: 52, said: "I was getting washed at the salon. It might be on the floor by the tub." },
  { room: "library", x: 4, y: 62, said: "I was reading in the quiet corner of the library, by the little table." },
  { room: "pond", x: 4, y: 60, said: "I sat on the sand at Willow pond and watched the frogs. I bet it's in the sand!" },
  { room: "boutique", x: 110, y: 58, said: "I tried on hats in the boutique fitting room. Maybe it fell out there?" },
  { room: "vet", x: 112, y: 58, said: "I was waiting at the vet's front desk. Have a look around there?" },
];

// today's lost thing: { owner (place), name (who), thing, spot }. Same for everyone
function lostToday(day = questDay()) {
  const owner = LOST_OWNERS[questMix(day, 500) % LOST_OWNERS.length];
  const things = Object.keys(LOST_THINGS).sort();
  const thing = things[questMix(day, 501) % things.length];
  const spots = LOST_SPOTS.filter(s => PLACES[s.room] && PLACES[s.room].group !== owner);
  const spot = spots[questMix(day, 502) % spots.length];
  return { owner, who: TOWN_BOOK[owner].helper, thing, spot };
}

function lostName(l) {
  return LOST_THINGS[l.thing].name;
}

function lostPlaceName(place) {
  return PLACES[place] ? PLACES[place].name : place;
}

function drawLostThing(c, id, x, y) {
  const t = LOST_THINGS[id];
  drawGrid(c, t.rows, x, y, t.colors);
}

// ---------- in town ----------

function lostState() {
  return advInfo ? advInfo.lost : null;
}

function lostHere() {
  const s = lostState();
  if (!s || s.found || tripAway()) return null;
  const l = lostToday();
  return l.spot.room === room ? l : null;
}

function drawLost(ctx) {
  if (talk || minigame) return;
  const l = lostHere();
  if (l) {
    drawLostThing(ctx, l.thing, l.spot.x, l.spot.y);
    // a twinkle now and then so you can spot it
    const t = performance.now() / 1000;
    if (t % 3 < 0.5) {
      const sx = l.spot.x + 6;
      const sy = l.spot.y - 2;
      px(ctx, sx, sy - 1, 1, 3, "#fff4c0");
      px(ctx, sx - 1, sy, 3, 1, "#fff4c0");
    }
  }
  drawLostOwnerBubble(ctx);
}

// once you found it, the owner has a bubble with the thing in it
function lostOwnerHere() {
  const s = lostState();
  if (!s || !s.found || s.returned) return null;
  const l = lostToday();
  const helper = TOWN_HELPERS[l.owner];
  return helper && helper.room === room ? l : null;
}

function drawLostOwnerBubble(ctx) {
  const l = lostOwnerHere();
  if (!l) return;
  const b = TOWN_HELPERS[l.owner].box();
  // the town book's help bubble sits in the middle, then this one goes to the left of it
  const x = Math.round(b.x + b.w / 2) - 5 - (helpHere() === l.owner ? 13 : 0);
  const y = Math.max(1, Math.round(b.y) - 13) - Math.floor(performance.now() / 450) % 2;
  const ink = "#241a18";
  px(ctx, x, y, 11, 9, ink);
  px(ctx, x + 1, y + 1, 9, 7, "#f4ecdc");
  px(ctx, x + 4, y + 9, 3, 1, ink);
  px(ctx, x + 5, y + 10, 1, 1, ink);
  drawLostThing(ctx, l.thing, x + 2, y + 2);
}

// tapping the thing finds it, tapping the owner afterwards gives it back
function lostTap(x, y) {
  const l = lostHere();
  if (l && inBox(x, y, { x: l.spot.x - 3, y: l.spot.y - 3, w: 13, h: 11 })) {
    foundLost(l);
    return true;
  }
  const o = lostOwnerHere();
  if (o) {
    const b = TOWN_HELPERS[o.owner].box();
    if (inBox(x, y, { x: b.x - 2, y: b.y - 15, w: b.w + 4, h: b.h + 17 })) {
      returnLost(o);
      return true;
    }
  }
  return false;
}

async function foundLost(l) {
  const fresh = await act(() => backend.foundLost());
  if (!fresh) return;
  advUpdate(fresh);
  questPointer = null;
  pal.hop = 0.4;
  music.sfx("chime");
  showPopup("You found it!", "It's " + l.who + "'s " + lostName(l) + "! Take it back to " + l.who + " at the " +
    lostPlaceName(l.owner) + ". Open Adventures and tap Take it back to go there.", state.pet.skin);
}

async function returnLost(l) {
  const result = await act(() => backend.returnLost());
  if (!result) return;
  state = result.state;
  refreshPanel();
  advUpdate(result.adv);
  questPointerDone("lostfound");
  pal.hop = 0.4;
  for (let i = 0; i < 3; i++) pal.floaters.push({ icon: "heart", x: pal.x + 4 + i * 5, y: pal.y - 2 - i * 2, life: 1.2 + i * 0.2 });
  music.sfx("chime");
  showPopup("Thank you!", l.who + ": \u201cMy " + lostName(l) + "! You found it! Here, " + result.sparkles +
    " Sparkles for you.\u201d Someone else will lose something tomorrow, check Adventures again!", state.pet.skin);
}

function goLook() {
  const l = lostToday();
  goToPlace({ room: l.spot.room, box: () => null, note: "Look around for " + l.who + "'s " + lostName(l) + ". It twinkles now and then!" },
    "lostlook", "Lost and found");
}

function goReturn() {
  const l = lostToday();
  goToPlace({ room: TOWN_HELPERS[l.owner].room, box: TOWN_HELPERS[l.owner].box, note: "Tap " + l.who + " to give back the " + lostName(l) },
    "lostfound", "Lost and found");
}

// a little bubble with the lost thing on the Map: a yellow one where it was lost,
// a white one over the owner's place once you found it
function drawLostOnMap(c) {
  const s = lostState();
  if (!s || s.returned) return;
  const l = lostToday();
  const group = s.found ? l.owner : PLACES[l.spot.room].group;
  const spot = MAP_SPOTS[group];
  if (!spot) return;
  const x = spot.x + 1;
  const y = spot.y + 1 - Math.floor(performance.now() / 450) % 2;
  px(c, x, y, 11, 9, "#241a18");
  px(c, x + 1, y + 1, 9, 7, s.found ? "#f4ecdc" : "#f0d070");
  px(c, x + 4, y + 9, 3, 1, "#241a18");
  drawLostThing(c, l.thing, x + 2, y + 2);
}

// ---------- the backend side in local mode, same as sql/049_adventures.sql ----------

Object.assign(LocalBackend.prototype, {
  lostToday() {
    const a = this.adv();
    if (!a.lost || a.lost.day !== questDay()) a.lost = { day: questDay(), found: false, returned: false };
    return a.lost;
  },

  async foundLost() {
    this.lostToday().found = true;
    this.write();
    return this.advJson();
  },

  async returnLost() {
    const l = this.lostToday();
    if (!l.found) throw new Error("Find it first!");
    if (l.returned) throw new Error("You already gave it back today. Thank you!");
    l.returned = true;
    this.save.pet.sparkles += LOST_RULES.sparkles;
    this.bump("lostfound");
    this.write();
    return { sparkles: LOST_RULES.sparkles, adv: this.advJson(), state: this.state() };
  },
});
