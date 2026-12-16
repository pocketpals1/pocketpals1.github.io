// What visitors and your Pal say to each other in the garden.
// v: the visitor talks, p: your Pal talks, choose: you pick what your Pal says.
// {greet} and {happy} change with your animal, see PAL_VOICE

const PAL_VOICE = {
  dog: { greet: "Hi hi hi! A new friend! Wanna play?", happy: "Yay! *wags tail*" },
  cat: { greet: "Oh. A visitor. ...Hello, I suppose.", happy: "Hmph. That's... actually nice." },
  raccoon: { greet: "Hey there! Got anything shiny?", happy: "Ooh, I like that!" },
  snowleopard: { greet: "Welcome, friend. Come in from the cold.", happy: "That warms my heart." },
  redfox: { greet: "Well, well. Look who wandered in.", happy: "Heh, not bad at all." },
  monkey: { greet: "HELLO! Hi! Hey! Welcome!!", happy: "WOOO! Best day ever!" },
  waffledeer: { greet: "Hello! Would you like a waffle?", happy: "Oh, that's sweet as syrup!" },
};

// first: the first visit, chats: one of these on later visits, gift: when it brings its present
const TALKS = {
  sparrow: {
    first: [
      { v: "Cheep! Is this garden yours? It has the best fence for sitting." },
      { p: "{greet}" },
      { v: "I'm Pip. I sing for anyone who listens. Most don't." },
      { choose: [
        { p: "I'll listen!", v: "Really? Okay... ahem... cheep cheep CHEEP! Thank you, thank you." },
        { p: "Can you sing quietly?", v: "I can try. ...cheep. Was that quiet? I've never been quiet before." },
      ] },
      { v: "I left you a feather. Every good garden needs one." },
    ],
    chats: [
      [
        { v: "Did you know the clouds here move slower than anywhere else? I timed them." },
        { p: "How do you time a cloud?" },
        { v: "Very patiently." },
      ],
      [
        { v: "I had a dream I was a big bird. Like an owl. Everyone was scared of me." },
        { p: "{happy}" },
        { v: "Best dream ever." },
      ],
      [
        { v: "Your fence has seventeen posts. I sat on every single one today." },
        { p: "Which one is the best?" },
        { v: "Number nine. Don't tell the others." },
      ],
    ],
    gift: [
      { v: "I keep coming back, so I brought you seeds! Plant them and flowers will grow." },
      { p: "{happy}" },
      { v: "Flowers bring moths. Moths are a bit dusty, but nice." },
    ],
  },
  ladybird: {
    first: [
      { v: "Oh! Excuse me, I'm very small. Down here!" },
      { p: "{greet}" },
      { v: "I'm Dot. I have seven spots. I count them every morning, just in case." },
      { choose: [
        { p: "Are they all there today?", v: "All seven! What a relief." },
        { p: "I have zero spots.", v: "Zero? Oh dear. Would you like to borrow one?" },
      ] },
      { v: "Here, a little clover. It's lucky. Probably." },
    ],
    chats: [
      [
        { v: "I walked all the way from the fence today. It took the whole morning." },
        { p: "That's really far for you!" },
        { v: "I know. I'm tired. And proud." },
      ],
      [
        { v: "Can ladybirds be brave? I flew in the rain once." },
        { p: "That's super brave!" },
        { v: "My wings were wet for a week. Worth it." },
      ],
      [
        { v: "I'm practising my bow. Like this. Did you see it?" },
        { p: "Not really, you're very small." },
        { v: "Hmm. I'll bow bigger next time." },
      ],
    ],
    gift: [
      { v: "I planted a clover patch for you. Clover makes small visitors feel welcome." },
      { p: "{happy}" },
      { v: "Small visitors bring small gifts. But lots of them!" },
    ],
  },
  snail: {
    first: [
      { v: "Hello......" },
      { p: "{greet}" },
      { v: "Sorry... I started saying hello... yesterday..." },
      { choose: [
        { p: "Take your time!", v: "Thank you... I always do..." },
        { p: "Want a lift?", v: "A lift?... That sounds... scary... and wonderful..." },
      ] },
      { v: "I left you... a shiny pebble... it took... a while..." },
    ],
    chats: [
      [
        { v: "I'm on my way... to the tree..." },
        { p: "It's right there!" },
        { v: "I know... see you... next week..." },
      ],
      [
        { v: "Do you ever... just sit... and look at grass..." },
        { p: "Sometimes!" },
        { v: "Me too... it's my... whole job..." },
      ],
      [
        { v: "I had a race... with a leaf..." },
        { p: "Who won?" },
        { v: "The wind... cheated..." },
      ],
    ],
    gift: [
      { v: "I dug... a little puddle... it got bigger... now it's a pond..." },
      { p: "{happy}" },
      { v: "Frogs... like ponds... I think... frogs are... very fast..." },
    ],
  },
  frog: {
    first: [
      { v: "Ribbit! Nice pond. Very wet. Five stars." },
      { p: "{greet}" },
      { v: "I'm Mossy. Want to hear a joke?" },
      { choose: [
        { p: "Yes please!", v: "What do frogs drink? Croak-a-cola! ...I'll hop myself out." },
        { p: "Is it a good joke?", v: "No. That's what makes it good." },
      ] },
      { v: "Here's a lily pad. Use it as a tiny umbrella." },
    ],
    chats: [
      [
        { v: "Why did the frog take the bus? His car got toad!" },
        { p: "That's... terrible." },
        { v: "Thank you!" },
      ],
      [
        { v: "I sat on a lily pad all day. Best day of my life. Again." },
        { p: "{happy}" },
        { v: "Tomorrow I'll do it again. Living the dream." },
      ],
      [
        { v: "At night the pond shows the stars. I try to catch them with my tongue." },
        { p: "Did you catch one?" },
        { v: "Not yet. So far they taste like wet." },
      ],
    ],
    gift: [
      { v: "I brought stones and lily pads, so you can hop across the pond like a frog!" },
      { p: "{happy}" },
      { v: "More frogs will come now. Sorry in advance about the singing." },
    ],
  },
  moth: {
    first: [
      { v: "Oh... what a lovely light you have here..." },
      { p: "{greet}" },
      { v: "I'm Duster. I follow lights. Some are lamps. Some are just the moon." },
      { choose: [
        { p: "Which light is your favourite?", v: "The one in your window. It looks like someone's home." },
        { p: "Don't fly into the lamp!", v: "I'll try. It's very hard. It's so shiny." },
      ] },
      { v: "Take this wing scale. It glows a tiny bit at night." },
    ],
    chats: [
      [
        { v: "Every lamp has its own colour. Yours is honey. The moon is milk." },
        { p: "What colour am I?" },
        { v: "Warm cocoa, I think." },
      ],
      [
        { v: "I'm sorry about the dust. I'm made of it, mostly." },
        { p: "It's fine!" },
        { v: "You're kind. Kinder than a broom." },
      ],
      [
        { v: "There used to be lanterns in the Hollow Wood. Hundreds. I miss them." },
        { p: "What happened to them?" },
        { v: "They went quiet, one by one. Ask the owl, if you ever meet her." },
      ],
    ],
    gift: [
      { v: "I made you a garden lamp. Now night visitors can find you." },
      { p: "{happy}" },
      { v: "Someone wise loves lamps at night. Leave it on." },
    ],
  },
  mole: {
    first: [
      { v: "Bah! Too bright up here. Who turned the sun on?" },
      { p: "{greet}" },
      { v: "Name's Burrow. I dig. I find stuff. Stuff finds me." },
      { choose: [
        { p: "What kind of stuff?", v: "Keys, buttons, a spoon. Once a whole teapot. Still had tea in it." },
        { p: "Do you want sunglasses?", v: "...Yes. Yes I do. Don't tell anyone." },
      ] },
      { v: "Found this old key under your garden. No idea what it opens. Yours now." },
    ],
    chats: [
      [
        { v: "There's a tunnel under your house. Not mine. Older. It goes toward the woods." },
        { p: "Spooky!" },
        { v: "Bah. Just old. Old isn't spooky. Mostly." },
      ],
      [
        { v: "I'm not grumpy. I'm just underground-ish." },
        { p: "{happy}" },
        { v: "...Fine. That was a nice smile. Bah." },
      ],
      [
        { v: "Found a mushroom that glows. Ate it. Now I glow a bit." },
        { p: "Is that okay?" },
        { v: "Feels great, honestly." },
      ],
    ],
    gift: [
      { v: "Made you a mushroom ring. Fireflies love them. Don't eat them. I did." },
      { p: "{happy}" },
      { v: "Bah. You're welcome." },
    ],
  },
  squirrel: {
    first: [
      { v: "Hi-hi-hi! Is-that-a-tree? Can-I-climb-it? Thanks-bye! Wait-I'm-back!" },
      { p: "{greet}" },
      { v: "I'm-Pinecone! I-hide-acorns! I-forget-where! It's-fine!" },
      { choose: [
        { p: "I'll help you remember!", v: "Really?! Okay! The-first-one-is-under... um... something!" },
        { p: "Slow down a bit!", v: "I... am... going... slow... THIS-IS-SO-HARD!" },
      ] },
      { v: "Here-take-an-acorn-cap! It's-a-tiny-hat! For-a-tiny-head!" },
    ],
    chats: [
      [
        { v: "Did-you-see-that-leaf?! It-moved! Leaves-are-wild!" },
        { p: "That's just the wind." },
        { v: "The-WIND?! Even-wilder!" },
      ],
      [
        { v: "I-found-an-acorn-I-hid-last-year! It's-a-tree-now! Oops!" },
        { p: "That's amazing!" },
        { v: "I'm-basically-a-gardener!" },
      ],
      [
        { v: "Race-you-to-the-fence! GO! ...I-won! Rematch?" },
        { p: "I didn't even start!" },
        { v: "Then-I-won-twice!" },
      ],
    ],
    gift: [
      { v: "I-built-you-a-swing! On-the-tree! Swings-are-the-best-thing-ever-after-acorns!" },
      { p: "{happy}" },
      { v: "Bye! I-mean-hi! I-mean-bye!" },
    ],
  },
  owl: {
    first: [
      { v: "Hoo. The lamp is lit. Good. I hoped someone would light one." },
      { p: "{greet}" },
      { v: "I am Hush. I used to look after the lanterns of the Hollow Wood." },
      { choose: [
        { p: "What happened to the lanterns?", v: "The dark came in slowly, like a tide. One by one they went out." },
        { p: "Will they light up again?", v: "Perhaps. A lantern needs a spark, and someone who remembers." },
      ] },
      { v: "I have written you a letter. Read it on a quiet night." },
    ],
    chats: [
      [
        { v: "Your Pal has the eyes of someone from the Wood. Did you know?" },
        { p: "Really?" },
        { v: "Hoo. Watch their dreams." },
      ],
      [
        { v: "Every warm window is a small lantern. Yours is one of the brightest." },
        { p: "{happy}" },
        { v: "Keep it lit." },
      ],
      [
        { v: "The raccoon keeps something from the oldest lantern. Ask gently." },
        { p: "How do you know?" },
        { v: "Owls know. It is most of our job." },
      ],
    ],
    gift: [
      { v: "Take this lantern post. When it glows, the Keeper may come." },
      { p: "Who is the Keeper?" },
      { v: "Light it, and wait. Hoo." },
    ],
  },
  hedgehog: {
    first: [
      { v: "Oh! Um. Sorry. I'll just. Curl up. Over here." },
      { p: "{greet}" },
      { v: "...Hi. I'm Bramble. Your flowers smell nice and your pond is quiet." },
      { choose: [
        { p: "You can stay as long as you like.", v: "...Really? That's the nicest thing anyone said. Today. Ever." },
        { p: "Are you okay?", v: "I'm okay. Prickly on the outside. Soft in the middle." },
      ] },
      { v: "I knitted a tiny hat. It's for you. It might be too tiny." },
    ],
    chats: [
      [
        { v: "I knit when I'm nervous. So. I have a lot of scarves." },
        { p: "Can I see one?" },
        { v: "...Maybe next time. Okay. Yes. Next time." },
      ],
      [
        { v: "I only curled up twice today. That's a record." },
        { p: "Well done!" },
        { v: "*uncurls a little bit*" },
      ],
      [
        { v: "The frog told me a joke. I didn't get it. I laughed anyway." },
        { p: "{happy}" },
        { v: "Was that right?" },
      ],
    ],
  },
  fireflies: {
    first: [
      { v: "We are Glim! All of us! We blink together!" },
      { p: "{greet}" },
      { v: "We followed the glow of your house. It looked like home." },
      { choose: [
        { p: "How many of you are there?", v: "We lost count. Every time we count, someone blinks." },
        { p: "Can you light up the garden?", v: "We're trying! Blink with us! Blink! Blink!" },
      ] },
      { v: "Here, a jar of our light. Don't worry, it's only a copy." },
    ],
    chats: [
      [
        { v: "We had a meeting. We decided you are nice." },
        { p: "{happy}" },
        { v: "It was a long meeting. We blinked a lot." },
      ],
      [
        { v: "Once we lit the whole Hollow Wood path. Before the dark." },
        { p: "Could you do it again?" },
        { v: "With more friends, maybe!" },
      ],
      [
        { v: "One of us is shy and only blinks on Tuesdays." },
        { p: "Is it Tuesday?" },
        { v: "Nobody knows. That's the fun part." },
      ],
    ],
    gift: [
      { v: "We made you a soap out of starlight. Bubbles that twinkle!" },
      { p: "{happy}" },
      { v: "Bath time will be our favourite time." },
    ],
  },
  keeper: {
    first: [
      { v: "...The lights are on. I felt it from far away." },
      { p: "{greet}" },
      { v: "I am the Lantern Keeper. I carried the last flame out of the Wood." },
      { choose: [
        { p: "Is the Hollow Wood still there?", v: "It is waiting. Dark, but waiting. Like a room with the curtains closed." },
        { p: "Can we help?", v: "You already are. Every animal you keep safe is a light that didn't go out." },
      ] },
      { v: "Take this page for your scrapbook. It is the first page of the next story." },
    ],
    chats: [
      [
        { v: "Your house glows. Somewhere in the Wood, a lantern flickered back on." },
        { p: "{happy}" },
        { v: "Keep going." },
      ],
      [
        { v: "The snow leopard carried a flame down a mountain. Brave little one." },
        { p: "Is the flame safe?" },
        { v: "Here, it is." },
      ],
      [
        { v: "I only visit the warmest homes. I will come back." },
        { p: "Promise?" },
        { v: "A Keeper's promise is a lit wick." },
      ],
    ],
  },
  tortoise: {
    first: [
      { v: "Ah. A young one. Lovely. I've been walking here for thirty days." },
      { p: "{greet}" },
      { v: "They call me Old Tortoise. I've seen four hundred springs. Or five. I lost count." },
      { choose: [
        { p: "What's the secret to a long life?", v: "Naps. And coming back every day, even when it rains." },
        { p: "Were you in the Hollow Wood?", v: "I was there when the first lantern was lit. Long, long ago." },
      ] },
      { v: "Here. A golden souvenir. For coming back every day. That's rarer than gold." },
    ],
    chats: [
      [
        { v: "You came back again. Good. Coming back is everything." },
        { p: "{happy}" },
        { v: "Mm. Now, a nap." },
      ],
      [
        { v: "When I was young I was fast. Then I got wise and stopped rushing." },
        { p: "How fast?" },
        { v: "Nobody knows. It was a very long time ago." },
      ],
      [
        { v: "Tell your Pal: be patient with the dark. It always ends." },
        { p: "I'll remember." },
        { v: "Good child." },
      ],
    ],
  },
};

