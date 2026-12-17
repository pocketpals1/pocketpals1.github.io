// The warmth meter. On snowy days your Pal slowly gets cold, on sunny summer days it gets hot.
// Warm clothes, cozy furniture, the fireplace and hot cocoa help when it's cold,
// cool clothes, a fan, shade and ice cream help when it's hot.
// Getting your Pal comfy again gives a little bonus, a few times a day. Nothing bad ever happens.
// Same numbers as sql/025_warmth.sql, change both!

const WARMTH = {
  // 50 is just right, the meter goes from 10 (cold) to 90 (hot)
  comfy: 50,
  comfyLow: 35,
  comfyHigh: 65,
  min: 10,
  max: 90,

  // points per hour
  dropCold: 8,
  dropWithOne: 3,
  backWithTwo: 4,
  backOnMildDays: 10,

  // warming things never push past this, cooling things never below coolFloor
  warmCap: 60,
  coolFloor: 40,

  // tap the fireplace or close the curtains
  fire: 25,
  shade: -20,
  waitSeconds: 20 * 60,

  bonusSparkles: 5,
  bonusFun: 5,
  bonusesPerDay: 3,

  // clothes and furniture: 1 is warm, -1 is cool
  items: {
    sweater: 1, purplescarf: 1, jinglescarf: 1, snowjumper: 1, velvetcape: 1, furcoat: 1, royalrobe: 1, sm_beanie: 1,
    starrycloak: 1, rainbowscarf: 1, tartanscarf: 1, cardigan: 1,
    wd_scarf: 1, wd_trench: 1, rf_scarf: 1, rf_mittens: 1, rc_hoodie: 1,
    sl_earmuffs: 1, sl_scarf: 1, sl_vest: 1, sl_pompom: 1,
    armchair: 1, couch_plum: 1, couch_sage: 1, couch_rust: 1, couch_velvet: 1, couch_star: 1,
    couch_royal: 1, rug_teal: 1, rug_gold: 1, chandelier: 1,

    cap: -1, shades: -1, bandana: -1, boater: -1, sweatband: -1, sailortop: -1, fisherhat: -1,
    polkadress: -1, mk_straw: -1, mk_lei: -1, mk_shirt: -1, mk_shades: -1,
    fishtank: -1, deskfan: -1,
  },

  // how much a food warms (more than 0) or cools (less than 0) your Pal
  foods: { cocoa: 30, pancake: 10, croissant: 10, gingerbread: 10, melon: -25, yogurt: -10, milk: -10 },

  // things to do on the Map
  outside: {
    cocoa: 30, dryer: 15, cafetable: 10, nook: 10,
    icecream: -30, paddle: -20, fountain: -10, boat: -10,
  },
};

const WARMTH_TEST = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? new URLSearchParams(location.search).get("feel") : null;

// "cold" on snowy days, "hot" on sunny days from May to September, "mild" otherwise
function dayFeel(day) {
  if (WARMTH_TEST && day === Math.floor(Date.now() / 86400000)) return WARMTH_TEST;
  const w = weatherOnDay(day);
  const month = new Date(day * 86400000).getUTCMonth() + 1;
  if (w === "snow") return "cold";
  if (w === "sunny" && month >= 5 && month <= 9) return "hot";
  return "mild";
}

function feelNow() {
  return dayFeel(Math.floor(Date.now() / 86400000));
}

// worn clothes, plus 1 if a warm (or cool) piece of furniture stands anywhere in the house
function warmThings(pet) {
  let warm = 0;
  let cool = 0;
  for (const id of Object.values(pet.outfit || {})) {
    if (WARMTH.items[id] > 0) warm++;
    if (WARMTH.items[id] < 0) cool++;
  }
  const pieces = INDOOR.flatMap(r => ((pet.decor || {})[r] || {}).spots || []);
  if (pieces.some(id => WARMTH.items[id] > 0)) warm++;
  if (pieces.some(id => WARMTH.items[id] < 0)) cool++;
  return { warm: Math.min(2, warm), cool: Math.min(2, cool) };
}

function toward(v, target, step) {
  return v < target ? Math.min(target, v + step) : Math.max(target, v - step);
}

// the warmth after some time, day by day because the weather changes every day.
// Same as private.warmth_after
function warmthAfter(w, from, to, things) {
  let t = from;
  while (t < to) {
    const day = Math.floor(t / 86400000);
    const end = Math.min(to, (day + 1) * 86400000);
    const hours = (end - t) / 3600000;
    const feel = dayFeel(day);
    if (feel === "cold") {
      if (things.warm >= 2) w = toward(w, WARMTH.comfy, WARMTH.backWithTwo * hours);
      else w = Math.max(Math.min(w, WARMTH.min), w - (things.warm ? WARMTH.dropWithOne : WARMTH.dropCold) * hours);
    } else if (feel === "hot") {
      if (things.cool >= 2) w = toward(w, WARMTH.comfy, WARMTH.backWithTwo * hours);
      else w = Math.min(Math.max(w, WARMTH.max), w + (things.cool ? WARMTH.dropWithOne : WARMTH.dropCold) * hours);
    } else {
      w = toward(w, WARMTH.comfy, WARMTH.backOnMildDays * hours);
    }
    t = end;
  }
  return w;
}

function currentWarmth(pet, now = Date.now()) {
  if (pet.warmth == null) return WARMTH.comfy;
  return warmthAfter(pet.warmth, pet.warmthAt || now, now, warmThings(pet));
}

function isComfy(w) {
  return w >= WARMTH.comfyLow && w <= WARMTH.comfyHigh;
}

// what a warming or cooling thing does: it only ever helps, never makes it worse
function warmedBy(w, amount) {
  if (amount > 0 && w < WARMTH.warmCap) return Math.min(WARMTH.warmCap, w + amount);
  if (amount < 0 && w > WARMTH.coolFloor) return Math.max(WARMTH.coolFloor, w + amount);
  return w;
}

function warmthWord(w) {
  if (w < 20) return "Cold";
  if (w < WARMTH.comfyLow) return "Chilly";
  if (w <= WARMTH.comfyHigh) return "Comfy";
  if (w <= 80) return "Warm";
  return "Too hot";
}

function warmthTip(pet) {
  const name = pet.name;
  const feel = feelNow();
  const w = currentWarmth(pet);
  if (feel === "cold") {
    return "It's snowy today, so " + name + " slowly gets cold. Scarves, sweaters and cozy furniture keep " +
      name + " warm, and the fireplace and hot cocoa warm it up fast." +
      (isComfy(w) ? "" : " Getting " + name + " comfy again gives a little bonus.");
  }
  if (feel === "hot") {
    return "It's a hot sunny day, so " + name + " slowly gets too warm. Cool clothes and a desk fan help, " +
      "and closing the curtains, ice cream or paddling in the pond cool it down fast." +
      (isComfy(w) ? "" : " Getting " + name + " comfy again gives a little bonus.");
  }
  return name + " feels " + warmthWord(w).toLowerCase() + ". On snowy days and hot summer days this meter matters, " +
    "and warm or cool clothes really help.";
}
