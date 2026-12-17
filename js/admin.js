// Admin page: player numbers, what they do, and a "give me everything" button for testing.
// The database decides who is an admin (private.admins) and wants a 2FA code (aal2) every time,
// this page only shows what it is allowed to see. See sql/019_admin.sql

const $ = (id) => document.getElementById(id);
const api = CONFIG.mode === "supabase" ? new SupabaseBackend(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey) : null;
let factorId = null;

const SCREENS = ["a-offline", "a-signin", "a-not-admin", "a-enroll", "a-code", "a-stats"];

function show(...ids) {
  for (const s of SCREENS) $(s).classList.toggle("hidden", !ids.includes(s));
}

function say(text) { $("a-msg").textContent = text || ""; }

// the auth calls the game's backend doesn't have
async function authCall(method, path, body) {
  const token = await api.freshToken();
  const res = await fetch(api.url + "/auth/v1/" + path, {
    method,
    headers: { apikey: api.anonKey, Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data.msg || data.error_description || data.message || "Auth call failed");
  return data;
}

async function start() {
  say("");
  if (!api) return show("a-offline");
  if (api.needsSignIn()) return show("a-signin");
  let me;
  try {
    me = await api.rpc("admin_check");
  } catch (e) {
    say(e.message);
    return show("a-signin");
  }
  if (!me.admin) return show("a-not-admin");
  if (!me.twoFactor) return twoFactor();
  show("a-stats");
  await loadStats();
}

async function twoFactor() {
  const user = await authCall("GET", "user");
  const factors = (user.factors || []).filter((f) => f.factor_type === "totp");
  const ready = factors.find((f) => f.status === "verified");
  if (ready) {
    factorId = ready.id;
    show("a-code");
    $("a-code-input").focus();
    return;
  }
  // a half done setup from before can't be finished, start a new one
  for (const f of factors) await authCall("DELETE", "factors/" + f.id);
  const made = await authCall("POST", "factors", {
    factor_type: "totp",
    friendly_name: "Pocket Pals admin",
    issuer: "Pocket Pals",
  });
  factorId = made.id;
  // the Auth server sends the bare <svg>, supabase-js normally adds the data: part
  const qr = made.totp.qr_code || "";
  $("a-qr").src = qr.startsWith("data:") ? qr : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr);
  $("a-secret").textContent = made.totp.secret;
  show("a-enroll", "a-code");
  $("a-code-input").focus();
}

async function checkCode() {
  const code = $("a-code-input").value.replace(/\D/g, "");
  if (code.length !== 6) return say("The code has 6 digits");
  const challenge = await authCall("POST", "factors/" + factorId + "/challenge");
  const session = await authCall("POST", "factors/" + factorId + "/verify", { challenge_id: challenge.id, code });
  api.keepSession(session);
  $("a-code-input").value = "";
  await start();
}

// ---------- drawing the numbers ----------

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kids) e.append(k instanceof Node ? k : document.createTextNode(k ?? ""));
  return e;
}

function table(head, rows) {
  return el("table", {},
    el("thead", {}, el("tr", {}, ...head.map((h) => el("th", {}, h)))),
    el("tbody", {}, ...rows.map((r) => el("tr", {}, ...r.map((c) => el("td", {}, String(c ?? "-")))))));
}

function tiles(list) {
  return el("div", { class: "a-tiles" },
    ...list.map(([label, value]) => el("div", { class: "a-tile" }, el("b", {}, String(value ?? 0)), el("span", {}, label))));
}

function section(title, ...kids) {
  return el("div", { class: "box a-section" }, el("h2", {}, title), ...kids);
}

