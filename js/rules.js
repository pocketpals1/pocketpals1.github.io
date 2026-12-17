// Game numbers. The same numbers live in the sql/ files (need speeds in sql/034_faster_needs.sql), change both!

const RULES = {
  // how much each need drops per hour
  decayPerHour: { hunger: 30, energy: 20, fun: 45, clean: 20 },
  // after this long without a save the player is away and needs drop faster,
  // but time away never takes a bar under awayFloor. Same numbers in sql/034_faster_needs.sql
  awayAfterHours: 0.5,
  awayDecayPerHour: { hunger: 7, energy: 6, fun: 7, clean: 6 },
  awayFloor: 20,

  startSparkles: 20,
  // extra Sparkles for making an account (not for guests or local mode), sql/016_welcome_gift.sql
  welcomeBonus: 100,
  foods: {
    apple:  { price: 2, hunger: 20, fun: 0 },
    cookie: { price: 3, hunger: 30, fun: 0 },
    candy:  { price: 1, hunger: 8, fun: 5 },
    fish:   { price: 4, hunger: 35, fun: 0 },
    carrot: { price: 2, hunger: 15, fun: 0 },
    bread:   { price: 2, hunger: 20, fun: 0 },
    cheese:  { price: 3, hunger: 25, fun: 0 },
    berries: { price: 2, hunger: 10, fun: 5 },
    milk:    { price: 1, hunger: 10, fun: 0 },
    pancake: { price: 5, hunger: 40, fun: 5 },
    yogurt:  { price: 4, hunger: 30, fun: 5, label: "Yogurt bowl" },
    // only sold at the supermarket bakery, see js/places.js
    croissant: { price: 6, hunger: 35, fun: 10, marketOnly: true },
    cupcake:   { price: 7, hunger: 25, fun: 20, marketOnly: true },
    cocoa:     { price: 5, hunger: 15, fun: 15, marketOnly: true, label: "Hot cocoa" },
    melon:     { price: 4, hunger: 25, fun: 5, marketOnly: true, label: "Melon slice" },
    pretzel:   { price: 5, hunger: 30, fun: 5, marketOnly: true },
  },
  // a favourite food gives extra fun, a food it doesn't like fills it up only half
  likedFun: 10,
  dislikedFun: -5,

  // a bath with a fancy soap is more fun
  soapFun: 5,

  // bath, nap and meal only give XP when that bar is under this (no button mashing for XP)
  careXpBelow: 70,

  care: {
    bath:   { clean: 40, xp: 5 },
    sleep:  { energy: 50, xp: 5 },
    tickle: { fun: 3 },
  },

  // every minigame lasts 45 seconds and gives the same rewards
  minigame: {
    seconds: 45,
    maxScore: 1500,
    maxSparkles: 50,
    // 1 Sparkle for this many points, so only really good games give the full 50
    pointsPerSparkle: 20,
    // after a game
    fun: 25, energy: -10, clean: -8, hunger: -5,
  },

  xpPerLevel: 100,

  // a code for an animal you already have gives that animal's own currency instead
  extraCodeCurrency: 100,

  // how you say goodbye to a visitor, same numbers as sql/005_visitor_friends.sql.
  // Only once per visit, so it can't be farmed
  visitorAnswers: {
    kind:  { friendship: 1,  sparkles: 2 },
    snack: { friendship: 2,  sparkles: -5 },
    busy:  { friendship: -1, sparkles: 0 },
    minFriendship: -5,
    maxFriendship: 10,
    // good friends leave a bigger tip when you're kind
    friendAt: 4,
    friendTip: 3,
    grumpyAt: -2,
    // the visitor book keeps this many chats for each visitor
    logChats: 8,
  },

  // player market, same numbers as sql/004_market.sql
  market: {
    minPrice: 5,
    maxPrice: 2000,
    // 10% of every sale, rounded up, goes into the weekly prize pot
    feePercent: 10,
    maxOpen: 6,
    listsPerDay: 10,
    tradesPerDay: 10,
    // top 3 of the weekly leaderboard share the pot
    prizeShares: [50, 30, 20],
  },
};

function marketFee(price) {
  return Math.ceil(price * RULES.market.feePercent / 100);
}

// weeks start on Monday, UTC
function weekStart(now = Date.now()) {
  const d = new Date(now);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (d.getUTCDay() + 6) % 7);
}

const NEEDS = ["hunger", "energy", "fun", "clean"];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// Works out what the bars are now, from the saved bars and the time they were saved
function decayedStats(pet, now = Date.now()) {
  const hours = Math.max(0, (now - pet.statsUpdatedAt) / 3600000);
  const out = {};
  const near = Math.min(hours, RULES.awayAfterHours);
  const away = Math.max(0, hours - RULES.awayAfterHours);
  for (const need of NEEDS) {
    const v = clamp(pet[need] - RULES.decayPerHour[need] * near, 0, 100);
    out[need] = Math.max(v - RULES.awayDecayPerHour[need] * away, Math.min(v, RULES.awayFloor));
  }
  return out;
}

// is the Pal tired / dirty / hungry enough for this care to give XP
function needsCare(stats, need) {
  return stats[need] < RULES.careXpBelow;
}

// the bar a care action fills, "energy" for sleep, "clean" for bath
function careNeed(action) {
  const rule = RULES.care[action];
  return rule ? NEEDS.find(n => rule[n] > 0 && rule.xp) || null : null;
}

function levelFromXp(xp) {
  return Math.floor(xp / RULES.xpPerLevel) + 1;
}

// daily gift in Sparkles: grows every day you come back in a row,
// day 7 is a big one, then it starts again
function dailyGiftFor(streak) {
  const day = ((streak - 1) % 7) + 1;
  return day === 7 ? 100 : 10 * day;
}

// "2026-12-15", the same day for everyone (UTC), like the database
function todayString(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

// what feeding does to the bars, with the Pal's own taste
function foodEffect(food, skin) {
  const rule = RULES.foods[food];
  const taste = TASTES[skin] || {};
  if (taste.likes === food) return { hunger: rule.hunger, fun: rule.fun + RULES.likedFun, taste: "likes" };
  if (taste.dislikes === food) return { hunger: Math.floor(rule.hunger / 2), fun: rule.fun + RULES.dislikedFun, taste: "dislikes" };
  return { hunger: rule.hunger, fun: rule.fun, taste: "ok" };
}

// Sparkles you get when you reach a new level, with a bonus every 5th level
// higher levels need more XP: what you earn is shrunk a bit more every level.
// Same formula as private.give_xp in sql/008_levels_and_couches.sql
function xpGain(amount, level) {
  return Math.ceil((amount * 100) / (100 + 10 * (level - 1)));
}

// the item you get for reaching a level, if there is one
function levelItem(level) {
  return Object.keys(ITEMS).find(id => ITEMS[id].levelReward === level) || null;
}

function levelReward(level) {
  return 10 * level + (level % 5 === 0 ? 50 : 0);
}

function sparklesForScore(score) {
  return Math.min(RULES.minigame.maxSparkles, Math.floor(score / RULES.minigame.pointsPerSparkle));
}

function xpForScore(score) {
  return 5 + Math.floor(score / 20);
}

// "pal-7kqm x3vd-r9tb" -> "7KQMX3VDR9TB"
function cleanCode(text) {
  let c = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (c.length === 15 && c.startsWith("PAL")) c = c.slice(3);
  return c;
}
