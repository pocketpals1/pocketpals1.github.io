// The Market: sell code animals and things you bought to other players for Sparkles,
// or swap one thing for another. The database does the real trade (sql/004_market.sql),
// this file only shows it. A thing is { kind: "skin" or "item", id }

// free starters, visitor presents, achievement prizes and bought wallpaper or floors stay yours
function marketTradeable(t) {
  if (t.kind === "skin") return !!SKINS[t.id] && SKINS[t.id].unlock === "code";
  const item = ITEMS[t.id];
  return !!item && item.price > 0 && !item.gift && item.slot !== "wall" && item.slot !== "floor" && item.slot !== "place";
}

function thingName(t) {
  return t.kind === "skin" ? SKINS[t.id].name : ITEMS[t.id].name;
}

function sameThing(a, b) {
  return !!a && !!b && a.kind === b.kind && a.id === b.id;
}

function ownsThing(t) {
  return t.kind === "skin" ? state.skins.includes(t.id) : state.items.includes(t.id);
}

// a small picture of anything you can trade
function thingCanvas(t) {
  const small = document.createElement("canvas");
  small.width = 28;
  small.height = 28;
  const c = small.getContext("2d");
  if (t.kind === "skin") {
    drawPal(c, t.id, 4, 10, "happy");
    return small;
  }
  const item = ITEMS[t.id];
  if (SLOTS[item.slot]) {
    drawPal(c, item.animal || state.pet.skin, 4, 10, "happy", false, { [item.slot]: t.id });
  } else if (item.slot === "furniture") {
    small.width = 40;
    small.height = 26;
    const f = FURNITURE[t.id];
    if (f.rug) drawFurniture(c, "living", { spots: [t.id] }, [{ x: 20, y: 20 }]);
    else drawGrid(c, f.rows, 20 - Math.floor(f.rows[0].length / 2), 25 - f.rows.length, f.colors);
  } else if (item.slot === "soap") {
    px(c, 8, 12, 12, 7, item.color);
    px(c, 9, 12, 4, 2, "#f4ead8");
    for (const [bx, by] of [[6, 6], [16, 4], [20, 9]]) px(c, bx, by, 2, 2, item.color);
  } else if (item.slot === "can") {
    drawCan(c, t.id, 9, 10);
  } else if (item.slot === "cover") {
    drawBookIcon(c, 10, 8, item.color, "#d8cfc4", item.sticker);
  } else {
    px(c, 13, 4, 3, 18, item.color);
  }
  return small;
}

function thingNote(t) {
  if (t.kind === "skin") return "A new animal to play with";
  const item = ITEMS[t.id];
  if (item.animal) return "Only the " + SKINS[item.animal].name + " can wear it";
  if (SLOTS[item.slot]) return "Fits every animal";
  if (item.slot === "furniture") return "Furniture for a room";
  if (item.slot === "soap") return "Soap for the bath";
  if (item.slot === "can") return "Watering can for the garden";
  return "For the scrapbook";
}

// everything you have that can go on the market
function myTradeables() {
  const list = [];
  for (const id of state.skins) if (marketTradeable({ kind: "skin", id })) list.push({ kind: "skin", id });
  for (const id of state.items) if (marketTradeable({ kind: "item", id })) list.push({ kind: "item", id });
  return list;
}

// what you could ask for in a swap: everything you don't have, but no secret animals
function swapWishes() {
  const list = [];
  for (const id of Object.keys(SKINS)) {
    const t = { kind: "skin", id };
    if (marketTradeable(t) && !SKINS[id].secret && !ownsThing(t)) list.push(t);
  }
  for (const id of Object.keys(ITEMS)) {
    const t = { kind: "item", id };
    if (marketTradeable(t) && !ownsThing(t)) list.push(t);
  }
  return list;
}

let market = null;
let marketTab = "buy";
let selling = null;
const MARKET_SEEN_KEY = "pocket-pals-market-seen";

async function openMarket() {
  $("market-list").innerHTML = "<p>Opening the market...</p>";
  $("market-box").scrollIntoView({ block: "start", behavior: "smooth" });
  const result = await act(() => backend.marketView());
  if (!result) return;
  takeMarket(result);
  tellNewSales();
}

