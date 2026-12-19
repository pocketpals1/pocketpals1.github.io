// Rare plants: a special pot in the garden for rare seeds your Pal brings home from adventures
// (everyone gets one Moonbell seed to start). A rare plant only grows when you water it at the
// right time: after each drink it rests, then it glows and wants water for a while.
// Too early and it isn't thirsty yet, too late and it wilts a little and loses a step.
// Water it on time enough times and it blooms. Pick it for Sparkles, and the first bloom of each
// kind gives you a potted one for your house.
// Same numbers in sql/049_adventures.sql (rare_plants), change both!

const RARE_PLANTS = {
  moonbell:   { name: "Moonbell",    need: 3, wait: 30,  window: 90,  sparkles: 60,  prize: "pot_moonbell",
                colors: { f: "#c8d0f0", c: "#8a9ad0" } },
  sunpetal:   { name: "Sunpetal",    need: 4, wait: 60,  window: 120, sparkles: 100, prize: "pot_sunpetal",
                colors: { f: "#f0c048", c: "#d8703a" } },
  frostlily:  { name: "Frost lily",  need: 4, wait: 120, window: 120, sparkles: 150, prize: "pot_frostlily",
                colors: { f: "#e8f4f8", c: "#88c0d8" } },
  starorchid: { name: "Star orchid", need: 5, wait: 180, window: 180, sparkles: 250, prize: "pot_starorchid",
                colors: { f: "#d8a0e0", c: "#e8c860" } },
};

const RARE_ORDER = ["moonbell", "sunpetal", "frostlily", "starorchid"];

// the pot sits in the garden, right of the watering can
const RARE_POT = { x: 100, y: 57, w: 11, h: 15 };

// the potted flower you win, furniture for the house
const POT_ROWS = [
  "..ff..ff..",
  ".fcff.fcf.",
  "..ff..ff..",
  "...s..s...",
  ".l.s.ls...",
  "..lssss...",
  "....ss....",
  "oooooooooo",
  "oppppppppo",
  ".oPPPPPPo.",
  ".oppppppo.",
  ".oPPPPPPo.",
  "..oooooo..",
];

for (const id of RARE_ORDER) {
  const r = RARE_PLANTS[id];
  FURNITURE[r.prize] = {
    name: "Potted " + r.name.toLowerCase(), price: 0, gift: true, rarePrize: id,
    colors: { ...r.colors, s: "#5e7a3a", l: "#6e8a4a", o: "#4a2a1a", p: "#b0643a", P: "#8a4a2a" },
    rows: POT_ROWS,
  };
  ITEMS[r.prize] = { ...FURNITURE[r.prize], slot: "furniture" };
}

// where a rare plant is now: { phase: none / empty / thirsty / resting / wilting / bloom, opens, closes }
function rarePhase(rare, now) {
  if (!rare) return { phase: "none" };
  if (!rare.plant) {
    const seeds = Object.values(rare.seeds || {}).some(n => n > 0);
    return { phase: seeds ? "empty" : "none" };
  }
  const p = RARE_PLANTS[rare.plant];
  if (rare.waters >= p.need) return { phase: "bloom" };
  if (!rare.waters) return { phase: "thirsty", first: true };
  const opens = rare.lastWater + p.wait * 60000 / ADV_SPEED;
  const closes = opens + p.window * 60000 / ADV_SPEED;
  if (now < opens) return { phase: "resting", opens, closes };
  if (now <= closes) return { phase: "thirsty", opens, closes };
  return { phase: "wilting" };
}

function minutesText(ms) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  if (m < 60) return m + " min";
  const h = Math.floor(m / 60);
  return h + " h" + (m % 60 ? " " + (m % 60) + " min" : "");
}

function clockText(ms) {
  const d = new Date(ms);
  return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0");
}

// ---------- drawing ----------

