// Little pixel icons for the buttons under the game, so the screen is mostly game and not words
// A button gets one with data-icon="name", its name goes in title and aria-label
// so you still see it when you hover and screen readers still read it

const BUTTON_ICON_COLORS = {
  k: "#241a18",
  b: "#6a4a32",
  w: "#f4ead8",
  c: "#cdb894",
  y: "#e8c050",
  o: "#d8803a",
  r: "#a8443a",
  g: "#6a8a4a",
  u: "#4a6a8a",
  s: "#9aa0a8",
  p: "#d88a9a",
};

const BUTTON_ICONS = {
  adventure: [
    "....kkkk....",
    "...kb..bk...",
    "..kkkkkkkk..",
    ".kooooooook.",
    ".kobbbbbbok.",
    ".kobyyyybok.",
    ".kobbbbbbok.",
    ".kooooooook.",
    ".kogooooook.",
    ".kooooooook.",
    "..kkkkkkkk..",
    "............",
  ],
  tricks: [
    "....rrww....",
    "..ww....rr..",
    ".r........w.",
    ".r...yy...w.",
    "w....yy....r",
    "w.yyyyyyyy.r",
    "r..yyyyyy..w",
    "r...yyyy...w",
    ".w.yy..yy.r.",
    ".w........r.",
    "..rr....ww..",
    "....wwrr....",
  ],
  games: [
    "............",
    "............",
    "..kkkkkkkk..",
    ".kuuuuuuuuk.",
    "kuukuuuuruuk",
    "kukkkuuyuyuk",
    "kuukuuuuruuk",
    "kuuuuuuuuuuk",
    "kuuukkkkuuuk",
    ".kkk....kkk.",
    "............",
    "............",
  ],
  map: [
    "............",
    "kkkkkkkkkkkk",
    "kggwcwwcrwrk",
    "kggwcwwcwrwk",
    "kgwwcwbcrwrk",
    "kwwwcbwcwwwk",
    "kwwbcwwcwwgk",
    "kwbwcwwcwggk",
    "kbwwcwwcwggk",
    "kkkkkkkkkkkk",
    "............",
    "............",
  ],
  photo: [
    "............",
    "...kkkk.....",
    "..kssssk....",
    "kkkkkkkkkkkk",
    "kbbbbkkbbbyk",
    "kbbbkuukbbbk",
    "kbbkuwuukbbk",
    "kbbkuuuukbbk",
    "kbbbkuukbbbk",
    "kbbbbkkbbbbk",
    "kkkkkkkkkkkk",
    "............",
  ],
  phone: [
    "...kkkkkk...",
    "..kbbbbbbk..",
    "..kuuuuuuk..",
    "..kuwuuuuk..",
    "..kuuuuuuk..",
    "..kuuuuwuk..",
    "..kuuuuuuk..",
    "..kuuuuuuk..",
    "..kbbbbbbk..",
    "..kbbyybbk..",
    "...kkkkkk...",
    "............",
  ],
  quests: [
    "............",
    "..kkkkkkkkk.",
    ".kwkwwwwwwwk",
    ".kkkwwwwwwwk",
    "...kwbbbbbwk",
    "...kwwwwwwgk",
    "...kwgwwwgwk",
    "...kwwgwgwwk",
    "...kwwwgwwwk",
    "...kwwwwwwwk",
    "..kkkkkkkkk.",
    "............",
  ],
  book: [
    "............",
    ".kkkkkkkkkk.",
    "kgggggggggk.",
    "kgyyyyyyygkk",
    "kgykkkkkygkw",
    "kgyyyyyyygkw",
    "kggyggggggkw",
    "kggyggggggkw",
    "kgggggggggkw",
    "kkkkkkkkkkkw",
    ".kwwwwwwwwwk",
    "..kkkkkkkkk.",
  ],
  achievements: [
    "............",
    "..kkkkkkkk..",
    "kkkyywyyykkk",
    "k.kyywyyyk.k",
    "k.kyyyyyyk.k",
    ".kkyyyyyykk.",
    "...kyyyyk...",
    "....kyyk....",
    "....kyyk....",
    "...kbbbbk...",
    "...kkkkkk...",
    "............",
  ],
  profile: [
    "............",
    "............",
    "kkkkkkkkkkkk",
    "kwwwwwwwwwwk",
    "kwooowwwwwwk",
    "kwkokwbbbbwk",
    "kwooowwwwwwk",
    "kwbbbwbbbwwk",
    "kwbbbwwwwwwk",
    "kkkkkkkkkkkk",
    "............",
    "............",
  ],
  skins: [
    "...kk..kk...",
    "..kppkkppk..",
    "..kppkkppk..",
    ".kkkk..kkkk.",
    "kppk....kppk",
    "kppk.kk.kppk",
    ".kk.kppk.kk.",
    "...kppppk...",
    "..kppppppk..",
    "..kppppppk..",
    "...kkkkkk...",
    "............",
  ],
  wardrobe: [
    "............",
    "...kk..kk...",
    ".kkrrkkrrkk.",
    "krrrrrrrrrrk",
    "krrrrrrrrrrk",
    "kkkrrrrrrkkk",
    "..kwwwwwwk..",
    "..krrrrrrk..",
    "..krrrrrrk..",
    "..krrrrrrk..",
    "..kkkkkkkk..",
    "............",
  ],
  market: [
    "............",
    "kkkkkkkkkkkk",
    "krrwwrrwwrrk",
    "krrwwrrwwrrk",
    ".kkkkkkkkkk.",
    ".b........b.",
    ".b.ogory..b.",
    "kkkkkkkkkkkk",
    "kbbbbbbbbbbk",
    "kbbbbbbbbbbk",
    "kkkkkkkkkkkk",
    "............",
  ],
  shop: [
    "....kkkk....",
    "...k....k...",
    "...k....k...",
    ".kkkkkkkkkk.",
    ".kooooooook.",
    ".kooooyoook.",
    ".koooyyyook.",
    ".kooooyoook.",
    ".kooooooook.",
    ".kooooooook.",
    ".kkkkkkkkkk.",
    "............",
  ],
  code: [
    "............",
    "............",
    "............",
    ".kkk........",
    "kyyyk.......",
    "ky.yykkkkkkk",
    "ky.yyyyyyyyk",
    "kyyykkkkykyk",
    ".kkk....kkkk",
    "............",
    "............",
    "............",
  ],
  help: [
    "....kkkk....",
    "...kuuuuk...",
    "..kuukkuuk..",
    "..kuk..kuk..",
    "...k..kuuk..",
    ".....kuuk...",
    "....kuuk....",
    "....kuuk....",
    ".....kk.....",
    "....kuuk....",
    "....kuuk....",
    ".....kk.....",
  ],
  music: [
    "............",
    "....kkkkkkkk",
    "....kkkkkkkk",
    "....k......k",
    "....k......k",
    "....k......k",
    "....k......k",
    "..kkk....kkk",
    ".kkkk...kkkk",
    ".kkk....kkk.",
    "............",
    "............",
  ],
  signout: [
    ".kkkkkkk....",
    ".kbbbbbk....",
    ".kbbbbbk....",
    ".kbbbbbk.r..",
    ".kbbbbbk..r.",
    ".kbbybbkrrrr",
    ".kbbbbbk..r.",
    ".kbbbbbk.r..",
    ".kbbbbbk....",
    ".kbbbbbk....",
    ".kkkkkkk....",
    "............",
  ],
};