// ---------- friendship ----------
// At the end of every chat you pick how your Pal says goodbye. The numbers live in
// RULES.visitorAnswers and sql/005_visitor_friends.sql too
const GOODBYES = [
  { id: "kind", p: "Thanks for visiting! Come back soon." },
  { id: "snack", p: "Want to share a snack? (5 Sparkles)" },
  { id: "busy", p: "Sorry, I'm a bit busy right now." },
];

// warm: said first when you are good friends, grumpy: when you were rude too often.
// kind, snack, busy: the answer to each goodbye
const VISITOR_MOODS = {
  sparrow: {
    warm: "My favourite garden! I wrote a song about it. It's mostly cheeps.",
    grumpy: "Oh. It's you. I'll sing somewhere else today. Maybe.",
    kind: "I'll be back before you can say cheep!",
    snack: "Crumbs! You know the way to a sparrow's heart.",
    busy: "Fine. I'll sing to the fence then. The fence listens.",
  },
  ladybird: {
    warm: "I counted my spots and then I counted my friends. You were number one!",
    grumpy: "Hmph. Seven spots and zero patience left.",
    kind: "Bye bye! I'll bring luck next time. Probably.",
    snack: "A crumb as big as me! I'll be eating this till Tuesday.",
    busy: "Oh. Okay. I'm very small, so I'm easy to forget.",
  },
  snail: {
    warm: "I came... as fast as I could... for you... it took all morning...",
    grumpy: "I came all this way... slowly... and for what...",
    kind: "See you... soon... ish...",
    snack: "A lettuce leaf... the best day... of the week...",
    busy: "It took me... three hours... to get here...",
  },
  frog: {
    warm: "Ribbit! My best friend! I saved my best joke for you.",
    grumpy: "No jokes today. You don't deserve them.",
    kind: "Hop you see me soon! Get it? Hop?",
    snack: "A fly-flavoured cookie? Just kidding. Thank you!",
    busy: "Fine. I'll take my jokes to the pond. The ducks laugh at least.",
  },
  moth: {
    warm: "Your window was glowing, so I knew you'd be home. You always are.",
    grumpy: "I flew past three lamps to get here. I should have stayed at the lamps.",
    kind: "I'll come when the lights are on!",
    snack: "Is it... dusty? I like dusty. Thank you.",
    busy: "I'll go bother a lightbulb instead.",
  },
  mole: {
    warm: "I dug a tunnel straight to your garden. Just for visiting you.",
    grumpy: "I'm filling the tunnel back in. Just so you know.",
    kind: "I'll pop up again. Watch your flowerbeds!",
    snack: "Worms? No? Cookies are fine too. Mmm.",
    busy: "Back underground then. Nobody is busy underground.",
  },
  squirrel: {
    warm: "BEST FRIEND! I hid a nut in your garden! I forgot where! It's a present!",
    grumpy: "I'm not talking to you. Okay maybe a little. No. Not talking.",
    kind: "Byebyebye! See you later! Or sooner! Soon!",
    snack: "SNACK! I'll eat half and hide half. Thank you thank you!",
    busy: "Busy? I'm ALWAYS busy and I still visit!",
  },
  owl: {
    warm: "Ah, my wise young friend. The night is kinder when you're here.",
    grumpy: "Hoo. Some lessons are learned the hard way.",
    kind: "Until the moon is round again.",
    snack: "A kind gift. In the Hollow Wood, sharing food was a promise.",
    busy: "Busy. Hoo. Everyone is busy. Few are wise.",
  },
  hedgehog: {
    warm: "I'm not prickly with you anymore. Well, only a little. On the outside.",
    grumpy: "I knew it. Everyone gets tired of the prickly one.",
    kind: "You... want me to come back? Okay. I will.",
    snack: "For me? Nobody shares with hedgehogs. Thank you.",
    busy: "Okay. I'll just curl up somewhere else.",
  },
  fireflies: {
    warm: "We blink faster when we see you! Blink blink blink!",
    grumpy: "We're blinking slower today. That means we're sulking.",
    kind: "Blink twice if you'll miss us! We will!",
    snack: "One crumb, forty fireflies. We'll share!",
    busy: "We'll light up someone else's garden then.",
  },
  keeper: {
    warm: "Your house shines brighter each time I come. That is your doing.",
    grumpy: "A lantern burns low when nobody tends it.",
    kind: "Keep the lights on. I will find my way back.",
    snack: "Bread shared at a doorstep. The oldest kind of magic.",
    busy: "Then I will not keep you. The road is long anyway.",
  },
  tortoise: {
    warm: "I have known many friends in many years. You are a good one.",
    grumpy: "In my long life I have learned to forgive. Slowly.",
    kind: "I'll come back. It may take me a while.",
    snack: "A snack and a chat. The secret to a long life, remember?",
    busy: "Busy... In my day we had time for each other.",
  },
};

function friendMood(friendship) {
  if (friendship >= RULES.visitorAnswers.friendAt) return "warm";
  if (friendship <= RULES.visitorAnswers.grumpyAt) return "grumpy";
  return null;
}
