// Moving furniture around: drag any piece to where you want it.
// Where each piece stands is saved in decor._layout[room], one [x, y] per spot or null
// for the spot's own place. Checked by set_layout in sql/020_town.sql

// null, or { room, spots: [[x, y], ...], grab: { i, dx, dy } }
let moving = null;

function spotsFor(pet, roomId) {
  if (moving && moving.room === roomId) return moving.spots.map(([x, y]) => ({ x, y }));
  const moved = ((pet.decor || {})._layout || {})[roomId] || [];
  return (ROOM_SPOTS[roomId] || []).map((s, i) => (moved[i] ? { x: moved[i][0], y: moved[i][1] } : s));
}

// the box a piece of furniture covers on screen
function furnitureBox(id, spot) {
  const f = FURNITURE[id];
  if (f.rug) return { x: spot.x - 20, y: spot.y - 7, w: 40, h: 8 };
  const w = f.rows[0].length;
  const h = f.rows.length;
  return { x: spot.x - Math.floor(w / 2), y: spot.y - h - (f.wall || 0), w, h };
}

function startMoving() {
  if (PLACES[room]) return;
  const decor = decorFor(state.pet, room);
  if (!decor.spots.some(id => FURNITURE[id])) {
    toast("There's no furniture in this room yet. Buy some in the Shop and put it on a spot first.");
    return;
  }
  closeBoxes();
  moving = { room, spots: spotsFor(state.pet, room).map(s => [s.x, s.y]), grab: null };
  $("move-bar").classList.remove("hidden");
  toast("Drag the furniture where you want it, then tap Done.");
}

function movePointerDown(x, y) {
  const decor = decorFor(state.pet, room);
  const slop = hitSlop();
  // the piece drawn last is on top, so look from the end
  for (let i = moving.spots.length - 1; i >= 0; i--) {
    const id = decor.spots[i];
    if (!FURNITURE[id]) continue;
    const [sx, sy] = moving.spots[i];
    const b = furnitureBox(id, { x: sx, y: sy });
    if (inBox(x, y, { x: b.x - slop, y: b.y - slop, w: b.w + slop * 2, h: b.h + slop * 2 })) {
      moving.grab = { i, dx: x - sx, dy: y - sy };
      music.sfx("pop");
      return;
    }
  }
}

function movePointerMove(x, y) {
  const g = moving.grab;
  if (!g) return;
  const minY = room === "garden" ? 44 : 20;
  moving.spots[g.i] = [clamp(Math.round(x - g.dx), 4, 124), clamp(Math.round(y - g.dy), minY, 71)];
}

function movePointerUp() {
  moving.grab = null;
}

async function finishMoving() {
  if (!moving) return;
  const m = moving;
  const positions = m.spots.map(([x, y], i) => {
    const s = ROOM_SPOTS[m.room][i];
    return s.x === x && s.y === y ? null : [x, y];
  });
  moving = null;
  $("move-bar").classList.add("hidden");
  const result = await act(() => backend.setLayout(m.room, positions));
  if (result) {
    state = result;
    refreshPanel();
  }
}

function resetMoving() {
  if (!moving) return;
  moving.spots = ROOM_SPOTS[moving.room].map(s => [s.x, s.y]);
}

// dotted outlines so you can see what can be moved
function drawMoveHandles(ctx) {
  if (!moving || moving.room !== room) return;
  const decor = decorFor(state.pet, room);
  const blink = Math.floor(performance.now() / 300) % 2;
  moving.spots.forEach(([x, y], i) => {
    const id = decor.spots[i];
    if (!FURNITURE[id]) return;
    const b = furnitureBox(id, { x, y });
    const color = moving.grab && moving.grab.i === i ? "#e8c860" : blink ? "#ece4d8" : "#8e8478";
    for (let d = 0; d < b.w + 2; d += 2) {
      px(ctx, b.x - 1 + d, b.y - 1, 1, 1, color);
      px(ctx, b.x - 1 + d, b.y + b.h, 1, 1, color);
    }
    for (let d = 0; d < b.h + 2; d += 2) {
      px(ctx, b.x - 1, b.y - 1 + d, 1, 1, color);
      px(ctx, b.x + b.w, b.y - 1 + d, 1, 1, color);
    }
  });
}

document.getElementById("move-start").onclick = startMoving;
document.getElementById("move-done").onclick = finishMoving;
document.getElementById("move-reset").onclick = resetMoving;