// the pot with the plant in it. big: for the window, in the garden it's the small one
function drawRarePot(c, rare, x, y, now = advNow()) {
  const ph = rarePhase(rare, now);
  const t = performance.now() / 1000;
  const glow = ph.phase === "thirsty" || ph.phase === "bloom";
  if (glow) {
    c.fillStyle = "rgba(240, 220, 120, " + (0.18 + Math.sin(t * 4) * 0.1).toFixed(2) + ")";
    c.fillRect(x - 3, y - 4, 17, 20);
  }
  // the pot
  px(c, x, y + 9, 11, 1, "#4a2a1a");
  px(c, x + 1, y + 10, 9, 4, "#b0643a");
  px(c, x + 1, y + 11, 9, 1, "#8a4a2a");
  px(c, x + 2, y + 14, 7, 1, "#4a2a1a");
  px(c, x + 1, y + 9, 9, 1, "#5e3a22");
  if (!rare || !rare.plant) {
    if (ph.phase === "empty" && Math.floor(t * 2) % 2) {
      px(c, x + 5, y + 4, 1, 3, "#f0d070");
      px(c, x + 4, y + 5, 3, 1, "#f0d070");
    }
    return;
  }
  const p = RARE_PLANTS[rare.plant];
  const stage = Math.min(1, rare.waters / p.need);
  const droop = ph.phase === "wilting";
  const stem = droop ? "#8a8a5a" : "#5e7a3a";
  const tall = Math.round(2 + stage * 6);
  px(c, x + 5, y + 9 - tall, 1, tall, stem);
  if (tall > 3) {
    px(c, x + 3, y + 7, 2, 1, droop ? "#9a9a6a" : "#6e8a4a");
    px(c, x + 6, y + 6 + (droop ? 2 : 0), 2, 1, droop ? "#9a9a6a" : "#6e8a4a");
  }
  if (ph.phase === "bloom") {
    const bob = Math.floor(t * 2) % 2;
    const fy = y + 9 - tall - 3 - bob;
    px(c, x + 3, fy + 1, 5, 2, p.colors.f);
    px(c, x + 4, fy, 3, 4, p.colors.f);
    px(c, x + 5, fy + 1, 1, 1, p.colors.c);
    if (Math.floor(t * 3) % 3 === 0) px(c, x + 9, fy - 1, 1, 1, "#fff4c0");
    if (Math.floor(t * 3) % 3 === 1) px(c, x + 1, fy + 2, 1, 1, "#fff4c0");
  } else {
    px(c, x + (droop ? 6 : 4), y + 9 - tall - 1 + (droop ? 2 : 0), 3, 2, droop ? "#9a8a7a" : p.colors.c);
  }
  if (ph.phase === "thirsty") {
    const bob = Math.floor(t * 3) % 2;
    drawIcon(c, "drop", x + 8, y - 4 - bob);
  }
  if (ph.phase === "wilting" && Math.floor(t * 2) % 2) {
    px(c, x + 9, y - 3, 2, 4, "#c0443a");
    px(c, x + 9, y + 2, 2, 1, "#c0443a");
  }
}

// ---------- in the garden ----------

function drawRareGarden(ctx) {
  if (!advInfo || room !== "garden") return;
  drawRarePot(ctx, advInfo.rare, RARE_POT.x, RARE_POT.y);
}

// what tapping the pot does: water, pick, or open the window to plant a seed
function rareTap(x, y) {
  if (!advInfo || room !== "garden") return false;
  if (!inBox(x, y, { x: RARE_POT.x - 2, y: RARE_POT.y - 4, w: RARE_POT.w + 4, h: RARE_POT.h + 4 })) return false;
  const rare = advInfo.rare;
  const ph = rarePhase(rare, advNow());
  if (ph.phase === "thirsty" || ph.phase === "wilting") waterRare();
  else if (ph.phase === "bloom") pickRare();
  else if (ph.phase === "resting") {
    toast("Not yet! The " + RARE_PLANTS[rare.plant].name + " is resting. It glows and wants water again at " +
      clockText(ph.opens - advSkew) + " (in " + minutesText(ph.opens - advNow()) + ")");
  } else openAdventures("rare");
  return true;
}

let rareToastFor = null;

// once a thirsty window opens, say so, even when you're in another room
function checkRareThirst() {
  if (!advInfo || !advInfo.rare || !advInfo.rare.plant || tripAway()) return;
  const ph = rarePhase(advInfo.rare, advNow());
  const key = advInfo.rare.plant + ":" + advInfo.rare.waters + ":" + ph.phase;
  if (key === rareToastFor) return;
  rareToastFor = key;
  const name = RARE_PLANTS[advInfo.rare.plant].name;
  if (ph.phase === "thirsty" && !ph.first) toast("Your " + name + " is thirsty! Water it in the garden in the next " + minutesText(ph.closes - advNow()));
  if (ph.phase === "bloom") toast("Your " + name + " bloomed! Pick it in the garden");
  if (ph.phase === "wilting") toast("Oh no, your " + name + " is wilting! Water it in the garden");
}

