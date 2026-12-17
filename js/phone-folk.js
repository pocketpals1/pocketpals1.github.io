// The townsfolk on your phone. They text you now and then in their own way and answer
// when you send them something. All of it lives in this browser (like the photo album),
// nothing goes to the database, so they can talk in whole sentences.
// Who's in your chats: Mrs. Burrow and Barley from the start, then everyone you chatted
// with in town and everyone who sent you on an errand. The Christmas ones only in season.

const FOLK_PHONE = {
  goose: {
    fav: "bread", favThanks: ["...Bread. For the ducks? No. For ME. HONK. Thank you."], thanks: ["Hmph. A present. Fine. Thank you. Don't make it a habit."],
    texts: [
      "HONK. Someone left a sandwich on MY bench. Was it you.",
      "The ducks are being loud again. I am not. I am never loud. HONK.",
      "Fine. You can come to the park today. I suppose.",
      "Don't step on the grass. I can see you. I can always see you.",
    ],
    hi: ["What.", "HONK. Hello. Happy now?", "Oh. It's you."],
    sad: ["Hmph. Come sit on the bench. Don't tell anyone I said that."],
    pal: ["Your Pal is... acceptable. Good fur.", "It's alright. For a Pal."],
    play: ["Play? I'm WORKING. ...Maybe later."],
    other: ["Hmph.", "If you say so.", "HONK."],
    bye: ["Good. Bye. HONK.", "Finally. I mean. Bye."],
    sticker: ["What is THAT supposed to mean.", "Stop sending me little pictures. ...That one's cute."],
    photo: ["Is that a bench in the back? Nice bench."],
  },
  otter: {
    fav: "fish", favThanks: ["A FISH! For me?! Best. Friend. Ever!"], thanks: ["A present! Riddle: what do you call a happy otter? Me, right now!"],
    texts: [
      "Riddle time! What has hands but can't clap? Answer: a clock! Hah!",
      "The lake is super sparkly today, come row with me!",
      "What gets wetter the more it dries? A towel! I'm on a roll!",
      "I found a really flat stone. Best day ever.",
    ],
    hi: ["Ahoy! Riddle for you: what goes up but never comes down? Your age!", "Heyo! Splash!"],
    sad: ["Aww. Here's a riddle to cheer you up: what's orange and sounds like a parrot? A carrot!"],
    pal: ["Your Pal would be a great rower!", "Cute Pal! Does it like riddles?"],
    play: ["Yes yes yes! Boat race at the lake!", "Last one to the lake is a soggy biscuit!"],
    other: ["Hah! Good one.", "Splash!", "Riddle me that!"],
    bye: ["Bye bye! Keep your paddles wet!", "See you at the lake!"],
    sticker: ["HAH! I love that one!", "Is that a riddle? I don't get it. I love it."],
    photo: ["Ooh nice! Not as nice as the lake, but nice!"],
  },
  lamb: {
    fav: "berries", favThanks: ["...berries... for me...? (very happy whisper)"], thanks: ["...a present... thank you... (blushes)"],
    texts: [
      "...hi... (just wanted to say hi)",
      "...the daisies are open today... (whisper)",
      "...um... is it okay if i text you...?",
      "...i saw a butterfly. it was yellow...",
    ],
    hi: ["...hi... :)", "...oh! hi..."],
    sad: ["...you can sit in the meadow with me... it's quiet here..."],
    pal: ["...your pal is so soft looking...", "...cute..."],
    play: ["...maybe we can look at clouds... quietly..."],
    other: ["...okay...", "...mhm...", "...(nods)..."],
    bye: ["...bye... (waves a tiny bit)", "...see you..."],
    sticker: ["...eep! that one's loud... but cute..."],
    photo: ["...oh, pretty..."],
  },
  cashier: {
    fav: "cookie", favThanks: ["A cookie! For ME! Oh I must tell the till! And the mittens!"], thanks: ["Oh a present, dear! You shouldn't have! Well, you should. Thank you!"],
    many: true,
    texts: [
      "Hello dear! Guess what! Apples are on special! Well, not today. But they WERE!",
      "Oh you won't believe it, the till went BEEP three times in a row! Three!",
      "Did I tell you about my seventeen mittens? I'll tell you again!",
      "Bananas came in this morning! Lovely yellow ones! Not too green! Not too spotty!",
    ],
    hi: ["Hello hello dear!", "Oh! It's my favourite customer!", "Hello! I was just about to text you! Well, I wasn't, but I am now!"],
    sad: ["Oh no, dear! Come by the shop and have a biscuit. Two biscuits!", "Chin up, sweetie!"],
    pal: ["What a lovely Pal! Is it eating enough? Bring it to the shop!", "Your Pal is SO cute!"],
    play: ["I'd love to but the till needs me! It gets lonely!", "Oh, games! In my day we played Count the Carrots!"],
    other: ["Oh yes dear!", "Isn't it!", "You're SO right!", "Mhm mhm mhm!"],
    bye: ["Bye dear! Wait, one more thing! No, I forgot. Bye!", "Toodle-oo!"],
    sticker: ["Ha! I showed that to the till!", "Oh how sweet! I'll stick it on the fridge!"],
    photo: ["Oh, look at that! I'm putting it next to the till!"],
    more: ["And another thing!", "Oh and the milk is fresh today!", "Anyway, where was I?", "Did I mention the mittens?"],
  },
  rabbit: {
    fav: "carrot", favThanks: ["A carrot! I'll bake it into the best carrot cake ever!"], thanks: ["Ooh, a parcel! Thank you, it smells lovely!"],
    oven: true,
    texts: [
      "Fresh buns are out! Come quick before they're gone!",
      "I made a cake shaped like a carrot. It's a carrot cake. Get it?",
      "Flour everywhere again. Even on my ears.",
      "Today's free sample is a secret! Come guess!",
    ],
    hi: ["Hi hi! Flour paws, sorry!", "Hello from the bakery!"],
    sad: ["Oh no! A warm bun fixes most things. Come by!"],
    pal: ["Your Pal looks like it needs a cinnamon bun!", "So cute! I could make a cookie that looks like it!"],
    play: ["After I finish this batch! Maybe!"],
    other: ["Yummy!", "Haha yes!", "Mmm!"],
    bye: ["Bye! Smell you later! Like bread!"],
    sticker: ["Haha! I'm making a cookie like that!"],
    photo: ["Lovely! Is that a crumb? I hope it's a crumb."],
  },
  ferret: {
    fav: "candy", favThanks: ["CANDY!! I'm wrapping it again so I can open it twice!!"], thanks: ["A present!! For ME!! I don't even need to wrap it!!"],
    texts: [
      "I wrapped 40 presents today!! My paws are tired but happy!!",
      "I made a bow so big it fell over!!",
      "do you like red ribbon or gold ribbon?? i can't decide!!",
      "I tied a bow on a pigeon. It was very polite about it!!",
    ],
    hi: ["HI!! hi. sorry. hi!!", "Oh hi!! I'm wrapping!!"],
    sad: ["Oh no!! Here's a bow for you!! (tiny bow emoji, I don't have emojis)"],
    pal: ["Your Pal needs a bow!! Every Pal needs a bow!!"],
    play: ["Yes!! Can we play wrapping?? It's a game I invented!!"],
    other: ["Yes yes!!", "Ooh!!", "!!"],
    bye: ["Bye!! *ties a bow on the goodbye*"],
    sticker: ["!!!!! I love it!!"],
    photo: ["SO NICE!! Can I wrap it??"],
  },
  bear: {
    fav: "pancake", favThanks: ["Pancakes... my favourite... thank you, friend. Zzz... happy zzz."], thanks: ["A present? For old Barley? That's... very kind. Thank you."],
    sleepy: true,
    texts: [
      "Cocoa's warm... come by... zzz",
      "I baked a pie and then I took a little nap. The pie is fine. Mostly.",
      "Quiet day at the café. Very cozy. Very... zzz",
      "Marshmallows came in. Big ones.",
    ],
    hi: ["Oh... hello there, friend.", "Mmh? Oh, hi! I was just resting my eyes."],
    sad: ["Come have a cocoa, friend. Cocoa helps."],
    pal: ["Cozy looking Pal. Good for napping."],
    play: ["A slow game maybe. Like... sitting."],
    other: ["Mm.", "Yes... yes...", "Cozy."],
    bye: ["Bye bye... zzz"],
    sticker: ["Heh. Cute. Zzz."],
    photo: ["Nice and cozy. I like it."],
  },
  alpaca: {
    fav: "milk", favThanks: ["Milk! Darling, good for the fur! You know me SO well."], thanks: ["A gift! How chic of you, darling!"],
    texts: [
      "Darling! Fur fashion tip of the day: fluff it UP!",
      "Pink streaks are SO in this week. Just saying.",
      "I had a dream about a giant hair dryer. It was beautiful.",
      "Style check! What's your Pal wearing today??",
    ],
    hi: ["Darling! Hello!", "Hi gorgeous!"],
    sad: ["Oh darling. A good brush makes everything better. Come to the salon."],
    pal: ["That fur! That style! Ten out of ten!", "Gorgeous Pal. Needs a bow. Maybe two."],
    play: ["A fashion show! Yes!", "Only if there's a catwalk!"],
    other: ["Fabulous!", "Love it!", "So chic!"],
    bye: ["Ciao darling!", "Stay fluffy!"],
    sticker: ["Iconic. Truly iconic."],
    photo: ["Love the lighting! Very you."],
  },
  owl: {
    fav: "cheese", favThanks: ["cheese. how thoughtful. thank you. (quietly delighted)"], thanks: ["a parcel. thank you. no noise when you open it, i know."],
    texts: [
      "shh. new books came in. come read. quietly.",
      "someone returned a book with jam on it. i am not angry. i am disappointed.",
      "a reminder: libraries are for whispering. phones too.",
      "i read seven chapters last night. owls don't sleep much.",
    ],
    hi: ["shh... hello.", "hello. (whispering)"],
    sad: ["a good story helps. come to the story corner. bring tissues."],
    pal: ["your pal looks like a reader. good."],
    play: ["shh. quiet games only."],
    other: ["mm.", "indeed.", "quite."],
    bye: ["goodbye. return your books."],
    sticker: ["that sticker is very loud. shh."],
    photo: ["lovely. please don't take photos in the library though."],
  },
  frog: {
    fav: "cookie", favThanks: ["One is delighted. A royal cookie! One thanks you."], thanks: ["One accepts your gift. One is most grateful. Ribbit."],
    royal: true,
    texts: [
      "One has decided to have a lovely day. One recommends it.",
      "The lily pad is especially green today. As is One.",
      "One requests a visit. A proper one. With a bow.",
      "A fly flew past One. One let it go. One is very kind.",
    ],
    hi: ["One accepts your greeting.", "Ah. A visitor. One is pleased."],
    sad: ["One sends royal comfort. Ribbit."],
    pal: ["Your Pal may approach the lily pad.", "One finds your Pal delightful."],
    play: ["One will allow one game. A royal one."],
    other: ["Indeed.", "One agrees.", "Very well."],
    bye: ["You may leave. Ribbit.", "Farewell, loyal friend."],
    sticker: ["One finds this picture amusing."],
    photo: ["One shall hang it in the royal pond."],
  },
  keeper: {
    fav: "yogurt", favThanks: ["Yogurt! I'll eat it under my favourite lamp. Merci!"], thanks: ["A gift! How lovely. It goes with the lamp."],
    lamp: true,
    texts: [
      "New velvet came in. So soft. Like a lamp. Oh, I love lamps.",
      "The boutique window is ready! It has a lamp in it.",
      "Fashion is like a lamp. You have to turn it on.",
      "Did you know silk glows in lamplight? It does.",
    ],
    hi: ["Bonsoir! ...oh, a lamp.", "Hello, dear. Sorry, I was looking at a lamp."],
    sad: ["Oh, my dear. Come try on a hat. Under the nice lamp."],
    pal: ["Your Pal would look marvellous in velvet."],
    play: ["Only if it's near a lamp."],
    other: ["Mmm, yes.", "Oh, exactly.", "Quite right... lamp."],
    bye: ["Au revoir! Mind the lamps."],
    sticker: ["Charming! Is that a lamp in the back? No? Oh."],
    photo: ["Gorgeous. The light in it! Was there a lamp?"],
  },
  doctor: {
    fav: "apple", favThanks: ["An apple... a day... keeps... me... happy. Thank you."], thanks: ["A present... how... kind. Thank you."],
    slow: true,
    texts: [
      "Hello... remember... to drink... water.",
      "Lots of sneezing today... tissues... everywhere.",
      "Your Pal... is due... for a checkup... soon... maybe.",
      "Slow... and steady... is how I text.",
    ],
    hi: ["Hello... there... young one.", "Ah... hello."],
    sad: ["Rest... and a warm drink... doctor's orders."],
    pal: ["Healthy... looking... Pal. Good."],
    play: ["A slow... game... perhaps."],
    other: ["Mm... hm.", "Yes... quite."],
    bye: ["Goodbye... take care... of yourself."],
    sticker: ["Ha... ha... ha."],
    photo: ["Very... nice... picture."],
  },
  hedgehog: {
    fav: "cookie", favThanks: ["A Christmas cookie! Merry merry thank you!"], thanks: ["A present! It's like Christmas! It IS Christmas!"],
    season: "christmas",
    texts: [
      "Hot chestnuts! Hot chestnuts! Come to the market!",
      "It snowed on my prickles. I'm a snowball now.",
      "The big tree is lit up tonight! Come see!",
    ],
    hi: ["Merry hello!", "Hi hi! Mind my prickles!"],
    sad: ["Have a hot chestnut, it's free for you!"],
    pal: ["Your Pal needs a little Christmas scarf!"],
    play: ["Snowball fight! You throw, I roll!"],
    other: ["Jolly good!", "Ho ho!"],
    bye: ["Merry bye!"],
    sticker: ["Ha! Festive!"],
    photo: ["How cozy! Merry merry!"],
  },
  badger: {
    fav: "bread", favThanks: ["Bread! I'll make gingerbread... bread! Thank you!"], thanks: ["A gift for my stall! Thank you kindly!"],
    season: "christmas",
    texts: [
      "Painted 30 baubles today. One looks like you!",
      "The wish tree is full of lovely wishes. Have you hung yours?",
      "Gingerbread pals are fresh! The icing is still wet!",
    ],
    hi: ["Hello there!", "Season's greetings!"],
    sad: ["Hang a wish on the wish tree. It helps."],
    pal: ["I'll paint your Pal on a bauble!"],
    play: ["Decorate a gingerbread with me!"],
    other: ["Splendid!", "Lovely!"],
    bye: ["Cheerio!"],
    sticker: ["I'll paint that on a bauble!"],
    photo: ["Lovely! Going on the stall wall!"],
  },
  reindeer: {
    fav: "carrot", favThanks: ["A CARROT! Reindeer fuel! Wheee, thank you!"], thanks: ["Presents! Jingle jingle, thank you!"],
    season: "christmas",
    texts: [
      "The carousel is spinning! Wheee!",
      "I'm practising for the big night. Running in circles counts.",
      "Snowman building contest! I'm winning! I'm the only one!",
    ],
    hi: ["Jingle hi!", "Hiya!"],
    sad: ["Come ride the carousel, it makes everyone smile!"],
    pal: ["Your Pal could pull a sleigh!"],
    play: ["Carousel race!"],
    other: ["Wheee!", "Yes yes!"],
    bye: ["Jingle bye!"],
    sticker: ["Wheee! Love it!"],
    photo: ["Snowy! Nice!"],
  },
};

