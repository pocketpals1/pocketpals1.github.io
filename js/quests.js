// Daily quests: 4 little jobs every day, each with a prize, and a bonus for doing all of them.
// Nobody writes new quests by hand. Every day picks 4 groups from the pool below, then one
// quest from each group and how many times, all from the day number (UTC, same day as the daily gift).
// So everyone gets the same quests on the same day, and they change at midnight UTC.
// The pool is in sql/019_daily_quests.sql too (table quest_templates), change both!
//
// A quest counts the things in `counters` you did today. Those are the same names as the
// achievement counters (eat, bath, swing...) plus a few just for quests:
// greet (say hello to a visitor), play_<game> and score_<game> (best score today)
// New place or activity? Add a quest here and a row in a new sql file, with from_day = tomorrow

// fromDay: the first day number (UTC days since 1970) it can be picked, like from_day in SQL
function quest(id, group, counters, goals, sparkles, text, dryOnly = false, fromDay = 0) {
  return { id, group, counters, goals, sparkles, text, dryOnly, fromDay };
}

const plural = (n, one, many) => n + " " + (n === 1 ? one : many);

const QUEST_POOL = [
  quest("tickle", "care", ["tickle"], [5, 10, 15], [10, 15, 20], n => "Tickle your Pal " + n + " times"),
  quest("bath", "care", ["bath"], [1, 2], [15, 25], n => n === 1 ? "Give your Pal a bath when it's dirty" : "Give your Pal 2 baths when it's dirty"),
  quest("sleep", "care", ["sleep"], [1, 2], [15, 25], n => n === 1 ? "Tuck your sleepy Pal into bed" : "Tuck your sleepy Pal into bed 2 times"),

  quest("eat", "food", ["eat"], [3, 5, 8], [10, 15, 20], n => "Feed your Pal " + n + " times"),

  quest("play", "games", ["play"], [1, 2, 3], [10, 20, 30], n => "Play " + plural(n, "minigame", "minigames")),

  quest("park", "outside", ["swing", "slide", "sandbox", "bench", "ducks", "icecream", "boat", "fountain", "stones", "picnic", "kite", "seesaw", "roundabout", "hopscotch"], [2, 3, 4], [10, 15, 20],
    n => "Go to the play park and do " + n + " fun things there"),
  quest("market", "outside", ["trolley", "gumball", "sample", "scale", "photo", "duckride"], [1, 2, 3], [10, 15, 20],
    n => "Go to the supermarket and do " + plural(n, "fun thing", "fun things") + " there"),
  quest("swing", "outside", ["swing"], [1, 2], [10, 15], n => n === 1 ? "Go on the swings in the play park" : "Go on the swings 2 times"),
  quest("slide", "outside", ["slide"], [1, 2], [10, 15], n => n === 1 ? "Whoosh down the slide in the play park" : "Whoosh down the slide 2 times"),
  quest("sandbox", "outside", ["sandbox"], [1], [10], () => "Build a sandcastle in the play park"),
  quest("ducks", "outside", ["ducks"], [1, 2], [10, 15], n => n === 1 ? "Say hi to the ducks in the play park" : "Visit the ducks in the play park 2 times"),
  quest("icecream", "outside", ["icecream"], [1], [15], () => "Get an ice cream in the play park"),
  quest("trolley", "outside", ["trolley"], [1], [10], () => "Take a trolley ride in the supermarket"),
  quest("boat", "outside", ["boat"], [1], [15], () => "Row a boat on the lake in the play park"),
  quest("fountain", "outside", ["fountain"], [1, 2], [10, 15], n => n === 1 ? "Make a wish at the fountain in the play park" : "Make 2 wishes at the fountain"),
  quest("kite", "outside", ["kite"], [1], [15], () => "Fly a kite in the meadow"),
  quest("picnic", "outside", ["picnic"], [1], [15], () => "Have a picnic in the meadow"),
  quest("seesaw", "outside", ["seesaw"], [1, 2], [10, 15], n => n === 1 ? "Go on the seesaw in the play park" : "Go on the seesaw 2 times"),
  quest("hopscotch", "outside", ["hopscotch"], [1], [10], () => "Play hopscotch in the play park"),
  quest("photo", "outside", ["photo"], [1], [15], () => "Take a picture in the supermarket photo booth"),
  quest("duckride", "outside", ["duckride"], [1], [10], () => "Ride the duck in the supermarket"),

  quest("greet", "garden", ["greet"], [1, 2, 3], [10, 15, 25], n => "Say hello to " + plural(n, "garden visitor", "garden visitors")),
  // dryOnly: not on rainy or snowy days, the rain waters everything and snow stops growing
  quest("water", "garden", ["water"], [2, 3, 4], [10, 15, 20], n => "Water your plants " + n + " times", true),
  quest("harvest", "garden", ["harvest"], [1, 2], [15, 25], n => n === 1 ? "Pick something you grew in the garden" : "Pick 2 things you grew in the garden", true),
];

