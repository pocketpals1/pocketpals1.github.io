// All the minigames, their how-to-play text and the achievements.
// Achievement scores and items must match sql/001_schema.sql

const GAMES = {
  snack: {
    name: "Snack Catch",
    tutorial: "Treats fall from the sky. Move your Pal with the arrow keys (or A and D), or hold your finger (or the mouse) on the side you want to go. " +
      "Apples are 10 points, cookies 15 and candy stars 30. Watch out for burnt toast, it takes 15 points and makes your Pal dizzy!",
    make: (skin, outfit, onEnd, level) => new SnackCatch(skin, outfit, onEnd, level),
    guide: [
      { title: "Snack Catch", text: "Treats fall from the sky. Catch them with your Pal before they hit the ground!", box: { x: 2, y: 2, w: 124, h: 40 } },
      { title: "Moving", text: "Hold your finger (or the mouse) on the left or right side of the game to walk there. On a keyboard use the arrow keys.", box: { x: 50, y: 44, w: 26, h: 18 } },
      { title: "Watch out!", text: "Apples 10, cookies 15, candy stars 30. Burnt toast takes 15 points and makes your Pal dizzy for a moment." },
    ],
  },
  bubble: {
    name: "Bubble Pop",
    tutorial: "Soap bubbles float up from the bathtub. The box at the top shows which colour to pop. " +
      "Tap bubbles of that colour for 10 points. A wrong colour costs 5 points. The colour changes every 8 seconds!",
    make: (skin, outfit, onEnd, level) => new BubblePop(skin, outfit, onEnd, level),
    guide: [
      { title: "Bubble Pop", text: "This box shows the colour to pop right now. It changes every few seconds, so keep an eye on it!", box: { x: 54, y: 1, w: 20, h: 7 } },
      { title: "Popping", text: "Tap the bubbles of that colour as they float up. Each one is 10 points.", box: { x: 24, y: 20, w: 100, h: 50 } },
      { title: "Careful", text: "A bubble of the wrong colour takes 5 points away. Bubbles get faster near the end." },
    ],
  },
  fish: {
    name: "Fishing Pond",
    tutorial: "Tap the water near a dark fish shadow to cast your float. Wait for the fish to nibble, and when the float dips and a yellow ! shows up, tap to hook it. " +
      "Then hold your finger on the screen (or the mouse button, or space) to reel it in. Watch the top bar: if it gets red, let go or the line snaps! " +
      "Little fish 10, big fish 25, golden fish 50 (they shine), and sometimes a treasure chest for 80. Catch fish in a row for a streak bonus.",
    make: (skin, outfit, onEnd, level) => new FishingPond(skin, outfit, onEnd, level),
    guide: [
      { title: "Fishing Pond", text: "Dark shadows in the water are fish. Tap the water close to a shadow to throw your float there.", box: { x: 40, y: 32, w: 86, h: 38 } },
      { title: "Wait for it", text: "The fish nibbles a few times. Wait until the float dips and a yellow ! shows up, then tap quickly to hook it. Too early scares it away." },
      { title: "Reel it in", text: "Hold your finger on the screen to reel. Watch the bar at the top: if it gets red, let go for a moment or the line snaps!", box: { x: 2, y: 2, w: 124, h: 8 } },
    ],
  },
  pairs: {
    name: "Lantern Pairs",
    tutorial: "Paper lanterns hide pictures. Tap two lanterns to light them up. If the pictures match they stay lit, if not they go dark again, so remember where things are! " +
      "Every pair is 20 points, pairs in a row give 5 more each time, and lighting the whole board gives 50 and a new board.",
    make: (skin, outfit, onEnd, level) => new LanternPairs(skin, outfit, onEnd, level),
    guide: [
      { title: "Lantern Pairs", text: "Every lantern hides a picture. On level 1 you get a quick peek at all of them at the start, so look closely!", box: { x: 23, y: 8, w: 104, h: 62 } },
      { title: "Find pairs", text: "Tap two lanterns. Same picture? They stay lit and you get points. Different? They go dark again, try to remember them." },
      { title: "Bonus", text: "Pairs in a row give extra points. Light the whole board for 50 more and a new board comes. Higher levels have more lanterns." },
    ],
  },
  dash: {
    name: "Garden Dash",
    tutorial: "Your Pal runs along the garden path by itself. Tap (or press space) to jump over logs and stones, and tap again in the air for a double jump. " +
      "Berries are 15 points, candy 40, and you get points for running too. Bumping into something makes your Pal trip and lose points.",
    make: (skin, outfit, onEnd, level) => new GardenDash(skin, outfit, onEnd, level),
    guide: [
      { title: "Garden Dash", text: "Your Pal runs along the path all by itself. You only have to jump!", box: { x: 8, y: 40, w: 24, h: 20 } },
      { title: "Jumping", text: "Tap anywhere on the game (or press space) to jump. Tap again in the air for a double jump over big things." },
      { title: "Collect", text: "Jump over logs and stones. Grab berries (15) and candy (40), some float high up. The path gets faster and faster!", box: { x: 0, y: 30, w: 128, h: 30 } },
    ],
  },
};

const ACHIEVEMENTS = [
  { id: "snack_200",  game: "snack",  score: 200, name: "Snack star",     item: "chefhat" },
  { id: "snack_400",  game: "snack",  score: 400, name: "Snack master",   item: "medal" },
  { id: "bubble_150", game: "bubble", score: 150, name: "Bubble buddy",   item: "bubbleglasses" },
  { id: "bubble_300", game: "bubble", score: 300, name: "Bubble boss",    item: "rainbowscarf" },
  { id: "fish_100",   game: "fish",   score: 100, name: "First catch",    item: "fisherhat" },
  { id: "fish_250",   game: "fish",   score: 250, name: "Pond legend",    item: "sailortop" },
  { id: "pairs_200",  game: "pairs",  score: 200, name: "Sharp memory",   item: "lanternpin" },
  { id: "pairs_450",  game: "pairs",  score: 450, name: "Lantern lighter", item: "lanternhat" },
  { id: "dash_150",   game: "dash",   score: 150, name: "Quick paws",     item: "sweatband" },
  { id: "dash_350",   game: "dash",   score: 350, name: "Path runner",    item: "racertop" },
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
  lanternpin: {
    name: "Lantern pin", slot: "neck", price: 0,
    x: 7, y: 10,
    colors: { k: "#3e2818", r: "#c0703a", y: "#e8c860" },
    rows: [
      "..k..",
      ".rrr.",
      "ryyyr",
      ".rrr.",
    ],
  },
  lanternhat: {
    name: "Lantern hat", slot: "hat", price: 0,
    x: 5, y: -6,
    colors: { k: "#3e2818", r: "#8a3a30", y: "#e8c860" },
    rows: [
      "....kk....",
      "..rrrrrr..",
      ".rryyyyrr.",
      ".rrrrrrrr.",
      "kkkkkkkkkk",
    ],
  },
  sweatband: {
    name: "Sweatband", slot: "hat", price: 0,
    x: 3, y: 1,
    colors: { w: "#ece4d8", r: "#a8443a" },
    rows: [
      "wwwwwrrwwwwwww",
      "wwwwwrrwwwwwww",
    ],
  },
  racertop: {
    name: "Racer top", slot: "top", price: 0, onBody: "bl",
    x: 0, y: 9,
    colors: { b: "#4a6070", w: "#d8cfc4" },
    rows: [
      "bbbbbbbbbbbbbbbbbbbb",
      "bbbbbbbwwwwwwbbbbbbb",
      "bbbbbbbbwwwwbbbbbbbb",
      "bbbbbbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbbbbbb",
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