const FOLK_PHONE_START = ["cashier", "bear"];
const FOLK_KEEP = 40;

function folkStoreKey() {
  return "pocket-pals-folk-chat-" + (typeof albumOwner === "function" ? albumOwner() : "local");
}

function folkStore() {
  if (phone.folk && phone.folkKey === folkStoreKey()) return phone.folk;
  let s = null;
  try { s = JSON.parse(localStorage.getItem(folkStoreKey()) || "null"); } catch (e) {}
  phone.folk = s || { met: [], chats: {}, read: {}, day: 0, nextId: 1 };
  phone.folkKey = folkStoreKey();
  return phone.folk;
}

function saveFolk() {
  try {
    localStorage.setItem(folkStoreKey(), JSON.stringify(phone.folk));
  } catch (e) {
    for (const list of Object.values(phone.folk.chats)) for (const m of list) m.photo = null;
    try { localStorage.setItem(folkStoreKey(), JSON.stringify(phone.folk)); } catch (e2) {}
  }
}

function folkInSeason(id) {
  const season = FOLK_PHONE[id] && FOLK_PHONE[id].season;
  return !season || (typeof seasonOpen === "function" && seasonOpen(season));
}

// who's in your chats
function folkContacts() {
  const s = folkStore();
  const ids = new Set(FOLK_PHONE_START);
  for (const id of s.met) ids.add(id);
  if (typeof folkErrands !== "undefined" && folkErrands && typeof FOLK_ERRANDS !== "undefined") {
    for (const e of FOLK_ERRANDS) if (folkErrands[e.id]) ids.add(e.from);
  }
  for (const id of Object.keys(s.chats)) ids.add(id);
  return [...ids].filter(id => FOLK[id] && FOLK_PHONE[id] && folkInSeason(id));
}

