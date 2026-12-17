// The other rooms. The living room is drawRoom() in art.js

// walk left and right through the house in this order
const ROOM_ORDER = ["garden", "hallway", "living", "kitchen", "bathroom", "bedroom"];

const ROOMS = {
  garden:   { name: "Garden",      hint: "Tap a visitor to say hi. Tap the ball to play fetch. Tap the soil at the bottom to grow flowers and veggies. New mail comes to the mailbox every day." },
  hallway:  { name: "Hallway",     hint: "Tap the visitor book on the table to see who came to the garden. Tap the light to switch it." },
  living:   { name: "Living room", hint: "Tap your Pal to tickle it. Tap the scrapbook on the shelf to read your Pal's dreams." },
  kitchen:  { name: "Kitchen",     hint: "Drag food from the counter onto your Pal. Tap the fridge to buy more food." },
  bathroom: { name: "Bathroom",    hint: "Tap the bathtub to put your Pal in. Pick a soap on the shelf, then hold and rub your Pal. When it's all soapy the shower rinses it." },
  bedroom:  { name: "Bedroom",     hint: "Tap the bed to tuck your Pal in, then tap the lamp to turn off the light. Potions from visitors are on the shelf." },
};

// where each room puts your Pal when you walk in
const ROOM_START = {
  garden:   { x: 60, y: 46 },
  hallway:  { x: 60, y: 44 },
  living:   { x: 54, y: 44 },
  kitchen:  { x: 84, y: 44 },
  bathroom: { x: 97, y: 46 },
  bedroom:  { x: 34, y: 44 },
};

// every food has its place on the counter, treats from the supermarket bakery go on the wall shelf
// spaced so the shelf counts stay above the counter foods and nothing sits under the arrows
const KITCHEN_FOODS = [
  ...Object.keys(RULES.foods).filter(f => !RULES.foods[f].marketOnly).map((food, i) => ({ food, x: 27 + i * 8, y: 33, countY: 43 })),
  ...Object.keys(RULES.foods).filter(f => RULES.foods[f].marketOnly).map((food, i) => ({ food, x: 57 + i * 8, y: 17, countY: 24, treat: true })),
];
const TREAT_SHELF = { x: 55, y: 22, w: 41 };

const FRIDGE = { x: 4, y: 12, w: 18, h: 38 };
const SOAP_SHELF = { x: 30, y: 26, step: 4 };
const VISITOR_BOOK = { x: 104, y: 34, w: 18, h: 16 };

const BED = { x: 74, y: 40, w: 46, h: 18 };
const TUB = { x: 34, y: 38, w: 60, h: 21 };
const PAL_IN_TUB = { x: 54, y: 30 };
const LAMP = { x: 10, y: 28, w: 16, h: 28 };
const PAL_IN_BED = { x: 86, y: 28 };

// true while the last press came from a finger, not a mouse
let touching = false;

// extra canvas pixels around things you can tap, only for fingers
function hitSlop() {
  return touching ? 2 : 0;
}

// food you drag sits a bit above the finger, so you can still see it
function dragLift() {
  return touching ? 5 : 0;
}

function inBox(x, y, box) {
  const s = hitSlop();
  return x >= box.x - s && x < box.x + box.w + s && y >= box.y - s && y < box.y + box.h + s;
}

function drawTiles(ctx, color, line, size, bottom) {
  px(ctx, 0, 0, 128, bottom, color);
  for (let y = size; y < bottom; y += size) px(ctx, 0, y, 128, 1, line);
  for (let x = size; x < 128; x += size) px(ctx, x, 0, 1, bottom, line);
}

function drawShade(ctx) {
  ctx.fillStyle = "rgba(30, 18, 10, 0.25)";
  ctx.fillRect(0, 0, 6, 72);
  ctx.fillRect(122, 0, 6, 72);
  ctx.fillRect(6, 0, 116, 4);
}

