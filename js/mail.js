// The mailbox in the garden. Every day there is a new Pocket Post: news about the game,
// today's weather, a tip, and a little story or a letter from a visitor you have met.
// It's all the same for everyone that day, nothing is saved in the database.

// newest first. Add a line here when something new comes to the game
const MAIL_NEWS = [
  { on: "2026-12-16", title: "Go out and about", text: "Tap Map to walk to the play park or the supermarket. The park has swings, a slide and ducks, and the supermarket has two foods at half price every day." },
  { on: "2026-12-16", title: "Show off your profile", text: "Pick a picture, a frame, a title and a motto in Profile. Other players see it in the Market." },
  { on: "2026-12-16", title: "Mail is here!", text: "The house has a mailbox now. A new Pocket Post comes every day, so come and check it." },
  { on: "2026-12-16", title: "Potions from friends", text: "Visitors sometimes leave a potion when you say a nice goodbye. Find them on the shelf in the bedroom." },
  { on: "2026-12-16", title: "Green thumbs wanted", text: "Plant seeds in the garden patch and keep the soil wet. Rain helps, snow makes plants sleep." },
  { on: "2026-12-16", title: "Couch season", text: "The living room has a couch now. Tap it and your Pal sits down for a rest." },
  { on: "2026-12-16", title: "Two new games", text: "Lantern Pairs and Garden Dash are in the Games list. Each one has 5 levels." },
];

const MAIL_TIPS = [
  "Tap things in every room. Lots of them do something.",
  "Good friends in the garden give bigger tips when you are kind.",
  "Higher game levels are harder, but every point counts more.",
  "A better watering can keeps the soil wet for longer.",
  "Your Pal dreams when it sleeps. Some dreams turn into scrapbook pages.",
  "Every animal has a favourite food. Check the fridge to see which.",
  "Fancy soaps make bath time more fun.",
  "Some shop things unlock at higher levels. Keep caring for your Pal!",
  "The weather is the same for everyone each day. Rainy days are the best for gardening.",
  "Lucky potions double the Sparkles from games for a while.",
];

// little stories from the Hollow Wood, where the animals came from
const MAIL_STORIES = [
  { title: "The first lantern", text: "Deep in the Hollow Wood someone lit a lantern every night, so nobody got lost. When the woods grew dark and strange, the Lantern Keeper gave the last lantern to a small fox and said: follow the light to a house with a warm window. That is how the first Pal found its way here." },
  { title: "Why the moss is soft", text: "Long ago the moss in the Hollow Wood was scratchy. Then a tired raccoon fell asleep on it and dreamed such a nice dream that the moss turned soft to keep the dream going. Ever since, moss has been the comfiest place to nap." },
  { title: "The river that sang", text: "A river in the Hollow Wood used to hum a quiet tune. Fish swam in circles to listen. One winter it went silent, and the fish swam away to find a new song. Some say they still hum it in the fishing pond." },
  { title: "Snowflakes in a jar", text: "A snow leopard once caught a hundred snowflakes in a glass jar, one for every friend she had. When she left the Hollow Wood, the jar was the only thing she took. On cold nights the snowflakes still sparkle a little." },
  { title: "The berry thief", text: "Every morning, the best berries on the big bush were gone. The animals set a trap and caught a very small, very sorry hedgehog. They didn't get angry. They planted a second bush, just for him." },
  { title: "The door that wasn't there", text: "There is a door in the Hollow Wood that only shows up when you are lost. Behind it is a hallway, and at the end of the hallway is a garden. If you are reading this, maybe you found the door too." },
  { title: "The monkey's map", text: "A monkey drew a map of the whole Hollow Wood on a big leaf. It was perfect, except for one corner he never dared to visit. He wrote there in tiny letters: something cozy lives here. He was right. It was your house." },
  { title: "How Sparkles began", text: "When an animal in the Hollow Wood was truly happy, a tiny spark floated up from its fur. Nobody knew what to do with them, so they kept them in their pockets. That is why we still call them Sparkles." },
  { title: "The deer who smelled like waffles", text: "Nobody knows why one deer smelled like warm waffles. She was shy about it and hid in the deepest part of the woods. Only the luckiest people ever meet her. If you do, be gentle, she is still a bit shy." },
  { title: "Fireflies at the window", text: "On the first night in the new house, the Pals couldn't sleep. Then the fireflies from the Hollow Wood came and blinked at the window, as if to say: we found you, everything is fine. Leave a light on in the garden and they may come back." },
];

