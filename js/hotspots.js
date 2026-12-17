// shows what you can click. With a mouse the thing under it gets soft corners and a hand cursor,
// on phones (no hover) every tappable thing twinkles now and then

let hoverX = null;
let hoverY = null;

const HINT_COLOR = "#f4e2b8";
const noHover = window.matchMedia ? window.matchMedia("(hover: none)").matches : false;

function placeSpots() {
  const boxes = {
    park: PARK, park_lake: LAKE, park_meadow: MEADOW, market: MARKET, market_bakery: BAKERY, market_gifts: GIFTS,
    cafe: CAFE, salon: SALON, library: LIBRARY, pond: POND, boutique: BOUTIQUE, vet: VET,
  }[room] || premiumBoxes(room);
  return boxes ? Object.values(boxes) : screenSpots();
}

// everything in the current room you can tap, as boxes in canvas pixels
function hotspots() {
  if (PLACES[room]) return placeSpots().concat(folkSpots());
  const spots = surpriseSpots();
  const lamp = CEILING_LAMPS[room];
  if (lamp) spots.push(lamp);
  for (const prop of PROPS[room] || []) spots.push(prop.box);
  const c = couchHere();
  if (c && !roomState.onCouch) spots.push(c);

  if (room === "garden") {
    const t = performance.now() / 1000;
    state.pet.waiting.forEach((id, i) => {
      const b = visitorSpot(id, i, t);
      spots.push({ x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4 });
    });
    spots.push(MAILBOX, CAN_SPOT);
    for (const p of PLOTS) spots.push({ x: p.x, y: p.y - 6, w: p.w, h: 72 - (p.y - 6) });
    spots.push({ x: roomState.ballX - 3, y: 56, w: 10, h: 8 });
  }
  if (room === "kitchen") {
    spots.push(FRIDGE);
    for (const f of KITCHEN_FOODS) {
      if (state.pet.pantry[f.food] > 0) spots.push({ x: f.x - 1, y: f.y - 1, w: 7, h: 7 });
    }
  }
  if (room === "hallway") spots.push(VISITOR_BOOK);
  if (room === "living") spots.push(SCRAPBOOK_SHELF);
  if (room === "bedroom") {
    spots.push(POTION_SHELF, LAMP);
    if (!roomState.inBed) spots.push(BED);
  }
  if (room === "bathroom") {
    spots.push({ x: SOAP_SHELF.x - 1, y: SOAP_SHELF.y - 3, w: Object.keys(SOAPS).length * SOAP_SHELF.step + 1, h: 9 });
    if (!roomState.inTub) spots.push(TUB);
  }
  return spots;
}

// the smallest box under the point, so a book on a shelf wins over the shelf
function hotspotAt(x, y) {
  let best = null;
  for (const b of hotspots()) {
    if (inBox(x, y, b) && (!best || b.w * b.h < best.w * best.h)) best = b;
  }
  return best;
}

function canClickAt(x, y) {
  if (talk || tourActive()) return false;
  if (hotspotAt(x, y)) return true;
  if (!PLACES[room] && y > 28 && y < 44 && (x < 8 || x > 120)) return true;
  return overPal(x, y);
}

function updateCursor(x, y) {
  hoverX = x;
  hoverY = y;
  const hand = !minigame && state && state.pet && x !== null && canClickAt(x, y);
  canvas.style.cursor = hand ? "pointer" : "";
}

// little L shaped corners just outside the box
function drawCorners(ctx, b, alpha) {
  const x0 = Math.round(b.x) - 1;
  const y0 = Math.round(b.y) - 1;
  const x1 = Math.round(b.x + b.w);
  const y1 = Math.min(71, Math.round(b.y + b.h));
  const arm = Math.max(2, Math.min(4, Math.floor(Math.min(b.w, b.h) / 3)));
  ctx.globalAlpha = alpha;
  for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    px(ctx, dx > 0 ? cx : cx - arm + 1, cy, arm, 1, HINT_COLOR);
    px(ctx, cx, dy > 0 ? cy : cy - arm + 1, 1, arm, HINT_COLOR);
  }
  ctx.globalAlpha = 1;
}

// a tiny four point star that grows and fades
function drawTwinkle(ctx, x, y, k) {
  const a = Math.sin(k * Math.PI);
  ctx.globalAlpha = 0.85 * a;
  px(ctx, x, y, 1, 1, "#fff6dc");
  if (a > 0.5) {
    ctx.globalAlpha = 0.6 * a;
    px(ctx, x - 1, y, 1, 1, HINT_COLOR);
    px(ctx, x + 1, y, 1, 1, HINT_COLOR);
    px(ctx, x, y - 1, 1, 1, HINT_COLOR);
    px(ctx, x, y + 1, 1, 1, HINT_COLOR);
  }
  ctx.globalAlpha = 1;
}

function drawHotspotHints(ctx) {
  if (roomState.dragging || tourActive()) return;
  const t = performance.now() / 1000;
  if (noHover || touching) {
    // each thing twinkles once every few seconds, not all at the same time
    hotspots().forEach((b, i) => {
      const k = (t / 3.2 + i * 0.37) % 1;
      if (k > 0.22) return;
      drawTwinkle(ctx, Math.round(b.x + b.w) - 1, Math.round(b.y), k / 0.22);
    });
    return;
  }
  if (hoverX === null) return;
  updateCursor(hoverX, hoverY);
  const b = hotspotAt(hoverX, hoverY);
  if (b) drawCorners(ctx, b, 0.65 + Math.sin(t * 4) * 0.2);
}

canvas.addEventListener("pointermove", e => {
  if (e.pointerType === "mouse") updateCursor(canvasX(e), canvasY(e));
});
canvas.addEventListener("pointerleave", () => updateCursor(null, null));