function takeMarket(result) {
  state = result.state;
  market = result.market;
  refreshPanel();
  fillMarket();
  if (result.message) toast(result.message);
}

// your things that sold since you last looked
function tellNewSales() {
  const seen = Number(localStorage.getItem(MARKET_SEEN_KEY) || 0);
  const sold = market.history.filter(l => l.mine && l.closedAt > seen);
  localStorage.setItem(MARKET_SEEN_KEY, String(Date.now()));
  if (!seen || sold.length === 0) return;
  const got = sold.filter(l => l.kind === "sell").reduce((sum, l) => sum + l.price - l.fee, 0);
  let text = sold.map(l => thingName(l.thing)).join(", ") + (sold.length === 1 ? " was" : " were") + " traded while you were away.";
  if (got) text += " You got " + got + " Sparkles.";
  showPopup("Market news!", text, state.pet.skin, "heart");
}

async function marketAct(work) {
  const result = await act(work);
  if (result) takeMarket(result);
  else if (market) fillMarket();
  return result;
}

function marketCard(t) {
  const el = document.createElement("div");
  el.className = "skin-card market-card";
  const name = document.createElement("div");
  name.className = "market-name";
  name.textContent = thingName(t);
  const note = document.createElement("div");
  note.className = "small";
  note.textContent = thingNote(t);
  el.append(thingCanvas(t), name, note);
  return el;
}

function line(text, className = "") {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = text;
  return el;
}

// a name you can tap to see that player's profile card
function whoLine(text, card, className = "small") {
  const el = line(text, className);
  if (!card) return el;
  el.classList.add("who");
  el.onclick = () => {
    const open = el.nextElementSibling;
    if (open && open.classList.contains("profile-card")) open.remove();
    else el.after(profileCard(card));
  };
  return el;
}

function marketButton(text, work, disabled = false) {
  const b = document.createElement("button");
  b.textContent = text;
  b.disabled = disabled;
  b.onclick = work;
  return b;
}

function fillMarket() {
  for (const b of document.querySelectorAll("#market-tabs button")) {
    b.classList.toggle("picked", b.dataset.tab === marketTab);
  }
  const r = RULES.market;
  $("market-today").textContent = "Today: " + market.listedToday + " of " + r.listsPerDay + " put up, " +
    market.tradedToday + " of " + r.tradesPerDay + " bought or swapped. Prize pot: " + market.prizes.pot + " Sparkles";
  const box = $("market-list");
  box.innerHTML = "";
  if (marketTab === "buy") fillMarketBuy(box);
  if (marketTab === "swap") fillMarketSwaps(box);
  if (marketTab === "sell") fillMarketSell(box);
  if (marketTab === "mine") fillMarketMine(box);
  if (marketTab === "prizes") fillMarketPrizes(box);
}

function fillMarketBuy(box) {
  const list = market.open.filter(l => l.kind === "sell");
  if (list.length === 0) {
    box.append(line("Nothing for sale right now. Check again later, or sell something yourself!"));
    return;
  }
  const grid = document.createElement("div");
  grid.className = "skin-grid";
  for (const l of shopOrder(list, l => l.price)) {
    const el = marketCard(l.thing);
    el.append(whoLine("from " + l.seller, l.sellerCard));
    const has = ownsThing(l.thing);
    const poor = state.pet.sparkles < l.price;
    const text = has ? "You have it" : "Buy " + l.price + " Sparkles";
    el.append(marketButton(text, () => marketAct(() => backend.marketBuy(l.id)), has || poor));
    grid.append(el);
  }
  box.append(grid);
}

function fillMarketSwaps(box) {
  const list = market.open.filter(l => l.kind === "swap");
  if (list.length === 0) {
    box.append(line("No swaps right now. Make one in Sell: pick a thing and choose what you want for it."));
    return;
  }
  const grid = document.createElement("div");
  grid.className = "skin-grid";
  for (const l of list) {
    const el = marketCard(l.thing);
    el.append(whoLine("from " + l.seller, l.sellerCard));
    const wants = document.createElement("div");
    wants.className = "market-wants";
    const pic = thingCanvas(l.want);
    wants.append(line("wants"), pic, line(thingName(l.want)));
    el.append(wants);
    const has = ownsThing(l.thing);
    const can = ownsThing(l.want);
    const text = has ? "You have it" : can ? "Swap" : "You need it";
    el.append(marketButton(text, () => {
      const what = thingName(l.want);
      if (l.want.kind === "skin" && !confirm("Give your " + what + " for the " + thingName(l.thing) + "?")) return;
      marketAct(() => backend.marketSwap(l.id));
    }, has || !can));
    grid.append(el);
  }
  box.append(grid);
}