function folkTextPick(list, seed) {
  return list[Math.abs(Math.floor(seed)) % list.length];
}

// a little picture of them: their own place, cut out around the face
const folkAvatars = {};
function folkAvatar(id) {
  if (folkAvatars[id]) return folkAvatars[id];
  const f = FOLK[id];
  const out = document.createElement("canvas");
  out.width = 24;
  out.height = 24;
  try {
    const big = document.createElement("canvas");
    big.width = 128;
    big.height = 72;
    const g = big.getContext("2d");
    const layers = PLACE_DRAW[f.room];
    layers[0](g);
    if (layers[1]) layers[1](g);
    out.getContext("2d").drawImage(big, f.face.x, f.face.y, 24, 24, 0, 0, 24, 24);
  } catch (e) {
    px(out.getContext("2d"), 0, 0, 24, 24, "#6e4e30");
  }
  folkAvatars[id] = out;
  return out;
}

function folkPush(id, msg) {
  const s = folkStore();
  const list = s.chats[id] || (s.chats[id] = []);
  msg.id = s.nextId++;
  list.push(msg);
  if (list.length > FOLK_KEEP) list.splice(0, list.length - FOLK_KEEP);
}

// a few of them text you every day, at their own times
function folkDailyTexts() {
  const s = folkStore();
  const day = Math.floor(Date.now() / 86400000);
  if (s.day === day) return;
  const first = !s.day;
  s.day = day;
  const contacts = folkContacts();
  if (!contacts.length) return;
  const start = day * 86400000;
  const count = first ? 1 : Math.min(contacts.length, 2 + (day % 2));
  for (let i = 0; i < count; i++) {
    const id = contacts[(day * 7 + i * 5) % contacts.length];
    const f = FOLK_PHONE[id];
    // first time: right away. Then spread over the day, from 7 in the morning
    const at = first ? Date.now() - 60000 : start + (7 + ((day * 13 + i * 5) % 14)) * 3600000 + ((day + i) % 50) * 60000;
    folkPush(id, { mine: false, text: folkTextPick(f.texts, day + i), at });
    if (f.many) folkPush(id, { mine: false, text: folkTextPick(f.more, day + i), at: at + 20000 });
  }
  saveFolk();
}

