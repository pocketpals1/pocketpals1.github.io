// Potions: visitors sometimes leave one when you say a nice goodbye. They go on the
// potion shelf in the bedroom, tap it to drink one.
// Same list and numbers in sql/010_potions.sql, change both!

const POTIONS = {
  glow:   { name: "Glow potion",   weight: 25, color: "#e8c860", text: "Gives 40 XP" },
  moon:   { name: "Moon potion",   weight: 15, color: "#8a9ac0", text: "Fills energy by 60" },
  giggle: { name: "Giggle potion", weight: 15, color: "#c98a7e", text: "Fills fun by 60" },
  bubble: { name: "Bubble potion", weight: 15, color: "#8ab0b8", text: "Fills clean by 60" },
  lucky:  { name: "Lucky potion",  weight: 15, color: "#7aa060", text: "Double Sparkles from games for 30 minutes" },
  sprout: { name: "Sprout potion", weight: 15, color: "#a8c070", text: "Every plant in the garden grows 2 hours" },
};

const POTION_RULES = {
  perDay: 3,
  maxEach: 9,
  chance: { kind: 0.3, snack: 0.6, busy: 0 },
  friendBonus: 0.2,
  xp: 40,
  fill: 60,
  luckyMinutes: 30,
  luckyMaxMinutes: 120,
  sproutHours: 2,
};

const POTION_SHELF = { x: 65, y: 20, w: 24, h: 12 };

// a random potion, the common ones come more often
function pickPotion(roll = Math.random()) {
  const ids = Object.keys(POTIONS);
  const total = ids.reduce((sum, id) => sum + POTIONS[id].weight, 0);
  let at = roll * total;
  for (const id of ids) {
    at -= POTIONS[id].weight;
    if (at < 0) return id;
  }
  return ids[0];
}

function drawBottle(ctx, color, x, y, full = true) {
  px(ctx, x + 1, y, 1, 1, "#8a6e4e");
  px(ctx, x + 1, y + 1, 1, 1, "#c8d0d0");
  px(ctx, x, y + 2, 3, 3, full ? color : "#4a3e48");
  if (full) px(ctx, x, y + 2, 1, 1, "#f4ead8");
}

function drawPotionShelf(ctx, potions) {
  const s = POTION_SHELF;
  px(ctx, s.x, s.y + 9, s.w, 2, "#5e4430");
  px(ctx, s.x + 2, s.y + 11, 1, 1, "#3e2a1a");
  px(ctx, s.x + s.w - 3, s.y + 11, 1, 1, "#3e2a1a");
  Object.keys(POTIONS).forEach((id, i) => {
    drawBottle(ctx, POTIONS[id].color, s.x + 1 + i * 4, s.y + 4, (potions[id] || 0) > 0);
  });
}

function luckyLeft(state) {
  return Math.max(0, (state.pet.luckyUntil || 0) - Date.now());
}