function fillMarketSell(box) {
  const mine = myTradeables();
  if (selling && !mine.some(t => sameThing(t, selling.thing))) selling = null;
  if (selling) {
    box.append(sellForm());
  }
  box.append(line(mine.length
    ? "Pick something to sell or swap. While it waits on the market it leaves your things, and comes back if you cancel."
    : "You have nothing to trade yet. Animals from secret codes and things you bought in the shops can go on the market. Free starters, visitor presents and prizes can't.", "small"));
  const grid = document.createElement("div");
  grid.className = "skin-grid";
  for (const t of mine) {
    const el = marketCard(t);
    const active = t.kind === "skin" && t.id === state.pet.skin;
    if (selling && sameThing(selling.thing, t)) el.classList.add("picked");
    el.append(marketButton(active ? "Your Pal now" : "Pick", () => {
      selling = { thing: t, mode: "sell", price: defaultPrice(t), want: null };
      fillMarket();
      $("market-box").scrollTop = 0;
    }, active));
    grid.append(el);
  }
  box.append(grid);
}

function defaultPrice(t) {
  if (t.kind === "skin") return 300;
  const item = ITEMS[t.id];
  return item.animal ? 100 : item.price;
}

function sellForm() {
  const form = document.createElement("div");
  form.className = "market-form";
  const title = document.createElement("h3");
  title.textContent = "Put your " + thingName(selling.thing) + " on the market";
  const modes = document.createElement("div");
  modes.className = "row";
  for (const [mode, text] of [["sell", "Sell for Sparkles"], ["swap", "Swap for something"]]) {
    const b = marketButton(text, () => {
      selling.mode = mode;
      fillMarket();
    });
    b.className = "light" + (selling.mode === mode ? " picked" : "");
    modes.append(b);
  }
  form.append(title, modes);

  const r = RULES.market;
  if (selling.mode === "sell") {
    const label = document.createElement("label");
    label.textContent = "Price in Sparkles (" + r.minPrice + " to " + r.maxPrice + ")";
    const input = document.createElement("input");
    input.type = "number";
    input.inputMode = "numeric";
    input.min = r.minPrice;
    input.max = r.maxPrice;
    input.value = selling.price;
    const youGet = line("", "small");
    const update = () => {
      selling.price = Math.floor(Number(input.value));
      const ok = selling.price >= r.minPrice && selling.price <= r.maxPrice;
      youGet.textContent = ok
        ? "You get " + (selling.price - marketFee(selling.price)) + " Sparkles when it sells. " +
          marketFee(selling.price) + " go to the weekly prize pot."
        : "Pick a price from " + r.minPrice + " to " + r.maxPrice;
    };
    input.oninput = update;
    update();
    label.append(input);
    form.append(label, youGet);
  } else {
    const label = document.createElement("label");
    label.textContent = "What do you want for it?";
    const select = document.createElement("select");
    const wishes = swapWishes().filter(t => !sameThing(t, selling.thing));
    const none = document.createElement("option");
    none.value = "";
    none.textContent = "Pick one";
    select.append(none);
    for (const t of wishes) {
      const option = document.createElement("option");
      option.value = t.kind + ":" + t.id;
      option.textContent = (t.kind === "skin" ? "Animal: " : "") + thingName(t);
      option.selected = sameThing(selling.want, t);
      select.append(option);
    }
    select.onchange = () => {
      const [kind, id] = select.value.split(":");
      selling.want = select.value ? { kind, id } : null;
    };
    label.append(select);
    form.append(label, line("No fee on swaps. Someone who has it can swap right away.", "small"));
  }

  const go = marketButton("Put it on the market", async () => {
    if (selling.mode === "swap" && !selling.want) {
      toast("Pick what you want for it first");
      return;
    }
    const s = selling;
    const done = await marketAct(() => backend.marketList(s.thing, s.price, s.mode === "swap" ? s.want : null));
    if (done) {
      selling = null;
      marketTab = "mine";
      fillMarket();
      toast(thingName(s.thing) + " is on the market!");
    }
  });
  go.className = "big";
  const cancel = marketButton("Never mind", () => {
    selling = null;
    fillMarket();
  });
  cancel.className = "light";
  const row = document.createElement("div");
  row.className = "row";
  row.append(go, cancel);
  form.append(row);
  return form;
}

