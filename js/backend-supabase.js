// Talks to Supabase with plain fetch, no supabase-js library.
// Sign in uses Supabase Auth, everything else calls SQL functions from sql/001_schema.sql

const SESSION_KEY = "pocket-pals-session";

class SupabaseBackend {
  constructor(url, anonKey) {
    this.url = url.replace(/\/$/, "");
    this.anonKey = anonKey;
    this.session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  }

  needsSignIn() { return !this.session; }

  keepSession(data) {
    this.session = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + data.expires_in * 1000,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(this.session));
  }

  async auth(path, body) {
    const res = await fetch(this.url + "/auth/v1/" + path, {
      method: "POST",
      headers: { apikey: this.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || data.error_description || data.message || "Sign in failed");
    return data;
  }

  async signUp(email, password) {
    const data = await this.auth("signup", { email, password });
    if (!data.access_token) {
      throw new Error("Account made! Check your email to confirm it, then sign in.");
    }
    this.keepSession(data);
  }

  async signIn(email, password) {
    this.keepSession(await this.auth("token?grant_type=password", { email, password }));
  }

  async signOut() {
    this.session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  async freshToken() {
    if (Date.now() > this.session.expiresAt - 60000) {
      try {
        this.keepSession(await this.auth("token?grant_type=refresh_token", {
          refresh_token: this.session.refreshToken,
        }));
      } catch (e) {
        await this.signOut();
        throw new Error("Please sign in again");
      }
    }
    return this.session.accessToken;
  }

  // calls a SQL function, for example rpc("care", { action: "feed" })
  async rpc(name, args = {}) {
    const token = await this.freshToken();
    const res = await fetch(this.url + "/rest/v1/rpc/" + name, {
      method: "POST",
      headers: {
        apikey: this.anonKey,
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data;
  }

  getState() { return this.rpc("get_state"); }

  hiddenGuides() { return this.rpc("hidden_guides"); }
  setGuideHidden(guide, hide) { return this.rpc("set_guide_hidden", { guide, hide }); }

  createPal(playerName, palName, skinId) {
    return this.rpc("create_pal", { player: playerName, pal: palName, skin: skinId });
  }

  care(action, soap = null) { return this.rpc("care", { action, soap }); }

  feed(food) { return this.rpc("feed", { food }); }
  plant(i, seedId) { return this.rpc("plant", { plot_no: i, seed_id: seedId }); }
  water(i) { return this.rpc("water", { plot_no: i }); }
  outside(kind) { return this.rpc("outside", { activity: kind }); }
  chatWith(who) { return this.rpc("chat_with", { folk: who }); }
  townErrands() { return this.rpc("town_errands"); }
  errandStep(id, step) { return this.rpc("errand_step", { errand_id: id, step }); }
  surpriseCaught(id) { return this.rpc("surprise_caught", { surprise: id }); }
  warmUp(source) { return this.rpc("warm_up", { source }); }
  shopFood(food, count) { return this.rpc("shop_food", { food, count }); }
  shopItem(item) { return this.rpc("shop_item", { item }); }
  setProfile(avatar, frame, title, motto) { return this.rpc("set_profile", { avatar, frame, title, motto }); }
  drinkPotion(id) { return this.rpc("drink_potion", { potion: id }); }
  harvest(i) { return this.rpc("harvest", { plot_no: i }); }

  buyFood(food, count) { return this.rpc("buy_food", { food, amount: count }); }

  setBook(cover, bookmark) { return this.rpc("set_book", { cover, bookmark }); }

  checkVisitors(night) { return this.rpc("check_visitors", { night: !!night }); }

  greetVisitor(id) { return this.rpc("greet_visitor", { visitor: id }); }
  endChat(id, answer, lines) { return this.rpc("end_chat", { visitor: id, answer, lines }); }
  visitorLog(id) { return this.rpc("visitor_log", { visitor: id }); }

  finishGame(game, score, level = 1) { return this.rpc("finish_game", { game, score: Math.floor(score), level }); }

  buyDye(color, style) { return this.rpc("buy_dye", { color, style }); }
  washOutDye() { return this.rpc("wash_out_dye"); }
  schoolLesson(trick) { return this.rpc("school_lesson", { trick }); }
  islandClear(part) { return this.rpc("island_clear", { part }); }
  islandFind(part) { return this.rpc("island_find", { part }); }
  setSkin(skinId) { return this.rpc("set_skin", { skin: skinId }); }

  setLayout(roomId, positions) {
    return this.rpc("set_layout", { room: roomId, positions });
  }
  setDecor(roomId, wall, floor, spots, curtain = "none") {
    return this.rpc("set_decor", { room: roomId, wall, floor, spots, curtain });
  }

  buyItem(itemId) { return this.rpc("buy_item", { item: itemId }); }

  wearItem(itemId) { return this.rpc("wear_item", { item: itemId }); }

  takeOff(slot) { return this.rpc("take_off", { slot }); }

  claimDailyGift() { return this.rpc("claim_daily_gift"); }

  quests() { return this.rpc("quests"); }
  wish() { return this.rpc("pal_wish"); }
  grantWish() { return this.rpc("grant_wish"); }
  skipWish() { return this.rpc("skip_wish"); }
  townBook() { return this.rpc("town_book"); }
  helpTown(place) { return this.rpc("help_town", { place_id: place }); }
  townSecrets() { return this.rpc("town_secrets"); }
  findSecret(id) { return this.rpc("find_secret", { secret_id: id }); }
  claimQuests() { return this.rpc("claim_quests"); }
  bigGoal() { return this.rpc("big_goal"); }
  claimGoal() { return this.rpc("claim_goal"); }

  redeemCode(text) { return this.rpc("redeem_code", { code: cleanCode(text) }); }

  marketView() { return this.rpc("market_view"); }

  // the phone, sql/037_phone.sql
  phoneView() { return this.rpc("phone_view"); }
  sendGift(folk, food) { return this.rpc("send_gift", { folk, food }); }
  phoneUnread() { return this.rpc("phone_unread"); }
  phoneChat(code) { return this.rpc("phone_chat", { friend: code }); }
  phoneTown() { return this.rpc("phone_town"); }
  phoneAsk(code) { return this.rpc("phone_ask", { code }); }
  phoneAskTown(id) { return this.rpc("phone_ask_town", { message: id }); }
  phoneAnswer(code, yes) { return this.rpc("phone_answer", { code, yes }); }
  phoneUnfriend(code) { return this.rpc("phone_unfriend", { code }); }
  phoneBlock(code) { return this.rpc("phone_block", { code }); }
  phoneBlockTown(id) { return this.rpc("phone_block_town", { message: id }); }
  phoneUnblock(code) { return this.rpc("phone_unblock", { code }); }
  phoneSend(code, phrase, sticker, photo) { return this.rpc("phone_send", { friend: code, phrase, sticker, photo }); }
  phonePhoto(id) { return this.rpc("phone_photo", { id }); }
  phoneReport(id) { return this.rpc("phone_report", { message: id }); }
  // Pawgram posts, sql/042_pawgram.sql
  pawgramFeed() { return this.rpc("pawgram_feed"); }
  pawgramPost(photo, phrase, sticker) { return this.rpc("pawgram_post", { photo, phrase, sticker }); }
  pawgramLike(id) { return this.rpc("pawgram_like", { post: id }); }
  pawgramDelete(id) { return this.rpc("pawgram_delete", { post: id }); }

  // price for Sparkles, or want = { kind, id } for a swap
  marketList(thing, price, want) {
    return this.rpc("market_list", {
      what_kind: thing.kind, what: thing.id,
      ask_price: want ? null : price,
      swap_kind: want ? want.kind : null, swap_for: want ? want.id : null,
    });
  }

  marketCancel(id) { return this.rpc("market_cancel", { listing: id }); }

  marketBuy(id) { return this.rpc("market_buy", { listing: id }); }

  marketSwap(id) { return this.rpc("market_swap", { listing: id }); }
}
