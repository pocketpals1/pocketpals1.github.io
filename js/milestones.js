// Achievements for things you do again and again: baths, naps, each food, games played,
// and higher game scores. Each one gives Sparkles once.
// The same list is in sql/006_milestones_and_levels.sql, change both!

const COUNTERS = {
  bath:   "Baths",
  sleep:  "Naps",
  tickle: "Tickles",
  eat:    "Meals",
  play:   "Games played",
};

function milestone(id, name, counter, goal, sparkles, group) {
  return { id, name, counter, goal, sparkles, group };
}

const MILESTONES = [
  milestone("bath_5",    "Bubble beginner",   "bath", 5,   20,  "Care"),
  milestone("bath_25",   "Squeaky clean",     "bath", 25,  60,  "Care"),
  milestone("bath_100",  "Bath master",       "bath", 100, 200, "Care"),
  milestone("sleep_5",   "Sleepyhead",        "sleep", 5,   20,  "Care"),
  milestone("sleep_25",  "Dream catcher",     "sleep", 25,  60,  "Care"),
  milestone("sleep_100", "Snooze champion",   "sleep", 100, 200, "Care"),
  milestone("tickle_20",  "Giggles",          "tickle", 20,  20,  "Care"),
  milestone("tickle_100", "Tickle monster",   "tickle", 100, 80,  "Care"),
  milestone("eat_10",   "Little appetite",    "eat", 10,  20,  "Food"),
  milestone("eat_50",   "Big appetite",       "eat", 50,  60,  "Food"),
  milestone("eat_200",  "Bottomless tummy",   "eat", 200, 200, "Food"),
  milestone("play_10",  "Game fan",           "play", 10,  30,  "Games"),
  milestone("play_50",  "Game lover",         "play", 50,  100, "Games"),
  milestone("play_200", "Arcade legend",      "play", 200, 300, "Games"),
];

// every food has two of its own: eat it 10 times and 50 times
const FOOD_FAN_NAMES = {
  apple: "Apple", cookie: "Cookie", candy: "Candy", fish: "Fish", carrot: "Carrot",
  bread: "Bread", cheese: "Cheese", berries: "Berry", milk: "Milk", pancake: "Pancake", yogurt: "Yogurt",
  croissant: "Croissant", cupcake: "Cupcake", cocoa: "Cocoa", melon: "Melon", pretzel: "Pretzel",
};
for (const [food, name] of Object.entries(FOOD_FAN_NAMES)) {
  COUNTERS["eat_" + food] = name + " eaten";
  MILESTONES.push(milestone("eat_" + food + "_10", name + " fan", "eat_" + food, 10, 15, "Food"));
  MILESTONES.push(milestone("eat_" + food + "_50", name + " lover", "eat_" + food, 50, 50, "Food"));
}

// high scores past the clothes prizes, for when you play the harder levels
const SCORE_TIERS = {
  snack:  [600, 900, 1200],
  bubble: [450, 700, 1000],
  fish:   [400, 650, 900],
  pairs:  [600, 850, 1100],
  dash:   [450, 700, 950],
};
for (const [game, goals] of Object.entries(SCORE_TIERS)) {
  COUNTERS["best_" + game] = "Best in " + GAMES[game].name;
  goals.forEach((goal, i) => {
    MILESTONES.push(milestone(game + "_score_" + goal, ["Bronze", "Silver", "Gold"][i] + " " + GAMES[game].name,
      "best_" + game, goal, [100, 200, 300][i], "Games"));
  });
}

// growing things in the garden. Same rows in sql/009_garden.sql
COUNTERS.harvest = "Plants picked";
COUNTERS.water = "Waterings";
MILESTONES.push(
  milestone("harvest_5",   "Green thumb",     "harvest", 5,   30,  "Garden"),
  milestone("harvest_25",  "Garden keeper",   "harvest", 25,  100, "Garden"),
  milestone("harvest_100", "Master gardener", "harvest", 100, 300, "Garden"),
  milestone("water_20",    "Splish splash",   "water", 20,  20, "Garden"),
  milestone("water_100",   "Rain maker",      "water", 100, 80, "Garden"),
);
const GARDEN_MILESTONES = [
  ["daisy", "Daisies", "Daisy chain", 10, 20],
  ["tulip", "Tulips", "Tulip time", 10, 30],
  ["sunflower", "Sunflowers", "Sunflower smile", 10, 50],
  ["moonflower", "Moonflowers", "Moon gardener", 5, 80],
  ["carrot", "Carrot patches", "Carrot patch", 10, 20],
  ["berries", "Berry bushes", "Berry picker", 10, 20],
];
for (const [seed, label, name, goal, sparkles] of GARDEN_MILESTONES) {
  COUNTERS["harvest_" + seed] = label + " picked";
  MILESTONES.push(milestone("harvest_" + seed + "_" + goal, name, "harvest_" + seed, goal, sparkles, "Garden"));
}

COUNTERS.potion = "Potions drunk";
MILESTONES.push(
  milestone("potion_5",  "Potion taster", "potion", 5,  30,  "Potions"),
  milestone("potion_25", "Potion master", "potion", 25, 100, "Potions"),
);