function folkUnread(id) {
  const s = folkStore();
  const read = s.read[id] || 0;
  return (s.chats[id] || []).filter(m => !m.mine && m.at > read && m.at <= Date.now()).length;
}

function folkUnreadAll() {
  folkDailyTexts();
  return folkContacts().reduce((n, id) => n + folkUnread(id), 0);
}

function folkLast(id) {
  const list = (folkStore().chats[id] || []).filter(m => m.at <= Date.now());
  return list[list.length - 1] || null;
}

function folkCard(id) {
  return { name: FOLK[id].name, petName: FOLK[id].job };
}

function folkChatView(id) {
  const s = folkStore();
  s.read[id] = Date.now();
  saveFolk();
  const messages = (s.chats[id] || []).filter(m => m.at <= Date.now());
  return { folk: id, friend: { code: "folk:" + id, card: folkCard(id) }, messages: JSON.parse(JSON.stringify(messages)) };
}

// what kind of thing you said, from the phrase groups in js/phone-words.js
function folkTopic(phrase, sticker, photo) {
  if (photo) return "photo";
  if (!phrase) return "sticker";
  if ([9, 10, 14, 15].includes(phrase)) return "sad";
  const group = PHONE_PHRASES[phrase].group;
  return { hi: "hi", pal: "pal", play: "play", bye: "bye" }[group] || "other";
}

