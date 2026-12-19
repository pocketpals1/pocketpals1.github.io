// Languages. The game is written in English, Dutch comes from js/lang-nl.js
// Nothing else in the code needs to know: this watches the page and swaps every English
// text it knows for the Dutch one, on buttons, windows, tooltips and canvas text.
// New text that isn't in lang-nl.js yet just stays English until someone adds it.

const LANGS = { en: "English", nl: "Nederlands" };
const LANG_KEY = "pocket-pals-lang";

const LANG = (() => {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY) } catch (e) {}
  if (saved && LANGS[saved]) return saved;
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return nav.toLowerCase().startsWith("nl") ? "nl" : "en";
})();

function setLanguage(lang) {
  if (!LANGS[lang] || lang === LANG) return;
  try { localStorage.setItem(LANG_KEY, lang) } catch (e) {}
  location.reload();
}

const I18N = {
  on: false,
  dict: new Map(),
  patterns: [],
  starts: new Map(),
  cache: new Map(),
  set: new WeakMap(),
};

const I18N_ABC = /[A-Za-zÀ-ÿ]/;
const I18N_WORD = /^[A-Za-zÀ-ÿ]+/;
const I18N_HOLE = /\{[a-z0-9]+\}/g;

function i18nEscape(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function lowerFirst(s) {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

function setupI18n(table) {
  for (const [en, nl] of Object.entries(table)) {
    const key = en.trim();
    const val = String(nl).trim();
    if (!key || !val) continue;
    if (I18N_HOLE.test(key)) {
      I18N_HOLE.lastIndex = 0;
      const names = [];
      const src = key.split(I18N_HOLE).map(i18nEscape).reduce((acc, part, i) => {
        if (i === 0) return part;
        return acc + "(.+?)" + part;
      }, "");
      key.replace(I18N_HOLE, m => names.push(m));
      I18N.patterns.push({ re: new RegExp("^" + src + "$"), names, nl: val });
      continue;
    }
    I18N.dict.set(key, val);
  }
  // names of things often show up in lower case inside sentences ("a red scarf")
  for (const [en, nl] of [...I18N.dict]) {
    if (en.split(" ").length > 4 || /[.!?:]$/.test(en)) continue;
    const low = lowerFirst(en);
    if (low !== en && !I18N.dict.has(low)) I18N.dict.set(low, /^[A-Z][a-z]/.test(nl) && !/^[A-Z][a-z]+ [A-Z]/.test(nl) ? lowerFirst(nl) : nl);
    const all = en.toLowerCase();
    if (all !== en && !I18N.dict.has(all)) I18N.dict.set(all, nl.toLowerCase());
  }
  const keys = [...I18N.dict.keys()].filter(k => k.length > 1).sort((a, b) => b.length - a.length);
  for (const k of keys) {
    const w = I18N_WORD.exec(k);
    const first = w ? w[0] : k[0];
    if (!I18N.starts.has(first)) I18N.starts.set(first, []);
    I18N.starts.get(first).push(k);
  }
  I18N.on = true;
}

function translateCore(core) {
  const exact = I18N.dict.get(core);
  if (exact !== undefined) return exact;
  for (const p of I18N.patterns) {
    const m = p.re.exec(core);
    if (!m) continue;
    const got = {};
    p.names.forEach((name, i) => { if (!(name in got)) got[name] = tr(m[i + 1]) });
    return p.nl.replace(I18N_HOLE, name => name in got ? got[name] : name);
  }
  return i18nPieces(core);
}

// swaps every known bit inside a longer text, longest first, only whole words
function i18nPieces(text) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    let first = text[i];
    const word = I18N_ABC.test(first);
    if (word) first = I18N_WORD.exec(text.slice(i, i + 60))[0];
    let done = false;
    for (const k of I18N.starts.get(first) || []) {
      if (!text.startsWith(k, i)) continue;
      const after = text[i + k.length];
      if (after && I18N_ABC.test(k[k.length - 1]) && I18N_ABC.test(after)) continue;
      out += I18N.dict.get(k);
      i += k.length;
      done = true;
      break;
    }
    if (done) continue;
    out += first;
    i += first.length;
  }
  return out;
}

