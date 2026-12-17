// Fur dye from the Fluff & Puff salon. It only lasts a while, then washes out by itself.
// Saved on the server in pets.decor._dye = { color, style, until } (until is ms since 1970)
// Same colours, styles and prices in sql/023_fur_dye.sql, change both!

const DYE_HOURS = 24;
// the last few hours the colour slowly fades back to the Pal's own fur
const DYE_FADE_HOURS = 6;

const DYE_COLORS = {
  rose:     { name: "Rose pink",   hex: "#d88a9a" },
  lilac:    { name: "Lilac",       hex: "#a890c8" },
  mint:     { name: "Mint",        hex: "#8cc8a8" },
  sky:      { name: "Sky blue",    hex: "#80aad8" },
  sunny:    { name: "Sunny",       hex: "#e8c860" },
  coral:    { name: "Coral",       hex: "#e0846a" },
  teal:     { name: "Deep teal",   hex: "#3e8a8a" },
  midnight: { name: "Midnight",    hex: "#4a4a7a" },
};

const DYE_STYLES = {
  all:     { name: "All over", price: 30, about: "the whole coat" },
  streaks: { name: "Streaks",  price: 20, about: "stripes on the fur" },
  tips:    { name: "Tips",     price: 15, about: "ears, tail and tips" },
};

// the dye the Pal has on right now, or null
function activeDye(pet = state && state.pet) {
  const d = pet && pet.decor && pet.decor._dye;
  if (!d || !DYE_COLORS[d.color] || !DYE_STYLES[d.style]) return null;
  if (Date.now() >= d.until) return null;
  return d;
}

function hexMix(a, b, t) {
  const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = n(a), y = n(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

// 1 = fresh colour, goes down to 0 when it's nearly washed out
function dyeStrength(dye) {
  const left = (dye.until - Date.now()) / 3600000;
  return Math.max(0, Math.min(1, left / DYE_FADE_HOURS));
}

// the skin's colours with the dye on top
function dyedColors(colors, dye) {
  if (!dye) return colors;
  const t = dyeStrength(dye) * 0.85;
  const hex = DYE_COLORS[dye.color].hex;
  const out = { ...colors };
  if (dye.style === "all") {
    out.b = hexMix(colors.b, hex, t);
    out.a = hexMix(colors.a, hexMix(hex, "#1e1a18", 0.3), t);
    out.l = hexMix(colors.l, hexMix(hex, "#f4ead8", 0.6), t);
  } else if (dye.style === "tips") {
    out.a = hexMix(colors.a, hex, t);
  }
  return out;
}

// three thick streaks over the top of the head, only where the body fur is
const DYE_STREAKS = [
  "......ss..ss..ss....",
  ".....ss..ss..ss.....",
  "....ss..ss..ss......",
  "....ss..ss..ss......",
  "...ss..ss..ss.......",
];

function drawDyeStreaks(ctx, x, y, dye, colors) {
  const color = hexMix(colors.b, DYE_COLORS[dye.color].hex, dyeStrength(dye) * 0.9);
  drawGrid(ctx, DYE_STREAKS, x, y, { s: color }, BODY, 0, 0, "b");
}

function dyeTimeLeft(dye) {
  const mins = Math.max(1, Math.round((dye.until - Date.now()) / 60000));
  if (mins < 60) return mins + " min";
  const h = Math.floor(mins / 60);
  return h + (h === 1 ? " hour" : " hours");
}

// ---------- the dye window in the salon ----------

let dyePick = { color: "rose", style: "all" };

function fillDyeBox() {
  const now = activeDye();
  if (now) dyePick = { color: now.color, style: now.style };
  $("dye-now").textContent = now
    ? state.pet.name + " has " + DYE_COLORS[now.color].name.toLowerCase() + " " + DYE_STYLES[now.style].name.toLowerCase()
      + " for about " + dyeTimeLeft(now) + " more, then it washes out."
    : "Pick a colour and a style. The colour lasts a day, then it slowly washes out.";
  $("dye-wash").classList.toggle("hidden", !now);

  const preview = $("dye-preview").getContext("2d");
  preview.clearRect(0, 0, 28, 28);
  const trial = { ...dyePick, until: Date.now() + DYE_HOURS * 3600000 };
  drawPal(preview, state.pet.skin, 4, 10, "happy", false, state.pet.outfit, trial);

  const colors = $("dye-colors");
  colors.innerHTML = "";
  for (const id of Object.keys(DYE_COLORS)) {
    const b = document.createElement("button");
    b.className = "dye-swatch" + (dyePick.color === id ? " picked" : "");
    b.style.background = DYE_COLORS[id].hex;
    b.title = DYE_COLORS[id].name;
    b.setAttribute("aria-label", DYE_COLORS[id].name);
    b.onclick = () => { dyePick.color = id; fillDyeBox(); };
    colors.append(b);
  }

  const styles = $("dye-styles");
  styles.innerHTML = "";
  for (const id of Object.keys(DYE_STYLES)) {
    const s = DYE_STYLES[id];
    const b = document.createElement("button");
    b.className = dyePick.style === id ? "" : "light";
    b.textContent = s.name + " " + s.price;
    b.onclick = () => { dyePick.style = id; fillDyeBox(); };
    styles.append(b);
  }

  const style = DYE_STYLES[dyePick.style];
  $("dye-buy").textContent = "Dye it! " + style.price + " Sparkles";
  $("dye-buy").disabled = state.pet.sparkles < style.price;
  $("dye-about").textContent = DYE_COLORS[dyePick.color].name + " on " + style.about + ".";
}

async function buyDye() {
  const result = await act(() => backend.buyDye(dyePick.color, dyePick.style));
  if (!result) return;
  state = result;
  refreshPanel();
  music.sfx("pop");
  toast("Swish swish! " + state.pet.name + " looks amazing in " + DYE_COLORS[dyePick.color].name.toLowerCase() + ".");
  closeBoxes();
}

async function washOutDye() {
  const result = await act(() => backend.washOutDye());
  if (!result) return;
  state = result;
  refreshPanel();
  toast("Scrub scrub. " + state.pet.name + "'s own fur is back.");
  fillDyeBox();
}

document.getElementById("dye-buy").onclick = buyDye;
document.getElementById("dye-wash").onclick = washOutDye;