function drawKitchen(ctx, decor, draggedFood, pantry) {
  if (!paintWall(ctx, decor.wall)) drawTiles(ctx, "#6e6450", "#5e5444", 6, 50);
  if (!paintFloor(ctx, decor.floor)) paintFloor(ctx, "checker");

  // fridge
  px(ctx, 4, 12, 18, 38, "#3e3428");
  px(ctx, 5, 13, 16, 36, "#b8b0a0");
  px(ctx, 5, 26, 16, 1, "#3e3428");
  px(ctx, 18, 17, 1, 6, "#3e3428");
  px(ctx, 18, 30, 1, 8, "#3e3428");

  // counter with drawers, long enough that every food gets its own spot
  px(ctx, 24, 38, 94, 12, "#3e2818");
  px(ctx, 25, 38, 92, 3, "#7a5a3e");
  px(ctx, 25, 41, 92, 8, "#5e4430");
  for (let x = 41; x < 117; x += 16) px(ctx, x, 41, 1, 8, "#3e2818");

  // window up high in the corner, so nothing on the counter hides behind it
  px(ctx, 98, 4, 24, 18, "#3e2818");
  drawWindowSky(ctx, 100, 6, 20, 14);
  px(ctx, 109, 6, 2, 14, "#3e2818");

  // pots and spoons hanging on the wall
  px(ctx, 28, 10, 26, 1, "#5a5448");
  px(ctx, 31, 11, 1, 6, "#8a8478");
  px(ctx, 30, 17, 3, 3, "#8a8478");
  px(ctx, 38, 11, 1, 4, "#5e3a24");
  px(ctx, 36, 15, 5, 4, "#a8644a");
  px(ctx, 45, 11, 1, 7, "#8a8478");
  px(ctx, 44, 18, 3, 1, "#8a8478");
  px(ctx, 51, 11, 1, 5, "#5e3a24");
  px(ctx, 49, 16, 5, 4, "#4a4a44");

  // shelf with jars
  const wobble = Math.round(Math.sin(performance.now() / 40) * animLeft("jars"));
  px(ctx, 68, 10, 26, 2, "#5e4430");
  px(ctx, 70 + wobble, 4, 5, 6, "#8a7a5a");
  px(ctx, 78 - wobble, 5, 4, 5, "#9a5a3a");
  px(ctx, 85 + wobble, 3, 6, 7, "#6e7a5a");
  px(ctx, 71 + wobble, 3, 3, 1, "#5e4430");
  px(ctx, 86 + wobble, 2, 4, 1, "#5e4430");

  // the treat shelf shows up once you bought something at the bakery
  if (KITCHEN_FOODS.some(f => f.treat && (pantry[f.food] || 0) > 0)) {
    // deep like the counter so the treat counts sit on wood and not on the wallpaper
    px(ctx, TREAT_SHELF.x, TREAT_SHELF.y, TREAT_SHELF.w, 1, "#7a5a3e");
    px(ctx, TREAT_SHELF.x, TREAT_SHELF.y + 1, TREAT_SHELF.w, 5, "#5e4430");
    px(ctx, TREAT_SHELF.x, TREAT_SHELF.y + 6, TREAT_SHELF.w, 1, "#3e2818");
  }
  for (const f of KITCHEN_FOODS) {
    if (foodLeft(f.food, draggedFood, pantry) > 0) drawIcon(ctx, f.food, f.x, f.y);
  }
  drawShade(ctx);
}

function foodLeft(food, draggedFood, pantry) {
  return (pantry[food] || 0) - (food === draggedFood ? 1 : 0);
}

// how many of each food is left, small and soft on the wood so they don't shout. Drawn after the Pal so it never hides them
function drawKitchenCounts(ctx, draggedFood, pantry) {
  for (const f of KITCHEN_FOODS) {
    const left = foodLeft(f.food, draggedFood, pantry);
    if (left <= 0) continue;
    const width = String(left).length * 4 - 1;
    drawSmallNumber(ctx, left, f.x + 2 - Math.floor(width / 2), f.countY, "#b89a74");
  }
}

