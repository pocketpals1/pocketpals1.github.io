// Pawgram posts by players (a room photo, a caption from the list and/or a Pal sticker, no typing),
// townsfolk who like and comment on them, and townsfolk who gossip about Pawgram when you meet them.
// Player posts and player likes are in sql/042_pawgram.sql. The townsfolk part is made up here from
// the post id, so everyone sees the same comments on a post and nothing gets saved for it

const PAWGRAM_FOLK = {
  goose: {
    post: ["Hmph. Nice. Not as nice as my park.", "HONK. ...I liked it. Don't tell anyone.", "Is that grass? Are you standing on GRASS?"],
    seen: ["I saw your post. {what}. Hmph. It was alright.", "You posted again. I looked at it. Twice. HONK."],
    gossip: ["Everyone's always on their phones. ...I liked it too, fine.", "Hmph. I could post better. I just choose not to."],
  },
  otter: {
    post: ["What has four paws and the cutest photo? THIS post!", "Splashing a like on this one!", "Riddle: what gets more hearts the more you look? This!"],
    seen: ["Riddle me this: who posted {what}? YOU did! I gave it a heart.", "Your post! I showed it to the fish. They blew bubbles. That means yes."],
    gossip: ["I'd post more but my phone keeps falling in the lake.", "Riddle: what's small, cozy and on Pawgram? Everything, today!"],
  },
  lamb: {
    post: ["oh... it's so cute...", "*tiny heart*", "i liked it... quietly..."],
    seen: ["i saw your post... {what}... it was really nice...", "um... your post made me smile... that's all..."],
    gossip: ["i don't post much... i just look...", "everyone is so brave, posting things..."],
  },
  cashier: {
    post: ["Oh my WORD, look at that! I've told everyone in the queue about it!", "Lovely, lovely, LOVELY. Reminds me of my cousin's burrow, she has three rugs, you know, and...", "Shared it with the whole shop, dear!"],
    seen: ["Your post! {what}! I showed it to everyone at the till, and the delivery mole, and his auntie!", "Oh, I saw your post, dear, and I said to myself, that's a Pal who knows a cozy room when they see one!"],
    gossip: ["And THEN everyone started liking it, and I said, well, I saw it FIRST!", "Pawgram is better than the newspaper, dear. More pictures, fewer crosswords."],
  },
  rabbit: {
    post: ["Love it! Hang on, my oven... okay, love it!", "Sweet as a fresh bun!", "Liked it with flour on my paws. Sorry about the smudge!"],
    seen: ["I saw your post this morning! {what}! I nearly burnt the rolls looking at it.", "Your post was the sweetest thing on Pawgram! Well, after my cinnamon buns."],
    gossip: ["I posted my buns and they got more hearts than the buns of anyone ever. Probably.", "I scroll while the dough rises. Perfect timing, every time."],
  },
  ferret: {
    post: ["Ooh! I'd sell that in my shop! Not the Pal. The vibe.", "Shiny! Love it!", "Wrapped this post in a bow and gave it a heart!"],
    seen: ["Your post! {what}! I'm making a little card about it for the shop window.", "Saw your post! Very gift-worthy. Five bows out of five."],
    gossip: ["Everyone's posting their presents. I'm very proud. I wrapped half of them.", "I put a bow on my phone. Now Pawgram looks even better."],
  },
  bear: {
    post: ["Cozy... zzz... liked it.", "Looks like a good nap spot.", "Mmh. Lovely. Warm feelings."],
    seen: ["Mmh... I saw your post. {what}. Then I had a lovely nap.", "Your post... very cozy. I dreamed about it, I think."],
    gossip: ["I fall asleep scrolling. Wake up with my nose on a heart button. Everyone thinks I like everything. I do.", "Pawgram's nice. Slow pictures. Good for resting eyes."],
  },
  alpaca: {
    post: ["Darling, STUNNING. Ten out of ten.", "The colours! The drama! Iconic.", "This is giving cozy chic, darling."],
    seen: ["Darling, your post! {what}! Very on trend. I'd change the fur a little. Come by the salon.", "I saw your post and gasped. Gasped, darling."],
    gossip: ["Everyone on Pawgram needs a trim, darling. I'm just saying what we're all thinking.", "Fashion moves fast on Pawgram. Yesterday bows, today scarves."],
  },
  owl: {
    post: ["Lovely. Quietly lovely.", "A fine picture. Shh.", "Hoo. Very nice."],
    seen: ["(whispering) I saw your post. {what}. Very nicely done.", "(whispering) Your post is on the library notice board. I printed it. Shh."],
    gossip: ["(whispering) Pawgram is very loud. I read it with the sound off.", "(whispering) Someone posted in the library. With the FLASH on. Hoo."],
  },
  frog: {
    post: ["Royally approved.", "The Pond Queen likes this.", "A post worthy of the lily pad."],
    seen: ["We, the Pond Queen, have seen your post. {what}. Royally lovely.", "Your post was shown at the royal pond meeting. Three ribbits. That's the most."],
    gossip: ["Royal decree: more pond photos on Pawgram.", "We liked everything today. Being a queen is tiring."],
  },
  keeper: {
    post: ["Exquisite. Is that a lamp? Oh, I love a lamp.", "Très chic.", "Lovely glow in this one."],
    seen: ["Your post, darling. {what}. The lighting! Was there a lamp? There's always a lamp.", "I saw your post. I looked at it in the lamplight. Even better."],
    gossip: ["Everyone is wearing my scarves on Pawgram. As they should.", "I only follow posts with good lamps. It's a short list."],
  },
  doctor: {
    post: ["Very... healthy... looking... Pal.", "A fine... photo... I'll... like it.", "Good... posture..."],
    seen: ["I saw... your post... {what}... very nice. Took me a while... to scroll there.", "Your Pal... looked... very healthy... in your post."],
    gossip: ["Pawgram... is very... fast. I'm still on... yesterday.", "Everyone posts... so quickly... I just... finished liking... last week."],
  },
  hedgehog: {
    post: ["So festive! Love it!", "Spiky heart for this one!", "Cozy Christmas vibes!"],
    seen: ["Ooh, your post! {what}! I showed it at my stall.", "I saw your post! It needs more tinsel. Just a little."],
    gossip: ["Everyone's posting the Christmas market! I'm famous!", "Hot chestnuts are trending on Pawgram. Of course they are."],
  },
  badger: {
    post: ["Splendid! Jolly good post!", "Very merry indeed.", "Liked with gusto!"],
    seen: ["Your post, old chap! {what}! Jolly good!", "Saw your post. Splendid. Simply splendid."],
    gossip: ["The carousel's all over Pawgram this week. Jolly good.", "I've learnt to like things. It's the button with the heart, you see."],
  },
  reindeer: {
    post: ["Jingle jingle! Love it!", "Merry and bright!", "Hoof up for this one!"],
    seen: ["I saw your post! {what}! I jingled my bells.", "Your post made me do a little hoof dance."],
    gossip: ["Everyone's posting snow photos. Snow is my favourite!", "The wish tree is trending! Everyone's wishing."],
  },
};