// the play park and the supermarket. Same rows in sql/012_outside.sql
Object.assign(COUNTERS, {
  outside: "Things done outside", swing: "Swings", slide: "Slides", sandbox: "Sandcastles",
  bench: "Bench rests", ducks: "Duck visits", icecream: "Ice creams", trolley: "Trolley rides", gumball: "Gumballs",
});
MILESTONES.push(
  milestone("outside_25",  "Explorer",          "outside", 25, 50,  "Outside"),
  milestone("outside_100", "Town adventurer",   "outside", 100, 150, "Outside"),
  milestone("swing_20",    "Swing high",        "swing", 20, 30, "Outside"),
  milestone("slide_20",    "Slide star",        "slide", 20, 30, "Outside"),
  milestone("sandbox_20",  "Sandcastle builder", "sandbox", 20, 30, "Outside"),
  milestone("ducks_20",    "Duck friend",       "ducks", 20, 30, "Outside"),
  milestone("icecream_10", "Brain freeze",      "icecream", 10, 30, "Outside"),
  milestone("trolley_10",  "Trolley racer",     "trolley", 10, 25, "Outside"),
  milestone("gumball_10",  "Gumball fan",       "gumball", 10, 20, "Outside"),
);

// the café, salon, library, pond, boutique and vet in js/town.js. Same rows in sql/020_town.sql
Object.assign(COUNTERS, {
  cake: "Cakes", cocoa: "Cocoas", biscuit: "Jar cookies", cafetable: "Café sits", wash: "Salon washes", dryer: "Fluff ups",
  brush: "Brushings", read: "Stories read", nook: "Beanbag rests", paddle: "Paddles", pebbles: "Pebbles found",
  pondpicnic: "Pond picnics", twirl: "Twirls", checkup: "Checkups", tonic: "Tonics", vetscale: "Vet weigh ins", lollipop: "Lollipops",
});
MILESTONES.push(
  milestone("cake_10",     "Sweet tooth",       "cake", 10, 30, "Town"),
  milestone("wash_10",     "Salon regular",     "wash", 10, 30, "Town"),
  milestone("read_20",     "Bookworm",          "read", 20, 40, "Town"),
  milestone("paddle_20",   "Splash about",      "paddle", 20, 30, "Town"),
  milestone("pebbles_25",  "Treasure hunter",   "pebbles", 25, 40, "Town"),
  milestone("twirl_20",    "Runway star",       "twirl", 20, 30, "Town"),
  milestone("checkup_5",   "Brave patient",     "checkup", 5, 30, "Town"),
);

// the park lake, the meadow, the bakery and the gift corner. Same rows in sql/018_bigger_town.sql
Object.assign(COUNTERS, {
  boat: "Boat rides", fountain: "Wishes", stones: "Stepping stone hops", picnic: "Picnics",
  kite: "Kites flown", seesaw: "Seesaw rides", roundabout: "Roundabout spins", hopscotch: "Hopscotch games",
  sample: "Free samples", scale: "Times on the scale", photo: "Photo booth visits", duckride: "Duck rides",
});
MILESTONES.push(
  milestone("boat_10",       "Captain",        "boat", 10, 25, "Outside"),
  milestone("fountain_20",   "Wish maker",     "fountain", 20, 20, "Outside"),
  milestone("stones_15",     "Frog hopper",    "stones", 15, 25, "Outside"),
  milestone("picnic_10",     "Picnic pro",     "picnic", 10, 30, "Outside"),
  milestone("kite_10",       "High flyer",     "kite", 10, 25, "Outside"),
  milestone("seesaw_15",     "Up and down",    "seesaw", 15, 25, "Outside"),
  milestone("roundabout_15", "Dizzy",          "roundabout", 15, 25, "Outside"),
  milestone("hopscotch_15",  "Hop champ",      "hopscotch", 15, 25, "Outside"),
  milestone("sample_10",     "Taste tester",   "sample", 10, 20, "Outside"),
  milestone("scale_10",      "Fluff weigher",  "scale", 10, 15, "Outside"),
  milestone("photo_5",       "Say cheese",     "photo", 5, 20, "Outside"),
  milestone("duckride_10",   "Duck rider",     "duckride", 10, 25, "Outside"),
);

// milestones you reach with these counters, that you don't have yet
function newMilestones(counters, done) {
  return MILESTONES.filter(m => (counters[m.counter] || 0) >= m.goal && !done.includes(m.id));
}

// ---------- game levels ----------
// Higher levels are faster and harder but every point counts more.
// You unlock a level with your best score in that game. Same numbers in SQL
const GAME_LEVELS = {
  count: 5,
  unlock: {
    snack:  [0, 150, 300, 450, 600],
    bubble: [0, 100, 200, 300, 420],
    fish:   [0, 80, 160, 250, 350],
    pairs:  [0, 150, 300, 450, 600],
    dash:   [0, 120, 240, 360, 480],
    cafe:     [0, 150, 300, 450, 600],
    salon:    [0, 150, 300, 450, 600],
    library:  [0, 150, 300, 450, 600],
    boutique: [0, 120, 240, 360, 480],
    vet:      [0, 150, 300, 450, 600],
    snowman:  [0, 150, 300, 450, 600],
    jar:      [0, 150, 300, 450, 600],
  },
  speed:  [1, 1.2, 1.4, 1.6, 1.85],
  points: [1, 1.25, 1.5, 1.75, 2],
};

function unlockedLevel(game, best) {
  const need = GAME_LEVELS.unlock[game];
  if (!need) return 1;
  let level = 1;
  need.forEach((score, i) => { if (best >= score) level = i + 1; });
  return level;
}

function levelPoints(points, level) {
  return Math.round(points * GAME_LEVELS.points[level - 1]);
}