// soaps: the ones you own, picked: the one you use
function drawBathroom(ctx, decor, soaps, picked) {
  if (!paintWall(ctx, decor.wall)) drawTiles(ctx, "#5e7270", "#4e605e", 8, 50);
  if (!paintFloor(ctx, decor.floor)) paintFloor(ctx, "stone");

  // mirror
  px(ctx, 8, 10, 18, 20, "#3e3428");
  px(ctx, 9, 11, 16, 18, "#9aa8a4");
  px(ctx, 11, 13, 3, 6, "#c0ccc8");

  // soap shelf
  px(ctx, SOAP_SHELF.x - 1, SOAP_SHELF.y + 3, Object.keys(SOAPS).length * SOAP_SHELF.step + 1, 2, "#5e4430");
  Object.keys(SOAPS).forEach((id, i) => {
    const x = SOAP_SHELF.x + i * SOAP_SHELF.step;
    if (!soaps.includes(id)) return;
    px(ctx, x, SOAP_SHELF.y + 1, 3, 2, SOAPS[id].color);
    if (id === picked) px(ctx, x + 1, SOAP_SHELF.y - 1, 1, 1, "#e8c860");
  });

  // a little plant on the floor and a bath mat
  px(ctx, 96, 42, 6, 8, "#5e4430");
  px(ctx, 95, 36, 3, 6, "#5e7040");
  px(ctx, 99, 34, 3, 8, "#6e8a4a");
  px(ctx, 40, 62, 22, 4, "#7a8a5e");
  px(ctx, 41, 63, 20, 2, "#8a9a6a");

  // shower pipe and head
  px(ctx, 65, 0, 2, 6, "#5a5448");
  px(ctx, 58, 6, 16, 3, "#7a746a");
  px(ctx, 59, 9, 14, 1, "#5a5448");
  drawShade(ctx);
}

// drawn after the Pal, so it sits in the tub
function drawTubFront(ctx) {
  px(ctx, 34, 44, 60, 15, "#3e3428");
  px(ctx, 35, 45, 58, 13, "#d8d0c0");
  px(ctx, 35, 45, 58, 2, "#ece4d8");
  px(ctx, 38, 59, 4, 4, "#3e3428");
  px(ctx, 86, 59, 4, 4, "#3e3428");
}

function drawBedroom(ctx, decor, lightsOff) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, 50, "#3e3440");
    for (let x = 0; x < 128; x += 10) px(ctx, x, 0, 3, 50, "#463a48");
  }
  if (!paintFloor(ctx, decor.floor)) paintFloor(ctx, "wood");

  // window
  px(ctx, 40, 8, 22, 18, "#2e1e14");
  drawWindowSky(ctx, 42, 10, 18, 14);
  px(ctx, 50, 10, 2, 14, "#2e1e14");

  // picture of the Hollow Wood over the bed
  px(ctx, 90, 8, 18, 12, "#2e1e14");
  px(ctx, 91, 9, 16, 10, "#2e2a3a");
  px(ctx, 92, 14, 14, 5, "#3e4a30");
  px(ctx, 95, 11, 1, 1, "#e8c860");
  px(ctx, 101, 12, 1, 1, "#e8c860");

  // bed
  px(ctx, BED.x, BED.y, BED.w, BED.h, "#2e1e14");
  px(ctx, BED.x + 42, BED.y - 12, 4, 30, "#2e1e14");
  px(ctx, BED.x + 1, BED.y + 1, BED.w - 6, 8, "#d8cfc4");
  px(ctx, BED.x + 28, BED.y - 3, 12, 6, "#ece4d8");

  // nightstand and lamp
  px(ctx, 10, 44, 16, 12, "#2e1e14");
  px(ctx, 11, 45, 14, 10, "#5e4430");
  px(ctx, 17, 36, 2, 8, "#2e1e14");
  px(ctx, 13, 28, 10, 8, lightsOff ? "#5a4a30" : "#e8c860");
  px(ctx, 13, 28, 10, 1, "#2e1e14");
  drawShade(ctx);
}

// the blanket, drawn after the Pal when it is in bed
function drawBlanket(ctx) {
  px(ctx, BED.x, BED.y + 2, 38, 10, "#2e1e14");
  px(ctx, BED.x + 1, BED.y + 3, 36, 8, "#7e4a5a");
  px(ctx, BED.x + 1, BED.y + 3, 36, 2, "#9a6070");
  for (let x = BED.x + 4; x < BED.x + 36; x += 8) px(ctx, x, BED.y + 7, 2, 2, "#d8b060");
}