// one bar per day, the number on top when there's room
function bars(days, key, label) {
  const max = Math.max(1, ...days.map((d) => d[key]));
  const w = 12;
  const h = 90;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${days.length * w} ${h + 14}`);
  svg.setAttribute("class", "a-bars");
  days.forEach((d, i) => {
    const bh = Math.round((d[key] / max) * (h - 12));
    const r = document.createElementNS(svg.namespaceURI, "rect");
    r.setAttribute("x", i * w + 1);
    r.setAttribute("y", h - bh);
    r.setAttribute("width", w - 2);
    r.setAttribute("height", Math.max(bh, d[key] ? 1 : 0));
    const t = document.createElementNS(svg.namespaceURI, "title");
    t.textContent = `${d.day}: ${d[key]}`;
    r.append(t);
    svg.append(r);
    if (d[key] && bh > 0) {
      const n = document.createElementNS(svg.namespaceURI, "text");
      n.setAttribute("x", i * w + w / 2);
      n.setAttribute("y", h - bh - 2);
      n.textContent = d[key];
      svg.append(n);
    }
    if (i % 7 === days.length % 7 - 1 || i === days.length - 1) {
      const n = document.createElementNS(svg.namespaceURI, "text");
      n.setAttribute("x", i * w + w / 2);
      n.setAttribute("y", h + 11);
      n.setAttribute("class", "a-day");
      n.textContent = d.day.slice(5);
      svg.append(n);
    }
  });
  return el("div", { class: "a-chart" }, el("h3", {}, label), svg);
}

function when(ts) {
  if (!ts) return "-";
  const mins = Math.round((Date.now() - new Date(ts).getTime()) / 60000);
  if (mins < 60) return mins + " min ago";
  if (mins < 48 * 60) return Math.round(mins / 60) + " h ago";
  return Math.round(mins / 1440) + " days ago";
}

function render(s) {
  const p = s.players;
  const places = new Set(s.places);
  const doing = s.doing.filter((d) => !places.has(d.what) && !d.what.startsWith("eat_") && !d.what.startsWith("harvest_"));
  const placeRows = s.doing.filter((d) => places.has(d.what));
  const foodRows = s.doing.filter((d) => d.what.startsWith("eat_"));
  const out = $("a-out");
  out.replaceChildren(
    section("Players",
      tiles([
        ["accounts", p.accounts], ["email confirmed", p.confirmed], ["have a Pal", p.pals],
        ["played today", p.activeToday], ["last 7 days", p.active7], ["last 30 days", p.active30],
        ["test accounts", p.tests],
      ]),
      el("p", { class: "small" }, s.trackingSince
        ? `Daily activity is counted since ${s.trackingSince} (UTC days).`
        : "Daily activity starts counting from now on."),
      bars(s.days, "signups", "New Pals per day"),
      bars(s.days, "active", "Players per day"),
      bars(s.days, "games", "Minigames played per day")),
    section("Minigames", table(["game", "players", "plays today", "plays 7 days", "avg best", "top score"],
      s.games.map((g) => [g.name, g.players, g.playsToday, g.plays7, g.avgBest, g.topBest]))),
    section("What they do", table(["what", "times", "players", "last 7 days"],
      doing.map((d) => [d.what, d.total, d.players, d.last7]))),
    section("Places (park, supermarket)", table(["thing", "times", "players", "last 7 days"],
      placeRows.map((d) => [d.what, d.total, d.players, d.last7]))),
    section("Food eaten", table(["food", "times", "players", "last 7 days"],
      foodRows.map((d) => [d.what.slice(4), d.total, d.players, d.last7]))),
    section("Animals", table(["animal", "how", "playing with it now", "owned by"],
      s.animals.map((a) => [a.name, a.unlock, a.playingNow, a.owned]))),
    section("Levels", table(["level", "Pals"], s.levels.map((l) => [l.level, l.pals]))),
    section("Sparkles (without test accounts)",
      tiles([
        ["Sparkles in total", s.sparkles.total], ["average", s.sparkles.average],
        ["median", Math.round(s.sparkles.median)], ["prize pot", s.sparkles.pot],
        ["items owned", s.sparkles.itemsOwned],
      ]),
      table(["special money", "total"], Object.entries(s.sparkles.specialMoney))),
    section("Codes", table(["animal", "made", "redeemed", "redeemed 7 days"],
      s.codes.map((c) => [c.animal, c.made, c.redeemed, c.redeemed7]))),
    section("Market",
      tiles([
        ["open now", s.market.open], ["sold", s.market.sold], ["swapped", s.market.swapped],
        ["cancelled", s.market.cancelled], ["trades 7 days", s.market.trades7],
        ["Sparkles traded", s.market.sparklesTraded], ["fees to pot", s.market.fees],
        ["sellers", s.market.sellers], ["buyers", s.market.buyers],
      ])),
    section("Last 50 players seen", table(["username", "Pal", "animal", "level", "Sparkles", "joined", "last seen", "days played", ""],
      s.recent.map((r) => [r.name, r.pal, r.animal, r.level, r.sparkles, r.joined.slice(0, 10), when(r.lastSeen), r.days,
        [r.admin && "admin", r.test && "test"].filter(Boolean).join(" ")]))),
  );
}

async function loadStats() {
  say("Loading...");
  render(await api.rpc("admin_stats"));
  renderReports(await api.rpc("admin_phone_reports"));
  say("");
}

// messages players reported on the phone (sql/037_phone.sql)
function renderReports(list) {
  const old = $("a-reports");
  if (old) old.remove();
  const rows = list.map((r) => {
    const what = el("div", {});
    if (r.phrase) what.append(el("b", {}, phraseText(r.phrase)), " ");
    if (r.sticker) what.append(el("span", {}, "[sticker " + r.sticker + "] "));
    if (r.png) {
      const img = el("img", { class: "a-report-photo", alt: "photo" });
      img.src = r.png;
      what.append(img);
    }
    const keep = el("button", { class: "light" }, "It's fine");
    keep.onclick = () => run(async () => renderReports(await api.rpc("admin_phone_report_done", { message: r.id, remove: false })));
    const del = el("button", {}, "Delete it");
    del.onclick = () => run(async () => {
      if (!confirm("Delete this message for everyone?")) return;
      renderReports(await api.rpc("admin_phone_report_done", { message: r.id, remove: true }));
    });
    return el("tr", {},
      el("td", {}, what),
      el("td", {}, r.sender + " (reported " + r.sender_reports + "x in total)"),
      el("td", {}, r.post ? "Pawgram post" : r.town ? "town chat" : r.receiver),
      el("td", {}, String(r.reports) + ": " + r.reporters),
      el("td", {}, when(r.sent_at)),
      el("td", {}, keep, " ", del));
  });
  const box = section("Reported phone messages (" + list.length + ")",
    list.length
      ? el("table", {}, el("thead", {}, el("tr", {}, ...["message", "from", "to", "reports", "sent", ""].map((h) => el("th", {}, h)))), el("tbody", {}, ...rows))
      : el("p", { class: "small" }, "Nothing reported. Players can report a message on the phone, it shows up here."));
  box.id = "a-reports";
  $("a-out").prepend(box);
}

// ---------- buttons ----------

async function run(fn) {
  try {
    await fn();
  } catch (e) {
    say(e.message);
  }
}

$("a-signin-btn").onclick = () => run(async () => {
  await api.signIn($("a-email").value.trim(), $("a-password").value);
  $("a-password").value = "";
  await start();
});
$("a-password").onkeydown = (e) => { if (e.key === "Enter") $("a-signin-btn").click(); };
$("a-code-btn").onclick = () => run(checkCode);
$("a-code-input").onkeydown = (e) => { if (e.key === "Enter") $("a-code-btn").click(); };
$("a-refresh").onclick = () => run(loadStats);
$("a-give").onclick = () => run(async () => {
  const ok = confirm("This gives this account every animal, every item, lots of Sparkles and food.\n\n" +
    "It becomes a test account for good: no Market and not on the leaderboard. " +
    "Best to use a separate account for testing, not the one you play with.\n\nGo ahead?");
  if (!ok) return;
  const r = await api.rpc("admin_give_everything");
  await loadStats();
  say(r.message);
});
for (const b of document.querySelectorAll(".a-signout")) {
  b.onclick = () => run(async () => {
    await api.signOut();
    await start();
  });
}

run(start);
