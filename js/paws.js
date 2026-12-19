// Golden paw prints: a rare money you only get from Today board steps, secret Town book entries
// and Pal expeditions. Sparkles can't buy them and they only spend on the secret island (js/island.js).
// Kept in state.pet.decor._paws (and _pawsEver), the server gives them with private.give_paws
// in sql/047_golden_paws.sql, the local save with backend.givePaws(n) in js/backend-local.js

const GOLD_PAW_ROWS = [
  "..yy.yy..",
  "..yW.yW..",
  "yy.....yy",
  "yW.....yW",
  "...yyy...",
  "..yWWWy..",
  ".yWWWWWy.",
  ".yWWWWWy.",
  "..yyyyy..",
];
const GOLD_PAW_COLORS = { y: "#a8782a", W: "#f0c850" };

function drawGoldenPaw(ctx, x, y, colors = GOLD_PAW_COLORS) {
  GOLD_PAW_ROWS.forEach((row, dy) => [...row].forEach((ch, dx) => {
    if (colors[ch]) px(ctx, x + dx, y + dy, 1, 1, colors[ch]);
  }));
}

const PAW_ICON_URL = (() => {
  const c = document.createElement("canvas");
  c.width = 9;
  c.height = 9;
  drawGoldenPaw(c.getContext("2d"), 0, 0);
  return c.toDataURL();
})();

function goldenPaws() {
  return state && state.pet && state.pet.decor ? state.pet.decor._paws || 0 : 0;
}

function goldenPawsEver() {
  return state && state.pet && state.pet.decor ? state.pet.decor._pawsEver || 0 : 0;
}

function pawWords(n) {
  return n + " golden paw print" + (n === 1 ? "" : "s");
}

// a little icon + number in the top bar, once you've ever had one
function showPawCount() {
  const el = $("golden-paws");
  if (!el) return;
  if (!goldenPawsEver()) {
    el.classList.add("hidden");
    return;
  }
  el.classList.remove("hidden");
  el.innerHTML = "";
  const img = document.createElement("img");
  img.className = "sp-icon";
  img.src = PAW_ICON_URL;
  img.alt = "";
  el.append(img, goldenPaws() + "");
  el.title = pawWords(goldenPaws()) + ". Earn them on the Today board, with secret Town book finds and on expeditions. Spend them on the secret island.";
}

let shownPaws = null;

refreshPanel = (base => function () {
  base();
  showPawCount();
  const now = goldenPaws();
  const got = shownPaws === null ? 0 : now - shownPaws;
  shownPaws = now;
  if (got > 0) {
    const el = $("golden-paws");
    el.classList.remove("paw-pop");
    void el.offsetWidth;
    el.classList.add("paw-pop");
    // after the toast of whatever gave it
    setTimeout(() => toast("+" + pawWords(got) + "! Spend them on the secret island."), 2600);
  }
})(refreshPanel);