function drawGarden(ctx, ballX) {
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 12, "#6e7a80");
  px(ctx, 14, 8, 16, 3, "#a8aea8");
  px(ctx, 18, 6, 8, 2, "#a8aea8");
  px(ctx, 70, 12, 20, 3, "#a8aea8");

  // hills far away
  px(ctx, 0, 30, 50, 12, "#5e6a4a");
  px(ctx, 10, 27, 30, 3, "#5e6a4a");
  px(ctx, 60, 32, 68, 10, "#56603f");

  // fence
  px(ctx, 0, 36, 128, 2, "#6e5438");
  px(ctx, 0, 42, 128, 2, "#6e5438");
  for (let x = 2; x < 128; x += 9) {
    px(ctx, x, 33, 4, 15, "#8a6e4e");
    px(ctx, x + 1, 32, 2, 1, "#8a6e4e");
  }

  // grass
  px(ctx, 0, 46, 128, 26, "#5a6a38");
  px(ctx, 0, 46, 128, 1, "#4a5a2e");
  for (let x = 3; x < 128; x += 11) px(ctx, x, 52 + (x % 3) * 5, 1, 2, "#6e7e44");

  // tree
  px(ctx, 104, 18, 6, 32, "#4a3220");
  px(ctx, 94, 6, 26, 14, "#4e5a30");
  px(ctx, 98, 2, 18, 6, "#5e6a38");
  px(ctx, 92, 12, 6, 6, "#5e6a38");
  px(ctx, 112, 18, 3, 2, "#a8443a");
  px(ctx, 99, 15, 3, 2, "#a8443a");

  drawIcon(ctx, "ball", Math.round(ballX), 58);
  drawShade(ctx);
}

function drawHallway(ctx, decor) {
  if (!paintWall(ctx, decor.wall)) {
    px(ctx, 0, 0, 128, 50, "#6e5440");
    px(ctx, 0, 32, 128, 18, "#4e3a2a");
    px(ctx, 0, 32, 128, 1, "#3e2818");
    for (let x = 0; x < 128; x += 16) px(ctx, x, 33, 1, 17, "#3e2818");
  }
  if (!paintFloor(ctx, decor.floor)) {
    px(ctx, 0, 50, 128, 22, "#5a3e2a");
    px(ctx, 0, 50, 128, 1, "#2e1e14");
    for (let x = 0; x < 128; x += 12) px(ctx, x, 51, 1, 21, "#4a3220");
  }

  // front door
  px(ctx, 8, 12, 22, 38, "#2e1e14");
  px(ctx, 10, 14, 18, 36, "#5e3a24");
  px(ctx, 12, 16, 14, 8, "#7e8a8e");
  px(ctx, 18, 16, 1, 8, "#2e1e14");
  px(ctx, 25, 32, 2, 2, "#d8b060");
  px(ctx, 6, 50, 26, 4, "#7e3a2c");

  // coat rack, the coats are in props.js
  px(ctx, 44, 10, 2, 40, "#3e2818");
  px(ctx, 40, 10, 10, 2, "#3e2818");
  px(ctx, 41, 46, 8, 3, "#3e2818");
  // boots under it
  px(ctx, 50, 45, 4, 5, "#4a3220");
  px(ctx, 50, 48, 6, 2, "#4a3220");

  // picture of the house
  px(ctx, 84, 12, 20, 16, "#2e1e14");
  px(ctx, 86, 14, 16, 12, "#7e8a8e");
  px(ctx, 90, 20, 8, 6, "#a8644a");
  px(ctx, 89, 18, 10, 2, "#5e3a24");

  // little table with the visitor book
  const b = VISITOR_BOOK;
  px(ctx, b.x, b.y + 6, b.w, 2, "#3e2818");
  px(ctx, b.x + 2, b.y + 8, 2, 8, "#3e2818");
  px(ctx, b.x + b.w - 4, b.y + 8, 2, 8, "#3e2818");
  px(ctx, b.x + 3, b.y + 1, 12, 5, "#241a18");
  px(ctx, b.x + 4, b.y + 1, 5, 4, "#e6dcc8");
  px(ctx, b.x + 9, b.y + 1, 5, 4, "#d8cfc4");
  px(ctx, b.x + 5, b.y + 2, 3, 1, "#8a7a64");
  px(ctx, b.x + 10, b.y + 3, 3, 1, "#8a7a64");
  px(ctx, b.x + 8, b.y, 1, 6, "#8a3a30");
  drawShade(ctx);
}

// little arrows on the sides of the screen
function drawRoomArrows(ctx, index, count = ROOM_ORDER.length) {
  const color = "#e6cfa8";
  if (index > 0) {
    for (let i = 0; i < 4; i++) px(ctx, 2 + i, 36 - i, 1, 1 + i * 2, color);
  }
  if (index < count - 1) {
    for (let i = 0; i < 4; i++) px(ctx, 125 - i, 36 - i, 1, 1 + i * 2, color);
  }
}
