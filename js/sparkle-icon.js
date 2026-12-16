// A little pixel sparkle next to the word Sparkles, everywhere it shows up on the page.
// Instead of changing every place that writes "Sparkles", we watch the page and put the
// icon in front of the word whenever it appears

const SPARKLE_ROWS = [
  "....y....",
  "....Y....",
  "y..yWy..y",
  ".yyYWYyy.",
  "yYWWWWWYy",
  ".yyYWYyy.",
  "y..yWy..y",
  "....Y....",
  "....y....",
];

const SPARKLE_ICON_URL = (() => {
  const c = document.createElement("canvas");
  c.width = 9;
  c.height = 9;
  const ctx = c.getContext("2d");
  const colors = { y: "#b08a3a", Y: "#d8b060", W: "#f4e4a0" };
  SPARKLE_ROWS.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!colors[ch]) return;
    ctx.fillStyle = colors[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  return c.toDataURL();
})();

const SPARKLE_WORD = /Sparkles?\b/;

function addSparkleIcons(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!SPARKLE_WORD.test(n.nodeValue)) continue;
    const parent = n.parentNode;
    if (!parent || ["SCRIPT", "STYLE", "TEXTAREA", "OPTION", "TITLE"].includes(parent.nodeName)) continue;
    found.push(n);
  }
  for (const n of found) {
    // already has its icon
    const m = SPARKLE_WORD.exec(n.nodeValue);
    if (m.index === 0 && n.previousSibling && n.previousSibling.classList && n.previousSibling.classList.contains("sp-icon")) continue;
    const word = m.index === 0 ? n : n.splitText(m.index);
    const img = document.createElement("img");
    img.className = "sp-icon";
    img.src = SPARKLE_ICON_URL;
    img.alt = "";
    word.parentNode.insertBefore(img, word);
    // more than one Sparkles in the same text
    const rest = word.nodeValue.slice(m[0].length);
    if (SPARKLE_WORD.test(rest)) addSparkleIcons(word.parentNode);
  }
}

new MutationObserver(changes => {
  const roots = new Set();
  for (const c of changes) {
    if (c.type === "characterData") roots.add(c.target.parentNode);
    for (const n of c.addedNodes) roots.add(n.nodeType === Node.TEXT_NODE ? n.parentNode : n);
  }
  for (const r of roots) if (r && r.isConnected) addSparkleIcons(r);
}).observe(document.body, { childList: true, characterData: true, subtree: true });

addSparkleIcons(document.body);
