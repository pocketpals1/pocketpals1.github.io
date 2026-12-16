// All the minigames, their how-to-play text and the achievements.
// Achievement scores and items must match sql/001_schema.sql

const GAMES = {
  snack: {
    name: "Snack Catch",
    tutorial: "Treats fall from the sky. Move your Pal with the arrow keys (or A and D), or hold your finger (or the mouse) on the side you want to go. " +
      "Apples are 10 points, cookies 15 and candy stars 30. Watch out for burnt toast, it takes 15 points and makes your Pal dizzy!",
    make: (skin, outfit, onEnd, level) => new SnackCatch(skin, outfit, onEnd, level),
  },
  bubble: {
    name: "Bubble Pop",
    tutorial: "Soap bubbles float up from the bathtub. The box at the top shows which colour to pop. " +
      "Tap bubbles of that colour for 10 points. A wrong colour costs 5 points. The colour changes every 8 seconds!",
    make: (skin, outfit, onEnd, level) => new BubblePop(skin, outfit, onEnd, level),
  },
  fish: {
    name: "Fishing Pond",
    tutorial: "Tap the water near a dark fish shadow to cast your float. Wait for the fish to nibble, and when the float dips and a yellow ! shows up, tap to hook it. " +
      "Then hold your finger on the screen (or the mouse button, or space) to reel it in. Watch the top bar: if it gets red, let go or the line snaps! " +
      "Little fish 10, big fish 25, golden fish 50 (they shine), and sometimes a treasure chest for 80. Catch fish in a row for a streak bonus.",
    make: (skin, outfit, onEnd, level) => new FishingPond(skin, outfit, onEnd, level),
  },
};

const ACHIEVEMENTS = [
  { id: "snack_200",  game: "snack",  score: 200, name: "Snack star",     item: "chefhat" },
  { id: "snack_400",  game: "snack",  score: 400, name: "Snack master",   item: "medal" },
  { id: "bubble_150", game: "bubble", score: 150, name: "Bubble buddy",   item: "bubbleglasses" },
  { id: "bubble_300", game: "bubble", score: 300, name: "Bubble boss",    item: "rainbowscarf" },
  { id: "fish_100",   game: "fish",   score: 100, name: "First catch",    item: "fisherhat" },
  { id: "fish_250",   game: "fish",   score: 250, name: "Pond legend",    item: "sailortop" },
];

// prizes from achievements: they fit every animal and can't be bought
Object.assign(ITEMS, {
  chefhat: {
    name: "Chef hat", slot: "hat", price: 0,
    x: 5, y: -6,
    colors: { w: "#ece4d8", W: "#c8beae" },
    rows: [
      ".wwwwwwww.",
      "wwwwwwwwww",
      "wwwwwwwwww",
      ".wwwwwwww.",
      ".WWWWWWWW.",
    ],
  },
  medal: {
    name: "Gold medal", slot: "neck", price: 0,
    x: 6, y: 9,
    colors: { r: "#4a6070", y: "#d8b060", Y: "#b08a3a" },
    rows: [
      "r......r",
      ".r....r.",
      "..r..r..",
      "...yy...",
      "..yYYy..",
      "...yy...",
    ],
  },
  bubbleglasses: {
    name: "Bubble glasses", slot: "eyes", price: 0,
    x: 4, y: 4,
    colors: { g: "#8aa0b0", w: "#f4ead8" },
    rows: [
      "gggg....gggg",
      "gw.gggggw..g",
      "g..g....g..g",
      "gggg....gggg",
    ],
  },
  rainbowscarf: {
    name: "Rainbow scarf", slot: "neck", price: 0,
    x: 2, y: 10,
    colors: { a: "#a8443a", b: "#c0703a", c: "#d8b060", d: "#6e7a5a", e: "#4a6070" },
    rows: [
      "abcdeabcdeabcdea",
      "bcdeabcdeabcdeab",
      "..........cd....",
      "..........de....",
    ],
  },
  fisherhat: {
    name: "Fisher hat", slot: "hat", price: 0,
    x: 3, y: -3,
    colors: { b: "#6e7a5a", B: "#5a6648" },
    rows: [
      "....bbbbbb....",
      "...bbbbbbbb...",
      "..bbbbbbbbbb..",
      "bBBBBBBBBBBBBb",
    ],
  },
  sailortop: {
    name: "Sailor top", slot: "top", price: 0, onBody: "bl",
    x: 0, y: 9,
    colors: { w: "#d8cfc4", n: "#3e4a5e", r: "#a8443a" },
    rows: [
      "wwwwwwwwwwwwwwwwwwww",
      "nnnnnnnnnrrnnnnnnnnn",
      "nnnnnnnnnnnnnnnnnnnn",
      "wwwwwwwwwwwwwwwwwwww",
      "nnnnnnnnnnnnnnnnnnnn",
    ],
  },
});

function achievementFor(itemId) {
  return ACHIEVEMENTS.find(a => a.item === itemId);
}

// achievements you reach with these best scores, that you don't have yet
function newAchievements(bestScores, ownedItems) {
  return ACHIEVEMENTS.filter(a => (bestScores[a.game] || 0) >= a.score && !ownedItems.includes(a.item));
}