function folkSend(id, phrase, sticker, photo) {
  const f = FOLK_PHONE[id];
  const now = Date.now();
  folkPush(id, { mine: true, phrase, sticker, photo, at: now });
  const topic = folkTopic(phrase, sticker, photo);
  const line = folkTextPick(f[topic] || f.other, now / 1000);
  let at = now + 1500 + Math.random() * 2000;
  const say = (text, delay = 0) => folkPush(id, { mine: false, text, at: at + delay });
  if (f.slow) {
    say("...", 0);
    say(line, 9000);
  } else if (f.sleepy && Math.random() < 0.35) {
    say("zzz...", 0);
    say("Oh! Sorry. I nodded off. " + line, 7000);
  } else if (f.oven && Math.random() < 0.35) {
    say("OH the oven! One sec!", 0);
    say("Phew, saved the buns. " + line, 8000);
  } else if (f.lamp && Math.random() < 0.3) {
    say("Oh, look at that lamp...", 0);
    say("Sorry! " + line, 5000);
  } else if (f.royal && topic === "hi" && Math.random() < 0.4) {
    say("A proper greeting has a bow in it. One will forgive you this time.", 0);
    say(line, 3000);
  } else {
    say(line, 0);
  }
  if (f.many) {
    say(folkTextPick(f.more, now), 2500);
    if (Math.random() < 0.6) say(folkTextPick(f.more, now + 1), 5000);
  }
  // sometimes a sticker back, in the colours of your own Pal
  if (topic === "sticker" || Math.random() < 0.25) {
    const moods = id === "goose" ? ["angry", "cool"] : f.slow || f.sleepy ? ["sleepy", "happy"] : ["happy", "love", "laugh", "party", "wow"];
    folkPush(id, { mine: false, sticker: state.pet.skin + ":" + folkTextPick(moods, now / 7), at: at + 1200 });
  }
  saveFolk();
  return folkChatView(id);
}

// chatting with someone in town puts them in your phone
if (typeof talkToFolk === "function") {
  const talkInTown = talkToFolk;
  talkToFolk = function (id) {
    const s = folkStore();
    if (FOLK_PHONE[id] && !s.met.includes(id)) {
      s.met.push(id);
      saveFolk();
    }
    return talkInTown.apply(this, arguments);
  };
}

// a present from Paw Express: they say thank you when it arrives, a bit later
function folkGotGift(id, food) {
  const f = FOLK_PHONE[id];
  const s = folkStore();
  if (!s.met.includes(id) && !FOLK_PHONE_START.includes(id)) s.met.push(id);
  const at = Date.now() + 45000;
  const fav = food === f.fav;
  folkPush(id, { mine: true, text: "(sent a present: " + food + ")", at: Date.now() });
  folkPush(id, { mine: false, text: folkTextPick(fav ? f.favThanks : f.thanks, Date.now()), at });
  folkPush(id, { mine: false, sticker: state.pet.skin + ":" + (fav ? "love" : "thanks"), at: at + 1500 });
  saveFolk();
}