// the café, salon, library, pond, boutique and vet from js/town.js, from 18 Dec 2026. Same rows in sql/020_town.sql
const TOWN_QUESTS_FROM = 20805;
QUEST_POOL.push(
  quest("cafe", "outside", ["cake", "cocoa", "biscuit", "cafetable"], [1, 2], [10, 15],
    n => n === 1 ? "Visit Crumb Café and have a treat" : "Go to Crumb Café and do 2 things there", false, TOWN_QUESTS_FROM),
  quest("salon", "outside", ["wash", "dryer", "brush"], [1, 2], [10, 15],
    n => n === 1 ? "Pamper your Pal at the pet salon" : "Do 2 things at the pet salon", false, TOWN_QUESTS_FROM),
  quest("library", "outside", ["read"], [1, 2], [10, 15],
    n => n === 1 ? "Read a story at the library" : "Read 2 stories at the library", false, TOWN_QUESTS_FROM),
  quest("pond", "outside", ["paddle", "pebbles", "pondpicnic", "skate"], [1, 2, 3], [10, 15, 20],
    n => "Go to Willow pond and do " + plural(n, "fun thing", "fun things") + " there", false, TOWN_QUESTS_FROM),
  quest("twirl", "outside", ["twirl"], [1], [10], () => "Do a twirl at the boutique", false, TOWN_QUESTS_FROM),
  quest("checkup", "outside", ["checkup"], [1], [15], () => "Take your Pal to the vet for a checkup", false, TOWN_QUESTS_FROM),
);

// one quest per food: give your Pal that food
const QUEST_FOODS = { apple: "an apple", carrot: "a carrot", bread: "some bread", berries: "some berries", cheese: "some cheese", milk: "some milk", cookie: "a cookie", fish: "a fish" };
for (const [food, words] of Object.entries(QUEST_FOODS)) {
  QUEST_POOL.push(quest("eat_" + food, "food", ["eat_" + food], [1, 2], [10, 15],
    n => n === 1 ? "Give your Pal " + words : "Give your Pal " + words + " 2 times"));
}

// play one game, or reach a score in it today
const QUEST_SCORES = { snack: [100, 200], bubble: [80, 150], fish: [60, 120], pairs: [100, 200], dash: [80, 160] };
for (const [game, goals] of Object.entries(QUEST_SCORES)) {
  QUEST_POOL.push(quest("play_" + game, "games", ["play_" + game], [1], [15], () => "Play " + GAMES[game].name));
  QUEST_POOL.push(quest("score_" + game, "games", ["score_" + game], goals, [15, 25], n => "Score " + n + " points in " + GAMES[game].name));
}

const QUESTS = Object.fromEntries(QUEST_POOL.map(q => [q.id, q]));

const QUEST_RULES = {
  perDay: 4,
  // all 4 done gives this on top
  bonusSparkles: 50,
  bonusFoodCount: 3,
  bonusFoods: ["apple", "berries", "bread", "carrot", "cheese", "cookie", "fish", "milk", "pancake", "yogurt"],
};

// a number from the day and a salt, the same as private.quest_mix in SQL
function questMix(day, salt) {
  const x = (day * 7919 + salt * 104729 + 12345) % 1000003;
  return (x * x + 31 * salt) % 1000003;
}

const byCode = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// today's quests: [{ slot, id, goal, sparkles }]. Same as private.quests_on
function pickQuests(day) {
  const wet = ["rain", "snow"].includes(weatherOnDay(day));
  const today = QUEST_POOL.filter(q => !(wet && q.dryOnly) && q.fromDay <= day);
  const groups = [...new Set(today.map(q => q.group))].sort(byCode);
  const order = groups.map((g, i) => ({ g, i: i + 1, key: questMix(day, i + 1) }))
    .sort((a, b) => a.key - b.key || byCode(a.g, b.g))
    .slice(0, QUEST_RULES.perDay);
  return order.map((o, slot) => {
    const pool = today.filter(q => q.group === o.g).sort((a, b) => byCode(a.id, b.id));
    const q = pool[questMix(day, 100 + o.i) % pool.length];
    const n = questMix(day, 200 + o.i) % q.goals.length;
    return { slot: slot + 1, id: q.id, goal: q.goals[n], sparkles: q.sparkles[n] };
  });
}

function bonusFoodOn(day) {
  return QUEST_RULES.bonusFoods[questMix(day, 300) % QUEST_RULES.bonusFoods.length];
}

function questText(q) {
  const t = QUESTS[q.id];
  return t ? t.text(q.goal) : "A secret quest";
}

function questDay(now = Date.now()) {
  return Math.floor(now / 86400000);
}

// hours and minutes until new quests (midnight UTC)
function timeToNewQuests(now = Date.now()) {
  const left = Math.ceil(((questDay(now) + 1) * 86400000 - now) / 60000);
  const h = Math.floor(left / 60);
  return h > 0 ? h + " h " + (left % 60) + " min" : (left % 60) + " min";
}