async function plantRare(seed) {
  const fresh = await act(() => backend.plantRare(seed));
  if (!fresh) return;
  advUpdate(fresh);
  toast("You planted a " + RARE_PLANTS[seed].name + "! Water it now to start it growing");
  fillAdventures();
}

async function waterRare() {
  const name = RARE_PLANTS[advInfo.rare.plant].name;
  const result = await act(() => backend.waterRare());
  if (!result) return;
  advUpdate(result.adv);
  questPointerDone("rarewater");
  const p = RARE_PLANTS[advInfo.rare.plant];
  music.sfx("chime");
  if (result.result === "late") {
    toast("Glug glug. The " + name + " was wilting, so it lost a step. Water it on time next time!");
  } else if (advInfo.rare.waters >= p.need) {
    toast("The " + name + " bloomed! Tap it to pick it");
  } else {
    const ph = rarePhase(advInfo.rare, advNow());
    const left = p.need - advInfo.rare.waters;
    toast("Glug glug! " + left + " more on time " + (left === 1 ? "drink" : "drinks") + " to bloom. Next drink at " +
      clockText(ph.opens - advSkew) + ", come back then!");
  }
  if (!$("adv-box").classList.contains("hidden")) fillAdventures();
}

async function pickRare() {
  const result = await act(() => backend.pickRare());
  if (!result) return;
  state = result.state;
  refreshPanel();
  advUpdate(result.adv);
  const p = RARE_PLANTS[result.plant];
  pal.hop = 0.4;
  music.sfx("chime");
  let text = "You picked the " + p.name + " and got " + result.sparkles + " Sparkles!";
  if (result.prize) text += " It's your first one, so here's a Potted " + p.name.toLowerCase() + " for your house. Put it in a room with the Shop.";
  showPopup("It bloomed!", text, state.pet.skin);
}

// ---------- the backend side in local mode, same as sql/049_adventures.sql ----------

Object.assign(LocalBackend.prototype, {
  async plantRare(seed) {
    const r = this.adv().rare;
    if (!RARE_PLANTS[seed]) throw new Error("Unknown seed");
    if (r.plant) throw new Error("The pot already has a plant");
    if (!(r.seeds[seed] > 0)) throw new Error("You don't have that seed. Adventures bring them home");
    r.seeds[seed]--;
    Object.assign(r, { plant: seed, waters: 0, lastWater: null });
    this.write();
    return this.advJson();
  },

  async waterRare() {
    const r = this.adv().rare;
    if (!r.plant) throw new Error("Plant a seed first");
    const p = RARE_PLANTS[r.plant];
    const ph = rarePhase(r, Date.now());
    let result;
    if (ph.phase === "bloom") throw new Error("It already bloomed, pick it!");
    if (ph.phase === "resting") throw new Error("Not yet! It's still resting. Wait until it glows");
    if (ph.phase === "wilting") {
      r.waters = Math.max(1, r.waters - 1);
      result = "late";
    } else {
      r.waters++;
      result = "ontime";
      this.bump("rarewater");
    }
    r.lastWater = Date.now();
    if (r.waters >= p.need) result = "bloom";
    this.write();
    return { result, adv: this.advJson() };
  },

  async pickRare() {
    const r = this.adv().rare;
    if (!r.plant || r.waters < RARE_PLANTS[r.plant].need) throw new Error("It hasn't bloomed yet");
    const id = r.plant;
    const p = RARE_PLANTS[id];
    this.save.pet.sparkles += p.sparkles;
    this.bump("bloom");
    this.bump("bloom_" + id);
    let prize = null;
    if (!this.save.items.includes(p.prize)) {
      this.save.items.push(p.prize);
      prize = p.prize;
    }
    Object.assign(r, { plant: null, waters: 0, lastWater: null });
    this.write();
    return { plant: id, sparkles: p.sparkles, prize, adv: this.advJson(), state: this.state() };
  },
});