function fillMarketMine(box) {
  const heading = document.createElement("h3");
  heading.textContent = "Waiting on the market (" + market.mine.length + " of " + RULES.market.maxOpen + ")";
  box.append(heading);
  if (market.mine.length === 0) box.append(line("Nothing yet. Go to Sell to put something up."));
  const grid = document.createElement("div");
  grid.className = "skin-grid";
  for (const l of market.mine) {
    const el = marketCard(l.thing);
    el.append(line(l.kind === "sell" ? "for " + l.price + " Sparkles" : "for a " + thingName(l.want), "market-name"));
    el.append(marketButton("Cancel", () => marketAct(() => backend.marketCancel(l.id))));
    grid.append(el);
  }
  box.append(grid);

  const past = document.createElement("h3");
  past.textContent = "Trades";
  box.append(past);
  if (market.history.length === 0) box.append(line("No trades yet."));
  for (const l of market.history) {
    let text;
    const name = thingName(l.thing);
    if (l.kind === "sell" && l.mine) {
      text = "You sold the " + name + " to " + l.buyer + " for " + l.price + ". You got " + (l.price - l.fee) + " Sparkles.";
    } else if (l.kind === "sell") {
      text = "You bought the " + name + " from " + l.seller + " for " + l.price + " Sparkles.";
    } else if (l.mine) {
      text = "You swapped your " + name + " with " + l.buyer + " for a " + thingName(l.want) + ".";
    } else {
      text = "You swapped your " + thingName(l.want) + " with " + l.seller + " for a " + name + ".";
    }
    box.append(line(text, "market-history"));
  }
}

function fillMarketPrizes(box) {
  const p = market.prizes;
  const days = Math.max(0, Math.ceil((p.weekEndsAt - Date.now()) / 86400000));
  const shares = RULES.market.prizeShares;
  box.append(line("Prize pot: " + p.pot + " Sparkles", "market-pot"));
  box.append(line("Every sale on the market puts " + RULES.market.feePercent + "% into the pot. On Monday the top 3 of the week share it: " +
    shares.join("%, ") + "%. Your points are your best score in each game this week, added up. " +
    (days <= 1 ? "This week ends today!" : "This week ends in " + days + " days."), "small"));

  const heading = document.createElement("h3");
  heading.textContent = "This week (you have " + p.myPoints + " points)";
  box.append(heading);
  if (p.leaders.length === 0) box.append(line("Nobody has played a game this week yet. Be the first!"));
  const list = document.createElement("ol");
  list.className = "leaderboard";
  p.leaders.forEach((x, i) => {
    const li = document.createElement("li");
    let text = x.name + ": " + x.points + " points";
    if (i < 3 && p.pot > 0) text += " (" + Math.floor(p.pot * shares[i] / 100) + " Sparkles now)";
    li.append(whoLine(text, x.card, ""));
    if (x.me) li.className = "me";
    list.append(li);
  });
  box.append(list);

  if (p.lastWinners.length) {
    const last = document.createElement("h3");
    last.textContent = "Last week's winners";
    box.append(last);
    for (const w of p.lastWinners) {
      box.append(line(w.place + ". " + (w.name || "someone") + ", " + w.points + " points, won " + w.sparkles + " Sparkles",
        w.me ? "market-history me" : "market-history"));
    }
  }
}

for (const b of document.querySelectorAll("#market-tabs button")) {
  b.onclick = () => {
    marketTab = b.dataset.tab;
    if (market) fillMarket();
  };
}