// a letter from a visitor. Only from ones you have met
const MAIL_LETTERS = {
  sparrow: "Dear friend, thank you for the crumbs last time. I told all the other birds about your garden. Some of them are a bit loud, sorry about that. Chirp, Pip",
  ladybird: "Hi! I counted my spots again today. Still seven. I was hoping for eight. Maybe if I visit your garden more often. Love, Dot",
  snail: "Hello. I am writing very slowly so this letter took three weeks. I wanted to say your garden is nice and damp. I will visit again soon. Or in a while. From Slowpoke",
  frog: "Ribbit. I sat in your watering can yesterday. It was very comfy. Please don't be mad. Love, Mossy",
  moth: "Dear friend, your lamp is the most beautiful light in the whole street. I flew around it 400 times. I am a bit dizzy now. Yours, Duster",
  mole: "Hello from under your garden! I dug a tunnel right under the flower patch. Don't worry, I didn't touch the roots. Mostly. Burrow",
  squirrel: "I hid an acorn somewhere in your garden and now I can't find it. If you see it, it's mine. Thank you! Pinecone",
  owl: "Good evening. I watched your house from the old tree last night. All the windows were warm. It reminded me of home. Hoo, Hush",
  hedgehog: "Hi! I found a shiny button and I think it belongs to you. Or maybe I want to keep it. I will think about it. Your friend, Bramble",
  fireflies: "blink blink. that means thank you. blink. that means see you tonight. Glim",
  keeper: "The lanterns of the Hollow Wood are still lit, one for every animal that found a safe home. Tonight I lit one more for your Pal. The Lantern Keeper",
  tortoise: "Young one, you came back every day, and that is a rare thing. Patience grows the best gardens and the best friends. Old Tortoise",
};

const MAIL_READ_KEY = "pocket-pals-mail-read";

function mailDay(now = Date.now()) {
  return Math.floor(now / 86400000);
}

function hasNewMail() {
  return localStorage.getItem(MAIL_READ_KEY) !== String(mailDay());
}

function markMailRead() {
  localStorage.setItem(MAIL_READ_KEY, String(mailDay()));
}

// today's Pocket Post. Even days bring a story, odd days a letter if you have one
function todaysMail(met) {
  const day = mailDay();
  const w = WEATHER[weatherOnDay(day)];
  const tip = MAIL_TIPS[day % MAIL_TIPS.length];
  const friends = met.filter(id => MAIL_LETTERS[id]);
  let extra;
  if (day % 2 === 1 && friends.length) {
    const id = friends[Math.floor(day / 2) % friends.length];
    extra = { kind: "letter", from: id, title: "A letter from " + VISITORS[id].name, text: MAIL_LETTERS[id] };
  } else {
    const story = MAIL_STORIES[Math.floor(day / 2) % MAIL_STORIES.length];
    extra = { kind: "story", title: "Story: " + story.title, text: story.text };
  }
  return {
    date: new Date(day * 86400000).toUTCString().slice(0, 16),
    weather: w.name + ". " + w.note,
    tip,
    news: MAIL_NEWS.slice(0, 3),
    extra,
  };
}

const MAILBOX = { x: 2, y: 42, w: 9, h: 18 };

function drawMailbox(ctx, fresh, release) {
  const m = MAILBOX;
  px(ctx, m.x + 3, m.y + 6, 2, 12, "#5e4430");
  px(ctx, m.x, m.y + 1, 8, 6, "#6e4a3a");
  px(ctx, m.x + 1, m.y, 6, 1, "#6e4a3a");
  px(ctx, m.x, m.y + 2, 1, 4, "#4e3428");
  // the little flag goes up when there's new mail
  if (fresh) {
    px(ctx, m.x + 8, m.y - 3, 1, 6, "#3e2a1a");
    px(ctx, m.x + 9, m.y - 3, 3, 2, "#c0504a");
    if (Math.floor(performance.now() / 500) % 2) px(ctx, m.x + 2, m.y + 3, 4, 2, "#ece4d8");
  } else {
    px(ctx, m.x + 8, m.y + 3, 4, 1, "#c0504a");
  }
  // a little red ! above the box after a new release, until the letter is read
  if (release) {
    const bob = Math.floor(performance.now() / 400) % 2;
    px(ctx, m.x + 2, m.y - 9 + bob, 4, 7, "#3e2a1a");
    px(ctx, m.x + 3, m.y - 8 + bob, 2, 3, "#e0453a");
    px(ctx, m.x + 3, m.y - 4 + bob, 2, 1, "#e0453a");
  }
}