// tr("You have 3 apples") -> Dutch when Dutch is on, the same text otherwise
function tr(text) {
  if (!I18N.on || typeof text !== "string" || !/[A-Za-z]/.test(text)) return text;
  const hit = I18N.cache.get(text);
  if (hit !== undefined) return hit;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  const out = m[1] + translateCore(m[2]) + m[3];
  if (I18N.cache.size > 20000) I18N.cache.clear();
  I18N.cache.set(text, out);
  return out;
}

const I18N_ATTRS = ["title", "aria-label", "placeholder", "alt"];
const I18N_SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "NOSCRIPT"]);

function i18nSkip(el) {
  return !el || I18N_SKIP.has(el.nodeName) || (el.closest && el.closest("[data-no-tr]"));
}

function i18nText(node) {
  const v = node.nodeValue;
  if (I18N.set.get(node) === v) return;
  if (i18nSkip(node.parentElement)) return;
  const t = tr(v);
  I18N.set.set(node, t);
  if (t !== v) node.nodeValue = t;
}

function i18nAttrs(el) {
  if (i18nSkip(el)) return;
  for (const a of I18N_ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const mark = "_tr_" + a;
    if (el[mark] === v) continue;
    const t = tr(v);
    el[mark] = t;
    if (t !== v) el.setAttribute(a, t);
  }
}

function i18nWalk(root) {
  if (root.nodeType === 3) return i18nText(root);
  if (root.nodeType !== 1) return;
  if (i18nSkip(root)) return;
  i18nAttrs(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = walker.nextNode())) {
    if (n.nodeType === 3) i18nText(n);
    else i18nAttrs(n);
  }
}

function startI18n() {
  if (LANG === "en" || typeof LANG_NL === "undefined") return;
  setupI18n(LANG_NL);
  document.documentElement.lang = LANG;
  for (const name of ["fillText", "strokeText", "measureText"]) {
    const orig = CanvasRenderingContext2D.prototype[name];
    CanvasRenderingContext2D.prototype[name] = function (text, ...rest) {
      return orig.call(this, tr(String(text)), ...rest);
    };
  }
  // dates and numbers in Dutch too, wherever the code asks for the browser's own language
  const local = l => l === undefined || (Array.isArray(l) && !l.length) ? "nl-NL" : l;
  for (const [proto, names] of [[Date.prototype, ["toLocaleString", "toLocaleDateString", "toLocaleTimeString"]], [Number.prototype, ["toLocaleString"]]]) {
    for (const name of names) {
      const orig = proto[name];
      proto[name] = function (l, ...rest) { return orig.call(this, local(l), ...rest) };
    }
  }
  for (const name of ["alert", "confirm", "prompt"]) {
    const orig = window[name];
    window[name] = (msg, ...rest) => orig.call(window, tr(String(msg ?? "")), ...rest);
  }
  const go = () => {
    i18nWalk(document.body);
    new MutationObserver(list => {
      for (const m of list) {
        if (m.type === "characterData") i18nText(m.target);
        else if (m.type === "attributes") i18nAttrs(m.target);
        else m.addedNodes.forEach(i18nWalk);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  };
  if (document.body) go();
  else document.addEventListener("DOMContentLoaded", go);
}

// the language buttons on the start screen and the little NL/EN button under the game
function setupLanguageButtons() {
  document.querySelectorAll("[data-lang]").forEach(b => {
    b.classList.toggle("picked", b.dataset.lang === LANG);
    b.addEventListener("click", () => setLanguage(b.dataset.lang));
  });
  const small = document.getElementById("lang-btn");
  if (small) {
    const other = LANG === "nl" ? "en" : "nl";
    small.textContent = other.toUpperCase();
    small.title = LANG === "nl" ? "Switch to English" : "Speel in het Nederlands";
    small.addEventListener("click", () => {
      if (typeof guest !== "undefined" && guest && !window.confirm(LANG === "nl"
        ? "Je gast Pal wordt niet bewaard. Toch naar het Engels?"
        : "Your guest Pal won't be saved. Switch to Dutch anyway?")) return;
      setLanguage(other);
    });
  }
}

startI18n();
document.addEventListener("DOMContentLoaded", setupLanguageButtons);