const buttonIconCache = {};

// crossed adds a red line, for music off
function buttonIconUrl(name, crossed) {
  const key = name + (crossed ? "-x" : "");
  if (buttonIconCache[key]) return buttonIconCache[key];
  const rows = BUTTON_ICONS[name];
  const c = document.createElement("canvas");
  c.width = 12;
  c.height = 12;
  const ctx = c.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!BUTTON_ICON_COLORS[ch]) return;
    ctx.fillStyle = BUTTON_ICON_COLORS[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  if (crossed) {
    ctx.fillStyle = BUTTON_ICON_COLORS.r;
    for (let i = 0; i < 12; i++) ctx.fillRect(11 - i, i, 1, 1);
    for (let i = 0; i < 11; i++) ctx.fillRect(10 - i, i, 1, 1);
  }
  return (buttonIconCache[key] = c.toDataURL());
}

function setIcon(button, name, label, crossed) {
  let img = button.querySelector("img.icon");
  if (!img) {
    img = document.createElement("img");
    img.className = "icon";
    img.alt = "";
    button.prepend(img);
  }
  img.src = buttonIconUrl(name, crossed);
  if (label) {
    button.title = label;
    button.setAttribute("aria-label", label);
  }
}

document.querySelectorAll("button[data-icon]").forEach(b => {
  b.classList.add("icon-btn");
  setIcon(b, b.dataset.icon, b.title);
});