const pawgram = { feed: null, loading: false };

function pawHash(s) {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// who could react to a post: townsfolk on the phone, and seasonal ones only if they were in town when it was posted,
// so the same post always keeps the same comments even after a season ends
function pawgramFolkIds(at) {
  const when = new Date(at || Date.now());
  return Object.keys(PAWGRAM_FOLK).filter(id => {
    if (!FOLK[id] || !FOLK_PHONE[id]) return false;
    const season = FOLK_PHONE[id].season;
    return !season || (typeof seasonOpen === "function" && seasonOpen(season, when));
  });
}

function folkHandle(id) {
  return "@" + FOLK[id].name.toLowerCase().replace(/[^a-z]/g, "");
}

// who in town likes and comments on a player post, and when. Your own posts get more love
function folkReactions(post) {
  const at = Number(post.at) || 0;
  const ids = pawgramFolkIds(at);
  if (!ids.length) return { likes: [], comments: [] };
  const seed = pawHash(post.id + ":" + at);
  const bits = n => seed >>> n;
  const order = ids.map(id => [pawHash(seed + ":" + id), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const nLikes = Math.min(order.length, (post.mine ? 3 : 1) + seed % 5);
  const nComments = Math.min(nLikes, post.mine ? 1 + bits(3) % 3 : bits(3) % 2);
  const likes = order.slice(0, nLikes).map((id, i) => ({ id, at: at + 20000 + i * (60000 + bits(i) % 120000) }));
  const comments = order.slice(0, nComments).map((id, i) => {
    const lines = PAWGRAM_FOLK[id].post;
    return { id, at: at + 45000 + i * (120000 + bits(i + 2) % 240000), text: lines[bits(i + 5) % lines.length] };
  });
  const now = Date.now();
  return { likes: likes.filter(x => x.at <= now), comments: comments.filter(x => x.at <= now && x.text) };
}

function captionWhat(post) {
  if (post.phrase && PHONE_PHRASES[post.phrase]) return "\"" + phraseText(post.phrase) + "\"";
  return post.photo ? "That photo of your room" : "That sticker";
}

// your posts are remembered in the phone settings, so townsfolk news shows up even with Pawgram closed
function rememberMyPosts(posts) {
  const look = phoneLook();
  look.myPosts = posts.filter(p => p.mine).slice(0, 5).map(p => ({ id: p.id, at: p.at, mine: true, phrase: p.phrase, photo: !!p.photo }));
  saveLook();
}

function myLatestPost() {
  const look = phoneLook();
  return (look.myPosts || []).find(p => Date.now() - p.at < 3 * 86400000) || null;
}

// new townsfolk comments on your posts since you last opened Pawgram
function pawgramNew() {
  const look = phoneLook();
  const seen = look.pawSeen || 0;
  let n = 0;
  for (const p of look.myPosts || []) n += folkReactions(p).comments.filter(c => c.at > seen).length;
  return n;
}

async function loadPawgram() {
  if (!backend.pawgramFeed || (needsAccount && needsAccount())) return [];
  const r = await backend.pawgramFeed();
  pawgram.feed = r.posts;
  rememberMyPosts(r.posts);
  return r.posts;
}

function timeAgo(at) {
  const m = Math.max(0, Math.floor((Date.now() - at) / 60000));
  if (m < 1) return "now";
  if (m < 60) return m + "m";
  const h = Math.floor(m / 60);
  return h < 24 ? h + "h" : Math.floor(h / 24) + "d";
}

function playerPostCard(post) {
  const card = pel("div", "phone-ad phone-player-post");
  const head = pel("div", "phone-post-head");
  const face = document.createElement("canvas");
  face.width = 32;
  face.height = 32;
  face.className = "phone-folk-face";
  if (post.card) drawProfilePicture(face, post.card);
  const name = post.card ? post.card.name : "Someone";
  head.append(face, pel("b", null, name), pel("small", null, timeAgo(post.at)));
  const more = phoneButton("...", () => postMenu(post), "light phone-more");
  more.title = "More";
  head.append(more);
  head.querySelector("b").onclick = () => post.card && showProfile(post.card);
  card.append(head);
  const pic = pel("div", "phone-post-pic");
  if (post.photo) {
    const img = pel("img", "phone-post-photo");
    img.alt = "A photo";
    (typeof post.photo === "string" ? Promise.resolve(post.photo) : phonePhotoUrl(post.photo)).then(url => {
      if (url) img.src = url;
      else img.replaceWith(pel("small", null, "(photo is gone)"));
    });
    img.onclick = () => bigPhoto(img.src);
    pic.append(img);
  }
  if (post.sticker && stickerValid(post.sticker)) {
    const s = stickerImg(post.sticker, post.photo ? 64 : 120);
    s.classList.add("calm");
    if (post.photo) s.classList.add("phone-post-sticker");
    pic.append(s);
  }
  card.append(pic);
  const folk = folkReactions(post);
  let likes = post.likes + folk.likes.length;
  let liked = post.liked;
  const heart = phoneButton("", async () => {
    try {
      const r = await backend.pawgramLike(post.id);
      post.likes = r.likes;
      post.liked = r.liked;
      liked = r.liked;
      likes = r.likes + folk.likes.length;
      if (liked) music.sfx("pop");
      paint();
    } catch (e) {
      toast(e.message);
    }
  }, "light phone-like");
  const paint = () => {
    heart.textContent = (liked ? "\u2665 " : "\u2661 ") + likes;
    heart.classList.toggle("liked", liked);
  };
  paint();
  card.append(heart);
  if (folk.likes.length) {
    const first = FOLK[folk.likes[0].id].name;
    card.append(pel("small", "phone-liked-by", "Liked by " + first + (likes > 1 ? " and " + (likes - 1) + " more" : "")));
  }
  if (post.phrase) {
    const cap = pel("p");
    cap.append(pel("b", null, name + " "), phraseText(post.phrase));
    card.append(cap);
  }
  for (const c of folk.comments) {
    const row = pel("div", "phone-comment");
    const av = document.createElement("canvas");
    av.width = 24;
    av.height = 24;
    av.getContext("2d").drawImage(folkAvatar(c.id), 0, 0);
    const words = pel("span");
    words.append(pel("b", null, folkHandle(c.id) + " "), c.text);
    row.append(av, words);
    card.append(row);
  }
  return card;
}

function postMenu(post) {
  if (post.mine) {
    phoneMenu("Your post", [["Delete it", () => {
      if (!confirm("Delete this post?")) return;
      phoneDo(() => backend.pawgramDelete(post.id)).then(r => {
        if (!r) return;
        pawgram.feed = r.posts;
        rememberMyPosts(r.posts);
        showApp("ads");
      });
    }]]);
    return;
  }
  const name = post.card ? post.card.name : "Someone";
  phoneMenu(name, [
    ["See profile", () => post.card && showProfile(post.card)],
    ["Ask to be friends", () => phoneDo(() => backend.phoneAskTown(post.id))],
    ["Block them", () => {
      if (!confirm("Block them? You won't see each other's posts and messages any more.")) return;
      phoneDo(() => backend.phoneBlockTown(post.id)).then(r => r && showApp("ads"));
    }],
    ["Report this post", () => phoneDo(() => backend.phoneReport(post.id))],
  ]);
}

// ---------- making a post ----------

function drawNewPost(screen) {
  appHeader(screen, "New post", "ads");
  phone.chatWith = "post";
  const body = pel("div", "phone-body phone-feed");
  body.id = "phone-messages";
  body.append(pel("p", "phone-note", "Everyone in town can see your post. Pick a room photo, a sticker, or both, and some words if you like."));
  const preview = pel("div", "phone-ad phone-player-post");
  preview.id = "phone-post-preview";
  body.append(preview);
  screen.append(body);
  screen.append(composer());
  const send = $("phone-send");
  if (send) send.textContent = "Post";
  phone.wordGroup = "post";
  phone.draft = { phrase: phone.draft.phrase, sticker: phone.draft.sticker, photo: phone.draft.photo };
  fillDraft();
}

function fillPostPreview() {
  const box = $("phone-post-preview");
  if (!box) return;
  const { phrase, sticker, photo } = phone.draft;
  const card = playerPostCard({ id: 0, at: Date.now() + 1e12, mine: true, phrase, sticker, photo, likes: 0, liked: false, card: myPhoneCard() });
  card.id = "phone-post-preview";
  card.querySelectorAll(".phone-like, .phone-more").forEach(b => b.remove());
  box.replaceWith(card);
}

async function sendPost() {
  const { phrase, sticker, photo } = phone.draft;
  if (!photo && !sticker) return toast("Pick a photo or a sticker for your post");
  const r = await phoneDo(() => backend.pawgramPost(photo, phrase, sticker));
  if (!r) return;
  phone.draft = { phrase: null, sticker: null, photo: null };
  pawgram.feed = r.posts;
  rememberMyPosts(r.posts);
  music.sfx("chime");
  toast("Posted! Let's see who likes it");
  showApp("ads");
}

// ---------- townsfolk talk about Pawgram in town ----------

function pawgramGossip(id) {
  const me = PAWGRAM_FOLK[id];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const mine = myLatestPost();
  const options = [];
  if (mine) options.push(() => [{ v: pick(me.seen).replace("{what}", captionWhat(mine)) }]);
  const others = pawgramPosts().filter(p => FOLK[p.by] && p.by !== id && !p.title && folkInSeason(p.by));
  if (others.length) options.push(() => {
    const p = pick(others);
    return [{ v: "Did you see " + FOLK[p.by].name + "'s post on Pawgram? \"" + p.text + "\"" }, { v: pick(me.gossip) }];
  });
  const hot = (pawgram.feed || []).filter(p => !p.mine && p.card).sort((a, b) => (b.likes + folkReactions(b).likes.length) - (a.likes + folkReactions(a).likes.length))[0];
  if (hot) options.push(() => {
    const n = hot.likes + folkReactions(hot).likes.length;
    return [{ v: "Everyone's liking " + hot.card.name + "'s post on Pawgram" + (n > 1 ? ", " + n + " hearts!" : "!") + (hot.phrase ? " \"" + phraseText(hot.phrase) + "\"" : "") }, { v: pick(me.gossip) }];
  });
  const shops = pawgramPosts().filter(p => p.title && FOLK[p.by] && p.by !== id && folkInSeason(p.by));
  if (shops.length) options.push(() => {
    const p = pick(shops);
    return [{ v: FOLK[p.by].name + " posted about \"" + p.title + "\" on Pawgram." }, { v: pick(me.gossip) }];
  });
  if (!options.length) return [{ v: pick(me.gossip) }];
  return (mine && Math.random() < 0.5 ? options[0] : pick(options))();
}

// a Pawgram topic for everyone in town, and now and then they bring up your post themselves
for (const id of Object.keys(PAWGRAM_FOLK)) {
  if (FOLK[id] && FOLK[id].topics) FOLK[id].topics.push({ ask: "Seen anything fun on Pawgram?", lines: () => pawgramGossip(id) });
}

if (typeof talkToFolk === "function") {
  const talkBeforePawgram = talkToFolk;
  talkToFolk = async function (id) {
    const r = await talkBeforePawgram(id);
    const mine = myLatestPost();
    if (!mine || !PAWGRAM_FOLK[id] || typeof talk === "undefined" || !talk || !talk.folk || talk.id !== id) return r;
    const look = phoneLook();
    look.gossiped = look.gossiped || {};
    if (look.gossiped[id] === mine.id || Math.random() > 0.5) return r;
    const at = talk.lines.findIndex((l, i) => i > talk.step && (l.menu || l.end));
    if (at < 0 || talk.lines.slice(0, at).some(l => l.ask)) return r;
    look.gossiped[id] = mine.id;
    saveLook();
    talk.lines.splice(at, 0, { v: PAWGRAM_FOLK[id].seen[Math.floor(Math.random() * 2)].replace("{what}", captionWhat(mine)) });
    return r;
  };
}
