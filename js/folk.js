// The townsfolk: someone to talk to in every place on the Map.
// Tap them and you get a little conversation. You pick what to ask, some questions
// have more choices inside. Talking once a day gives a friendship heart (up to 10),
// and at 3, 6 and 10 hearts they give you Sparkles. Same numbers in sql/026_town_friends.sql
//
// Each one has their own way of talking: start(hearts) makes the first lines, so Gertie can
// refuse to talk, Mrs. Burrow never stops, Clover whispers and runs off if you're loud.
// room, box (where you tap), face (what shows big while talking), topics (min: hearts you need),
// after (what can happen after each answer), gift and bye. They also send you on errands
// to each other (FOLK_ERRANDS). The line kinds are explained above talkToFolk

const FOLK_MAX_HEARTS = 10;
const FOLK_GIFTS = { 3: 10, 6: 20, 10: 40 };

// little helpers for the conversations below
const folkPick = list => list[Math.floor(Math.random() * list.length)];
const folkChance = p => Math.random() < p;

// a random one this chat hasn't used yet
function folkPickNew(t, list) {
  t.used = t.used || [];
  const fresh = list.filter(x => !t.used.includes(x));
  const one = folkPick(fresh.length ? fresh : list);
  t.used.push(one);
  return one;
}
const TALK_END = { end: true };
const TALK_MENU = { menu: true };

// Mrs. Burrow never stops. Every two lines you get a chance to say something, or to escape
function burrowChatter(lines) {
  const out = [];
  lines.forEach((v, i) => {
    out.push({ v });
    if (i % 2 === 1 && i < lines.length - 1) {
      out.push({ ask: "Get a word in?", choose: [
        { p: "Mm-hm", then: [] },
        { p: "Wow, really?", then: [{ v: "Really really! Anyway..." }] },
        { p: "Sorry, I have to go!", then: [
          { v: "Oh! Of course, off you pop! ...Now where was I? Ah yes, the mittens..." },
          { n: "Mrs. Burrow keeps talking. To the till." },
          TALK_END,
        ] },
      ] });
    }
  });
  return out;
}

const OTTO_RIDDLES = [
  { q: "What has a neck but no head?", right: "A bottle", wrong: ["A goose", "A sock"] },
  { q: "What gets wetter the more it dries?", right: "A towel", wrong: ["A fish", "The lake"] },
  { q: "What has lots of keys but can't open a single door?", right: "A piano", wrong: ["A burglar", "A key shop"] },
  { q: "What can you catch but never throw?", right: "A cold", wrong: ["A fish", "A ball"] },
  { q: "What has one eye but can't see?", right: "A needle", wrong: ["A pirate", "A potato"] },
  { q: "What goes up but never comes down?", right: "Your age", wrong: ["A kite", "A balloon"] },
  { q: "What has a bed but never sleeps?", right: "A river", wrong: ["Barley", "A cat"] },
  { q: "What is full of holes but still holds water?", right: "A sponge", wrong: ["A bucket", "A net"] },
];

function ottoRiddle(t) {
  t.riddles = t.riddles || [];
  const r = folkPick(OTTO_RIDDLES.filter(x => !t.riddles.includes(x.q)));
  t.riddles.push(r.q);
  const answers = [r.right, ...r.wrong].sort(() => Math.random() - 0.5);
  return [
    { v: r.q },
    { ask: "What's the answer?", choose: answers.map(a => a === r.right
      ? { p: a, then: [{ v: folkPick(["YES! *splash* You're way too smart!", "Correct! I'm doing a happy flip!", "You got it! Nobody gets that one!"]) }] }
      : { p: a, then: [{ v: "Nope! It's " + r.right.toLowerCase() + "! Hehe, got you." }] }) },
  ];
}

// Coco's style quiz, three questions and she tells you your style
const COCO_QUIZ = [
  { q: "First question. A rainy day: do you stay in a blanket or jump in puddles?", a: [["Blanket!", "cozy"], ["Puddles!", "wild"], ["Watch the rain", "dreamy"]] },
  { q: "Pick a colour, darling. Quick, don't think!", a: [["Berry red", "wild"], ["Moss green", "cozy"], ["Sky blue", "dreamy"]] },
  { q: "Last one. Your perfect snack?", a: [["Warm cocoa", "cozy"], ["Something spicy", "wild"], ["Honey cake under the stars", "dreamy"]] },
];
const COCO_STYLES = {
  cozy: "Cozy! Soft knits, warm socks, a scarf you can hide in. Very you.",
  wild: "Wild! Big hats, bright colours, walk in like you own the place. Fabulous.",
  dreamy: "Dreamy! Little stars, soft blues, a look that floats. Like a cloud with taste.",
};

function cocoQuiz() {
  const lines = [];
  for (const step of COCO_QUIZ) {
    lines.push({ v: step.q }, { ask: "What do you say?", choose: step.a.map(([p, style]) => ({
      p, then: [{ do: t => (t.style = t.style || {}, t.style[style] = (t.style[style] || 0) + 1) }],
    })) });
  }
  lines.push({ v: "Hmm... let me look at you... yes. YES." }, { make: t => {
    const s = t.style || {};
    const best = Object.keys(COCO_STYLES).sort((a, b) => (s[b] || 0) - (s[a] || 0))[0];
    return [{ v: "Your style is " + COCO_STYLES[best] }];
  } });
  return lines;
}

// Madame Moth loses her thread when the lamp flickers
const MOTH_LAMP = () => folkChance(0.35) ? [
  { v: "...ooh. The lamp. Look at it, darling. So glowy. So..." },
  { n: "Madame Moth stares at the lamp." },
  { ask: "Say something?", choose: [
    { p: "Madame Moth?", then: [{ v: "Hm? Yes! Here! Where were we? Never mind, ask me something else." }] },
    { p: "Wave a paw", say: null, then: [{ n: "Madame Moth doesn't notice. She is in love with the lamp." }, TALK_END] },
  ] },
] : [];

// Juniper's oven goes off whenever it likes
const JUNIPER_OVEN = () => folkChance(0.3) ? [
  { v: "DING! Oh no, the buns! Sorry, gotta run!" },
  { n: "Juniper hops into the kitchen in a puff of flour." },
  TALK_END,
] : [];

// Barley nods off sometimes
const BARLEY_NAP = () => folkChance(0.25) ? [
  { v: "...and that's why... the honey... zzz..." },
  { n: "Barley fell asleep in the middle of a sentence." },
  { ask: "What now?", choose: [
    { p: "Poke him gently", say: null, then: [{ n: "Poke." }, { v: "HM? Oh! Yes! Honey. Where was I? Ask me again." }] },
    { p: "Let him sleep", say: null, then: [{ n: "You tiptoe away. Barley snores like a happy kettle." }, TALK_END] },
  ] },
] : [];

const FOLK = {
  goose: {
    name: "Gertie", job: "the park keeper", room: "park",
    box: { x: 66, y: 46, w: 20, h: 24 }, face: { x: 62, y: 44 },
    // grumpy: she doesn't want to talk to you until she knows you
    start(h, t) {
      if (folkErrandTopics("goose").length) {
        return [{ v: "HONK. What. Somebody sent you, didn't they." }, TALK_MENU];
      }
      if (h >= 7) return [{ v: "Oh, it's you. My favourite... visitor. Don't tell the ducks I said that." }, TALK_MENU];
      if (h >= 3) return [{ v: "Oh. You again. Well, I suppose you can stay. Wipe your feet." }, { menu: true, max: 2 }];
      return folkPick([
        [
          { v: "HONK. Not now. Can't you see I'm sweeping?" },
          { ask: "What do you say?", choose: [
            { p: "Can I help?", then: [
              { n: "{name} picks up three leaves and a lolly stick." },
              { v: "...Hmph. Not terrible. Fine. ONE question." },
              { menu: true, max: 1 },
            ] },
            { p: "Why so grumpy?", then: [
              { v: "I am NOT grumpy. I am BUSY. HONK!" },
              { n: "Gertie turns her back on you." },
              TALK_END,
            ] },
            { p: "Okay, bye!", then: [{ v: "Good. Honk." }, TALK_END] },
          ] },
        ],
        [
          { v: "Hmph." },
          { n: "Gertie pretends she can't see you." },
          { ask: "What do you say?", choose: [
            { p: "Hi Gertie!", then: [{ v: "...Hello. Don't step on the grass." }, TALK_END] },
            { p: "I like your hat", then: [{ v: "...It IS a good hat. Hmph. What do you want?" }, { menu: true, max: 1 }] },
          ] },
        ],
        [
          { v: "HONK! Off the flower bed! ...Oh. You're not on the flower bed." },
          { v: "Carry on, then. Quietly." },
          TALK_END,
        ],
      ]);
    },
    prompt: "Ask Gertie something. Quickly.",
    again: "Something else? Make it fast.",
    enough: "That's all the talking Gertie does today.",
    locks: false,
    topics: [
      { ask: "What does a park keeper do?", lines: [
        { v: "I sweep the paths, count the ducks and tell the slide to behave." },
        { p: "How do you tell a slide to behave?" },
        { v: "Firmly. HONK. And with a little polish on Sundays." },
      ] },
      { ask: "Are the ducks your friends?", lines: [
        { v: "They're LOUD. They're MESSY. They're... fine. I'd fight a fox for them." },
      ] },
      { ask: "Do you ever go on the swings?", min: 3, lines: [
        { v: "...Only at night, when nobody is looking." },
        { v: "I flap a little on the way up. Closest a park goose gets to flying. Tell anyone and I'll honk at you." },
      ] },
      { ask: "Tell me a park secret", min: 6, lines: [
        { v: "Under the third bench there's a tiny door. Mice live there." },
        { ask: "What do you say?", choose: [
          { p: "Can we visit?", v: "Knock twice and say 'cheese, please'. They'll know I sent you." },
          { p: "I'll keep it secret!", v: "Good. A park needs secrets to stay magic. Hmph." },
        ] },
      ] },
      { ask: "Why do you wear that hat?", min: 10, lines: [
        { v: "...My granny gave it to me. She was the park keeper before me." },
        { v: "She was grumpy too. Grumpy and kind. That's the job, really." },
      ] },
    ],
    gift: "Hmph. Take these Sparkles. Found them by the sandbox. Don't make it weird.",
    bye: "Off you go. Stay on the path.",
  },

  otter: {
    name: "Otto", job: "who rents out the rowboat", room: "park_lake",
    box: { x: 108, y: 54, w: 18, h: 16 }, face: { x: 104, y: 48 },
    // playful: straight into a riddle, more riddles if you want
    start(h, t) {
      return [
        { v: folkPick(["Splash! Hi! I'm Otto! Riddle time, ready? Here it comes!", "Hey hey! You came back! I've got a NEW riddle!", "Best friend alert! Riddle! Riddle! Riddle!"]) },
        { make: ottoRiddle },
        { ask: "Another riddle?", choose: [
          { p: "Another one!", then: [{ make: ottoRiddle }, TALK_MENU] },
          { p: "Can we just talk?", then: [{ v: "Talk? Okay! I'm good at talking. And floating. Ask me stuff!" }, TALK_MENU] },
          { p: "Gotta go!", then: [{ v: "Bye! Think about riddles all day!" }, TALK_END] },
        ] },
      ];
    },
    prompt: "Ask Otto something?",
    max: 3,
    topics: [
      { ask: "One more riddle!", lines: t => ottoRiddle(t) },
      { ask: "What's that shell for?", lines: [
        { v: "Otters keep a favourite shell. I keep mine in my fur pocket. Under my arm. Also full of snacks." },
      ] },
      { ask: "Is the lake deep?", lines: [
        { v: "In the middle it's so deep, the fish wear little scarves." },
        { ask: "What do you say?", choose: [
          { p: "That's not true!", v: "Have you checked? No? Then it might be." },
          { p: "What colour scarves?", v: "Blue, mostly. Fish are very fashionable. Ask Madame Moth." },
        ] },
      ] },
      { ask: "Do you have a family?", min: 3, lines: [
        { v: "Six brothers and sisters! We hold paws when we sleep so nobody drifts away. My brother snores bubbles." },
      ] },
      { ask: "What's your dream?", min: 8, lines: [
        { v: "To swim all the way down the river to the sea. Just once." },
        { p: "Will you come back?" },
        { v: "Of course! This lake is home. And you're here." },
      ] },
    ],
    gift: "You're a lake friend now! I found Sparkles on the bottom, they're for you!",
    bye: "Bye! Don't fall in! Unless you want to. It's nice!",
  },

  lamb: {
    name: "Clover", job: "who lives in the meadow", room: "park_meadow",
    box: { x: 104, y: 54, w: 22, h: 17 }, face: { x: 102, y: 48 },
    // shy: whispers, runs away if you're loud, opens up slowly
    voice: h => (h < 3 ? "whisper" : h < 7 ? "quiet" : ""),
    start(h, t) {
      if (h >= 7) return [{ v: "BAA! My bestest friend! Let's roll down the hill later!" }, TALK_MENU];
      if (h >= 3) return [{ v: "oh... hi! hello! i saved you a flower..." }, { menu: true, max: 2 }];
      return [
        { n: "Clover hides behind her own wool." },
        { ask: "How do you say hi?", choose: [
          { p: "hi clover... (quietly)", then: [
            { v: "...hi..." },
            { v: "...you can ask me one thing... if you want..." },
            { menu: true, max: 1 },
          ] },
          { p: "HI CLOVER!!", then: [
            { v: "eep!" },
            { n: "Clover runs off and hides behind the roundabout." },
            TALK_END,
          ] },
          { p: "Sit quietly next to her", say: null, then: [
            { n: "You sit in the grass together. A butterfly lands on Clover's nose." },
            { v: "...that was nice... thank you..." },
            TALK_END,
          ] },
        ] },
      ];
    },
    prompt: "Ask Clover something? Softly.",
    locks: false,
    topics: [
      { ask: "Do you like the meadow?", lines: [
        { v: "i love it... the grass tastes different in every corner..." },
        { v: "...by the kite it tastes a bit windy." },
      ] },
      { ask: "Why are you so fluffy?", lines: [
        { v: "i just grow like this... Coco cuts it once a year. she says i'm her biggest job..." },
      ] },
      { ask: "Are you ever scared?", min: 3, lines: [
        { v: "Thunder makes me shiver. Then I count sheep in my head." },
        { ask: "What do you say?", choose: [
          { p: "Do sheep count sheep?", v: "Of course! Who do you think counts us? Goats, mostly." },
          { p: "I'll stay with you next time", v: "Really? Baa... that would make the thunder small." },
        ] },
      ] },
      { ask: "Will you always be here?", min: 7, lines: [
        { v: "As long as the clover grows! That's what my name means. Clover is very stubborn. Like me!" },
      ] },
    ],
    gift: "um... i found these Sparkles in the grass... they're for you...",
    bye: "...bye... come back soon... please...",
  },

  cashier: {
    name: "Mrs. Burrow", job: "the supermarket cashier", room: "market",
    box: { x: 96, y: 14, w: 30, h: 36 }, face: { x: 99, y: 10 },
    // a chatterbox: she starts talking before you say hello and you have to get a word in
    start(h, t) {
      const story = folkPick([
        ["Oh hello hello! Come in! Did you hear? The till went 'boop' instead of 'beep' this morning.",
          "I nearly fainted! Then Gertie came in for bread and honked at it, and it went 'beep' again.",
          "Gertie says it's because the till respects her. I think it was just cold.",
          "Anyway, that's not even the best part, the best part is the mittens."],
        ["There you are! I was just telling the till about you! Beep!",
          "Otto came in this morning dripping all over the floor, bought nine snacks and paid with a shell.",
          "A shell! I said Otto, we take Sparkles, and he said, but this is a VERY good shell.",
          "So now the shell lives in the till. It's the till's friend. They're very happy."],
        ["Oh my goodness, hello! You won't believe this. Seventeen lost mittens this week.",
          "Seventeen! And not one pair. All left mittens. Every single one.",
          "I think somebody in town has seventeen cold left paws. Or one very big left paw.",
          "I've asked everyone. Mrs. Inkwing says it's a mystery for a book."],
      ]);
      return [...burrowChatter(story), { v: "Anyway! Enough about me. What can I do for you, dear?" }, { menu: true, max: 4 }];
    },
    prompt: "Quick, before she starts again!",
    again: "Ask another? She's taking a breath.",
    enough: "Mrs. Burrow has turned to tell the next customer about the mittens.",
    after: t => (folkChance(0.4) ? [{ v: folkPickNew(t, [
      "Oh, and that reminds me, Juniper's carrot cake today is SO good. Tell her I said so.",
      "Speaking of which, have you met Fennel in the gift corner? Shy as a mouse, ties a bow like a wizard.",
      "That's what Dr. Bramble always says. Well, he says it very slowly. It takes him all afternoon.",
    ]) }] : []),
    topics: [
      { ask: "What are today's deals?", lines: [
        { v: "Today's deals: {deals}. Half price, all day! Get them before Otto buys them all." },
      ] },
      { ask: "Can I scan something?", lines: [
        { v: "Ooh yes! Here, scan this carrot. Hold it up... a bit more..." },
        { p: "BEEP!" },
        { v: "Perfect! You're a natural. Don't tell the till you can do its job." },
      ] },
      { ask: "What should I buy?", lines: [
        { v: "Depends! Is your Pal hungry, or just snacky?" },
        { ask: "What do you say?", choose: [
          { p: "Really hungry!", v: "Then something big. Pasta or soup. Fills you right up." },
          { p: "Just snacky", v: "A berry or an apple. Or the gumball machine... but don't tell your teeth." },
          { p: "I don't know!", v: "Fridge first, then shop. That's my rule. Saves Sparkles." },
        ] },
      ] },
      { ask: "Why are badgers stripy?", min: 2, lines: [
        { v: "So we can find each other in the dark! A stripe says 'hello, it's me'. I have a burrow with eleven rooms. One is only for jam." },
      ] },
      { ask: "Were you always a cashier?", min: 5, lines: [
        { v: "No! When I was young I dug tunnels under the whole town. One goes to the bakery, very handy for warm bread." },
        { ask: "What do you say?", choose: [
          { p: "Where do the others go?", v: "One to the library. And one... I forgot. Maybe we find it together one day." },
          { p: "Why did you stop?", v: "My paws got tired and I missed chatting. Tunnels are terrible listeners." },
        ] },
      ] },
      { ask: "Do you have a secret?", min: 9, lines: [
        { v: "Lean in... I'm the one who leaves the free sample at the bakery on cold days. Shh! Even Juniper doesn't know." },
      ] },
    ],
    gift: "Oh! Before I forget, and I always forget, here, a little thank you from the till. Beep!",
    byeLines: () => [
      { p: "Bye, Mrs. Burrow!" },
      { v: "Bye bye dear! Say hi to the ducks, and Gertie, and Otto, and tell Juniper the cake was..." },
      { n: "Mrs. Burrow is still talking as you walk away." },
    ],
  },

  rabbit: {
    name: "Juniper", job: "the supermarket baker", room: "market_bakery",
    box: { x: 26, y: 2, w: 22, h: 26 }, face: { x: 25, y: 3 },
    // always in a hurry, the oven can call her away any time
    start(h, t) {
      return [
        { v: folkPick(["Hello hello! Talk fast, the buns are in!", "Oh hi! Flour on my nose? There's always flour on my nose. What's up?", "My favourite taster! Quick, before the timer goes!"]) },
        TALK_MENU,
      ];
    },
    prompt: "Ask quick, she keeps looking at the oven",
    after: JUNIPER_OVEN,
    topics: [
      { ask: "What are you baking?", lines: [
        { v: "Carrot cake. It's always carrot cake on a good day." },
        { ask: "What do you say?", choose: [
          { p: "Because you're a rabbit?", v: "Because it's delicious! ...And a little bit because I'm a rabbit." },
          { p: "Can I have some?", v: "Tap the counter, it's in the glass case!" },
        ] },
      ] },
      { ask: "Why are your ears in the hat?", lines: [
        { v: "Safety! Once a whole ear fell in the cupcake batter. Best cupcakes I ever made, though. A bit fluffy." },
      ] },
      { ask: "When do you start baking?", min: 3, lines: [
        { v: "Before the sun! The moon helps me knead. Then I nap in the flour sacks after lunch." },
      ] },
      { ask: "Do you know Barley from the café?", min: 5, lines: [
        { v: "We swap recipes every Friday. Him for cakes, me for bread. We agreed. After a long argument with lots of tasting." },
      ] },
      { ask: "What's your grandma's secret?", min: 9, lines: [
        { v: "You hum while you stir. Anything happy. Grandma hummed the same song for seventy years. Don't tell!" },
      ] },
    ],
    gift: "You're my official taster now! Here, Sparkles from the tip jar. Quick, take them!",
    bye: "Bye bye! Come back when it smells nice. So, always!",
  },

  ferret: {
    name: "Fennel", job: "who wraps presents in the gift corner", room: "market_gifts",
    box: { x: 60, y: 46, w: 18, h: 24 }, face: { x: 57, y: 44 },
    // excitable and a bit nervous, always needs a favour
    start(h, t) {
      return [
        { v: folkPick(["Ooh! A customer! I'm Fennel, I wrap presents! Want to see a bow? Loop, swoop, pull! Ta-da!",
          "Hi again! I tied forty bows today. My paws are tingly!",
          "You're back! I wrapped an empty box just for you. The wrapping is amazing though."]) },
        { menu: true, max: 2 },
      ];
    },
    prompt: "Ask Fennel something?",
    topics: [
      { ask: "What's the best gift?", lines: [
        { v: "Ooh, hard question. What do you think?" },
        { ask: "What do you say?", choose: [
          { p: "Something shiny", v: "Raccoon answer! Shiny things make eyes go sparkly." },
          { p: "Something you made", v: "Yes! The best gifts have a bit of you in them." },
          { p: "A hug", v: "Hugs don't need wrapping. That makes them perfect." },
        ] },
      ] },
      { ask: "Have you tried the duck ride?", lines: [
        { v: "Every lunch break! Some days I pretend it's a dragon. Those are the best days." },
      ] },
      { ask: "Why are you so nervous?", min: 3, lines: [
        { v: "Am I? I'm not! I'm... okay a bit. Big shops are loud. Mrs. Burrow talks SO much. Juniper is SO floury." },
        { v: "But you're nice. You're quiet-loud, not loud-loud. I like that." },
      ] },
      { ask: "What gift would you want?", min: 8, lines: [
        { v: "Nobody ever asks me that. ...A friend who visits a lot. Oh wait. I already got that one." },
      ] },
    ],
    gift: "I wrapped you some Sparkles! Okay, it's just Sparkles. But I tried a bow.",
    bye: "Bye bye! Tell everyone gifts are fun!",
  },

  bear: {
    name: "Barley", job: "who runs Crumb Café", room: "cafe",
    box: { x: 82, y: 8, w: 22, h: 24 }, face: { x: 81, y: 7 },
    // sleepy: sometimes you find him snoozing, sometimes he nods off mid sentence
    start(h, t) {
      const awake = { v: h >= 5 ? "My dear friend! I saved the biggest slice for you. Well, I almost did." : "Welcome to Crumb Café! I'm Barley. Sit anywhere, mind the crumbs." };
      if (!folkChance(isNight() ? 0.8 : 0.35)) return [awake, TALK_MENU];
      return [
        { n: "Barley is snoozing behind the counter. Zzz..." },
        { ask: "What do you do?", choose: [
          { p: "Wake him gently", say: "Barley? Hello?", then: [{ v: "Hm? Oh! Welcome! I was just... resting my eyes. Both of them." }, TALK_MENU] },
          { p: "Ring the bell!", say: null, then: [
            { n: "DING DING DING!" },
            { v: "WHA- who- huh?! Bees?! ...Oh. Hello. My heart. Okay. What can I get you?" },
            { menu: true, max: 1 },
          ] },
          { p: "Let him sleep", say: null, then: [{ n: "{name} tiptoes away. A cookie falls off Barley's tummy." }, TALK_END] },
        ] },
      ];
    },
    prompt: "Ask Barley something?",
    after: BARLEY_NAP,
    topics: [
      { ask: "What's the best cake?", lines: [
        { v: "Honey cake. I was born to make it. On Mondays chocolate wins, but don't tell the honey." },
      ] },
      { ask: "How do you make cocoa?", lines: [
        { v: "Warm milk, cocoa, a bit of sugar, and one marshmallow for luck." },
        { p: "Only one?" },
        { v: "One for luck. The other five are just for fun." },
      ] },
      { ask: "Who comes to the café?", lines: [
        { v: "Everyone! Mrs. Inkwing reads here. Otto drips on the floor. Clover eats the flowers on the tables. I put out extra now." },
      ] },
      { ask: "Did you always bake?", min: 5, lines: [
        { v: "I came from the Hollow Wood with only a jar of honey. Traded half for flour and baked my first cake." },
        { v: "The whole town ate it in one minute. So I stayed." },
      ] },
      { ask: "Teach me a recipe", min: 9, lines: [
        { v: "Butter, sugar, flour, oats, and a sprinkle of patience. That means you wait for them to cool. Hardest step of all." },
      ] },
    ],
    gift: "You're family here now. Take these Sparkles, and don't argue with a bear.",
    bye: "See you soon! Yawn... I might have a little nap now.",
  },

  alpaca: {
    name: "Coco", job: "the salon stylist", room: "salon",
    box: { x: 100, y: 38, w: 22, h: 33 }, face: { x: 99, y: 33 },
    // dramatic: wants to do a style quiz with you
    start(h, t) {
      return [
        { v: folkPick(["Darling, look at you! I'm Coco. I make everybody fluffy.", "You're back! Your fur looks lovely. Who did it? Oh, me!", "My favourite client! Sit, sit."]) },
        { ask: "Coco wants to find your style", choose: [
          { p: "Let's do it!", then: [...cocoQuiz(), { v: "Now go to the mirror and make it happen, darling." }, { menu: true, max: 2 }] },
          { p: "Just chatting today", then: [{ v: "Of course, darling. Gossip is half of hairdressing." }, TALK_MENU] },
        ] },
      ];
    },
    prompt: "Ask Coco something, darling",
    topics: [
      { ask: "How do you get so fluffy?", lines: [
        { v: "Brush every day, dry on warm, and believe in yourself. Fluff comes from the heart, darling." },
      ] },
      { ask: "What's your hardest job?", lines: [
        { v: "Clover. Once a year. She falls asleep, then she snores, then she rolls off the chair." },
      ] },
      { ask: "Where are you from?", min: 3, lines: [
        { v: "The mountains. Very windy. Terrible for hair. I spent years fixing my own fluff, now I fix everyone's." },
      ] },
      { ask: "Bad hair days?", min: 5, lines: [
        { v: "Every Tuesday. Nobody knows why. So I buy a new hat from Madame Moth every Tuesday." },
      ] },
      { ask: "What's real beauty?", min: 9, lines: [
        { v: "Between us? A kind face. Yours is lovely, darling. That's my professional opinion." },
      ] },
    ],
    gift: "Here's a tip for you, darling. A Sparkly tip! Fabulous friends get rewards.",
    bye: "Ciao, darling! Stay fluffy!",
  },

  owl: {
    name: "Mrs. Inkwing", job: "the librarian", room: "library",
    box: { x: 80, y: 18, w: 14, h: 28 }, face: { x: 75, y: 16 },
    // strict and quiet: everything is whispered, being loud ends the chat
    voice: () => "whisper",
    start(h, t) {
      if (folkChance(0.4)) {
        return [
          { v: "Shh. I'm at the best part." },
          { n: "Mrs. Inkwing keeps reading. She turns a page very slowly." },
          { ask: "What do you do?", choose: [
            { p: "Wait patiently", say: null, then: [
              { n: "You wait. A clock ticks. Somewhere a page turns." },
              { v: "...Wonderful ending. Now. Hello, young reader. Hoo." },
              TALK_MENU,
            ] },
            { p: "AHEM!", then: [{ v: "SHHHH.", voice: "loud" }, { n: "Mrs. Inkwing points a wing at the door." }, TALK_END] },
          ] },
        ];
      }
      return [{ v: h >= 6 ? "My dearest bookworm. Hoo. I put a book aside for you." : "Hoo. Welcome to the library. Inside voices, please." }, TALK_MENU];
    },
    prompt: "Whisper a question?",
    topics: [
      { ask: "Can you recommend a book?", lines: [
        { v: "A brave story or a cozy one?" },
        { ask: "Whisper your answer", choose: [
          { p: "brave...", v: "The Lantern Keeper. Small creatures can do big things." },
          { p: "cozy...", v: "Soup for Seven. Read it with a blanket. That's a library rule. Not really." },
        ] },
      ] },
      { ask: "TELL A JOKE! (loudly)", lines: [
        { v: "SHHHHHH.", voice: "loud" },
        { n: "The whole library goes very quiet. Mrs. Inkwing stares at you over her glasses." },
        { v: "Out. Come back when you've found your inside voice." },
        TALK_END,
      ] },
      { ask: "Why do owls love books?", lines: [
        { v: "We're awake all night. Somebody has to read the stars and the stories." },
      ] },
      { ask: "Where do the books come from?", min: 3, lines: [
        { v: "Many came from the Hollow Wood. I carried them one by one. Four thousand trips. Owls are stubborn." },
      ] },
      { ask: "What's your favourite book?", min: 8, lines: [
        { v: "An old book of names. Every friend who came to this town wrote theirs in it. Yours will go in too." },
      ] },
    ],
    gift: "For a quiet reader, hoo. A few Sparkles. Don't use them as bookmarks.",
    bye: "Goodbye. Close the door softly.",
  },

  frog: {
    name: "Lily", job: "who sits on the big lily pad", room: "pond",
    box: { x: 98, y: 48, w: 24, h: 16 }, face: { x: 98, y: 42 },
    // royal: you have to greet the queen properly
    start(h, t) {
      const winter = typeof pondFrozen === "function" && pondFrozen()
        ? [{ v: "Brrr! The pond is frozen, so my kingdom is a skating rink now. Queens wear scarves in winter." }] : [];
      return [
        { v: h >= 6 ? "Ah! My royal knight returns! Ribbit!" : "HALT! Who approaches the Queen of the Lily Pad?" },
        ...winter,
        { ask: "How do you greet a queen?", choose: [
          { p: "Bow", say: null, then: [{ n: "{name} bows very low." }, { v: "How polite! You may speak to the queen." }, TALK_MENU] },
          { p: "Wave", then: [{ v: "A WAVE? To a QUEEN? ...Fine. It was a nice wave. Two questions only." }, { menu: true, max: 2 }] },
          { p: "Ribbit!", then: [{ v: "You speak frog?! Ribbit ribbit! A friend of the court!" }, TALK_MENU] },
          { p: "You're just a frog", then: [{ v: "JUST a frog?! Guards! ...I have no guards. Hmph." }, { n: "Lily turns around on her lily pad." }, TALK_END] },
        ] },
      ];
    },
    prompt: "Ask the queen something?",
    topics: [
      { ask: "Can I be a knight?", lines: [
        { v: "Kneel! I knight you Sir Splashalot! ...Or Lady Splashalot. You pick." },
      ] },
      { ask: "What's it like in the pond?", lines: [
        { v: "Cool, green, a bit muddy. The fish gossip all day. Mostly 'blub', but in a very rude way." },
      ] },
      { ask: "Can you catch flies?", lines: [
        { v: "Thwip! Got one! ...Oh, it was a leaf. Queens don't spit. So I ate it." },
      ] },
      { ask: "Do you know Mossy?", min: 3, lines: [
        { v: "My cousin with the terrible jokes? He visits gardens and tells everyone puns." },
        { ask: "What do you say?", choose: [
          { p: "He's funny!", v: "Don't tell him that! He'll never stop." },
          { p: "His jokes are terrible!", v: "I KNOW! Finally, someone understands." },
        ] },
      ] },
      { ask: "Sing for me?", min: 8, lines: [
        { v: "For my best knight? Ahem... Ribbit-ribbit-riiiiibbit! The royal song. Only friends of the queen hear it." },
      ] },
    ],
    gift: "By royal order, you get Sparkles! I found them at the bottom of my kingdom.",
    bye: "Farewell, brave knight! Ribbit!",
  },

  keeper: {
    name: "Madame Moth", job: "who runs the boutique", room: "boutique",
    box: { x: 68, y: 10, w: 24, h: 18 }, face: { x: 68, y: 8 },
    // dreamy: the lamp keeps stealing her attention
    start(h, t) {
      return [
        { v: folkPick(["Welcome, darling! Everything here is one of a kind. Like you.", "Darling! Back so soon? I adore a returning customer.", "My muse! You inspire my whole new collection."]) },
        ...MOTH_LAMP(),
        TALK_MENU,
      ];
    },
    prompt: "Ask Madame Moth something?",
    after: MOTH_LAMP,
    topics: [
      { ask: "How do you make the clothes?", lines: [
        { v: "I spin silk at night, by the lamp. Moths love a lamp, darling. I once stared at one for three hours. Lovely evening." },
      ] },
      { ask: "What do you think of my outfit?", lines: [
        { v: "Turn around. Slowly. Mm-hm." },
        { ask: "What do you say?", choose: [
          { p: "Be honest!", v: "Honestly? It's charming. Only you could wear it like that." },
          { p: "Is it too much?", v: "Darling, there's no such thing as too much. Only not enough." },
        ] },
      ] },
      { ask: "Do you eat clothes?", min: 3, lines: [
        { v: "Darling! How rude! ...Only a tiny nibble. Of old wool. Once. Like a fashionable cracker." },
      ] },
      { ask: "Design something for me?", min: 9, lines: [
        { v: "I'm already sketching it. Silver threads, a little moon, and pockets for snacks. I know you, darling." },
      ] },
    ],
    gift: "For my favourite client, darling. A few Sparkles. Spend them on something fabulous.",
    bye: "Ciao, darling! Don't let anyone tell you stripes and dots don't match.",
  },

  doctor: {
    name: "Dr. Bramble", job: "the vet", room: "vet",
    box: { x: 98, y: 12, w: 16, h: 24 }, face: { x: 94, y: 10 },
    // very slow, and never in a hurry
    voice: () => "slow",
    start(h, t) {
      return [
        { v: "Hello... there... young... one." },
        { ask: "What do you say?", choose: [
          { p: "Hello, doctor!", then: [{ v: "Let's... see... how you are." }, TALK_MENU] },
          { p: "Can you talk faster?", then: [
            { v: "Tortoises... don't... do... fast." },
            { n: "That took a whole minute." },
            { v: "But... we... are... very... thorough." },
            TALK_MENU,
          ] },
        ] },
      ];
    },
    prompt: "Ask Dr. Bramble something? Take your time.",
    max: 3,
    topics: [
      { ask: "How is my Pal?", lines: [{ v: "{checkup}" }] },
      { ask: "Why did you become a vet?", lines: [
        { v: "When... I was small... I helped a bird... with a sore wing." },
        { v: "It visits... every spring. We're... old friends... now." },
      ] },
      { ask: "Are lollipops healthy?", lines: [
        { v: "Not... really. But being brave... is very healthy." },
      ] },
      { ask: "How old are you?", min: 3, lines: [
        { v: "One hundred... and four. Or five. I stopped... counting... at a hundred." },
      ] },
      { ask: "What's the best medicine?", min: 8, lines: [
        { v: "It isn't... in the cabinet. It's a friend... who cares. You give that... to your Pal... every day." },
      ] },
    ],
    gift: "Doctor's... orders. Take these... Sparkles. One dose.",
    bye: "Take... care. Rest well... eat well.",
  },
};

// ---------- errands: they send you to each other ----------
// from asks you, you go and ask to, then come back to from for Sparkles. needs: this one only after that one.
// Same ids and Sparkles in sql/031_town_errands.sql

const FOLK_ERRANDS = [
  { id: "mitten", from: "cashier", to: "goose", sparkles: 15,
    offer: [{ v: "Oh! Could you do me a favour, dear? Ask Gertie in the park if anybody lost a green mitten. I have seventeen. Seventeen!" }],
    ask: "Mrs. Burrow asks about a green mitten",
    answer: [{ v: "A green mitten? HONK. The ducks found it. They're using it as a hat. Tell her it's fine. The ducks look GREAT." }],
    back: "Gertie says the ducks wear it as a hat",
    done: [{ v: "As a HAT! Oh, that's the best thing I've heard all week! Wait till I tell the till! Beep!" }] },
  { id: "sample", from: "ferret", to: "rabbit", sparkles: 15,
    offer: [{ v: "Um. Could you ask Juniper what today's free sample is? I'm too shy to go next door. She's so... floury." }],
    ask: "Fennel wants to know the free sample",
    answer: [{ v: "Cinnamon buns! Tell Fennel to come herself, I don't bite. I only bite buns." }],
    back: "It's cinnamon buns!",
    done: [{ v: "Cinnamon buns! I KNEW it! Thank you thank you!" }, { n: "Fennel ties a tiny bow on {name}'s ear." }] },
  { id: "bun", from: "rabbit", to: "ferret", needs: "sample", sparkles: 15,
    offer: [{ v: "So Fennel's too shy to visit? Hmph. Then take this warm bun to the gift corner for me. Tell Fennel it's from me!" }],
    ask: "Here's a bun from Juniper!",
    answer: [{ v: "For ME? From JUNIPER?" }, { n: "Fennel holds the bun like treasure." }, { v: "Tell her thank you! Tell her I'll visit! ...Tomorrow. Maybe. Definitely maybe." }],
    back: "Fennel loved the bun",
    done: [{ v: "Hehe! See? Buns make everybody brave. Thanks for being my delivery bunny!" }] },
  { id: "teapot", from: "otter", to: "owl", sparkles: 15,
    offer: [{ v: "There's a teapot at the bottom of my lake. Can you ask the librarian if there's a book about it? I can't go in, I drip on the books." }],
    ask: "Is there a book about a sunken teapot?",
    answer: [{ v: "Hoo. Shelf four. 'Tea Under the Lake'. The teapot belonged to a sea captain who retired here. Tell Otto a snail family lives in it now." }],
    back: "The teapot was a sea captain's",
    done: [{ v: "A SEA CAPTAIN?! I knew that teapot was cool! And it's a snail castle now. Best teapot ever." }] },
  { id: "song", from: "frog", to: "otter", sparkles: 15,
    offer: [{ v: "By royal order! Go to the park lake and ask Otto if he heard the queen singing last night." }],
    ask: "Did you hear Lily singing last night?",
    answer: [{ v: "Heard it? The fish were dancing! Well, wiggling. Tell her it was the best concert of the year!" }],
    back: "Otto says the fish danced",
    done: [{ v: "THE FISH DANCED! Ribbit! Of course they did. I am very talented." }] },
  { id: "scarf", from: "lamb", to: "keeper", sparkles: 15,
    offer: [{ v: "...um... could you ask Madame Moth... if she could knit a scarf... from my wool?... for winter..." }],
    ask: "Could you knit a scarf from Clover's wool?",
    answer: [{ v: "Darling, YES. Lamb wool is the softest in town. Tell her to save her fluff after the next haircut." }],
    back: "Madame Moth said yes!",
    done: [{ v: "she said yes?!... baa!... a scarf of my own fluff... that's so silly... and so nice..." }] },
  { id: "haircut", from: "keeper", to: "alpaca", needs: "scarf", sparkles: 15,
    offer: [{ v: "Darling, I need Clover's wool for her scarf. Ask Coco at the salon when the next haircut is." }],
    ask: "When is Clover's next haircut?",
    answer: [{ v: "Spring, darling. Tell Madame Moth I'll save every curl in a bag with a bow on it." }],
    back: "Coco will save the wool in spring",
    done: [{ v: "A bag with a bow! Coco understands presentation. I'll start sketching the scarf tonight. By the lamp. Ooh, the lamp." }] },
  { id: "honey", from: "bear", to: "doctor", sparkles: 15,
    offer: [{ v: "Yawn... could you ask Dr. Bramble if honey cake is healthy? Asking for... a bear. Me. I'm the bear." }],
    ask: "Is honey cake healthy?",
    answer: [{ v: "In... small... slices. Tell Barley... one slice. Not... five." }],
    back: "One slice, not five",
    done: [{ v: "One?! ...Hmph. Fine. One BIG slice. He didn't say how big." }] },
  { id: "nap", from: "doctor", to: "bear", needs: "honey", sparkles: 15,
    offer: [{ v: "Barley... falls asleep... at work. Tell him... to sleep... at night. Doctor's... orders." }],
    ask: "Dr. Bramble says sleep at night",
    answer: [{ v: "At night? But that's when I bake! ...Okay, okay. A proper nap after the morning buns. Tell him I promise." }],
    back: "Barley promises a proper nap",
    done: [{ v: "Good... A rested bear... is a happy bear. And a less... crumby one." }] },
  { id: "snack", from: "alpaca", to: "cashier", sparkles: 15,
    offer: [{ v: "Darling, my clients get hungry under the dryer. Ask Mrs. Burrow what's half price today. Be brave, she talks a LOT." }],
    ask: "Coco wants to know today's deals",
    answer: [{ v: "For Coco? Today it's {deals}! Oh and tell her the till says hi, and the shell says hi, and..." }, { n: "You slip away while she's still listing who says hi." }],
    back: "Today's deals, from Mrs. Burrow",
    done: [{ v: "Perfect! Snacks for the clients. And you survived Mrs. Burrow. I'm impressed, darling." }] },
];

// ---------- what they say, filled in ----------

function folkHearts(n) {
  return n > 0 ? " " + "\u2665".repeat(Math.min(n, FOLK_MAX_HEARTS)) : "";
}

function folkText(text) {
  if (text.includes("{deals}")) {
    text = text.replace("{deals}", todaysDeals().map(food => (RULES.foods[food].label || food).toLowerCase()).join(" and "));
  }
  if (text.includes("{checkup}")) {
    const stats = currentStats();
    const low = NEEDS.filter(n => stats[n] < 25);
    text = low.length
      ? "Hmm, your Pal is a bit low on " + low.join(" and ") + ". A checkup or a tonic will help, and some rest at home."
      : "Strong heart, shiny eyes, waggly everything. Your Pal is doing great!";
  }
  return talkText(text);
}

function folkHere() {
  return Object.keys(FOLK).filter(id => FOLK[id].room === room);
}

function folkAt(x, y) {
  return folkHere().find(id => inBox(x, y, FOLK[id].box)) || null;
}

function folkSpots() {
  return folkHere().map(id => FOLK[id].box);
}

// ---------- talking ----------
// Extra line kinds on top of v / p / choose (see js/talk.js):
//   { n: "..." }           a little narration, nobody talks
//   { menu: true, max: n } pick what to ask, n questions at most this time
//   { end: true }          the chat is over right now
//   { make: t => [...] }   lines made up on the spot (riddles, quiz result)
//   { do: t => ... }       something happens, then go on
//   { act: t => promise }  asks the database, then goes on (errands)
//   { voice: "whisper" }   how a line looks, also f.voice(hearts) for all of their lines
//   choose: [{ p, say, then }] p is the button, say is what your Pal says (null: nothing)

let folkErrands = null;

async function loadErrands() {
  if (folkErrands) return;
  try {
    folkErrands = await backend.townErrands();
  } catch (e) {
    folkErrands = {};
  }
}

function errandState(id) {
  return (folkErrands && folkErrands[id]) || null;
}

// errand topics for this townsfolk right now: offers, asks from others, and coming back
function folkErrandTopics(id) {
  const topics = [];
  for (const e of FOLK_ERRANDS) {
    const s = errandState(e.id);
    if (e.from === id && !s && (!e.needs || errandState(e.needs) === "done")) {
      const busy = FOLK_ERRANDS.some(o => o.from === id && ["asked", "answered"].includes(errandState(o.id)));
      if (!busy) {
        topics.push({ ask: "Need any help?", errand: true, lines: [
          ...e.offer,
          { ask: "Will you do it?", choose: [
            { p: "Sure, I'll go!", then: [{ act: () => errandStep(e, "take") }, { v: "Thank you! Come back and tell me!" }] },
            { p: "Not today", then: [{ v: "Okay! Maybe another time." }] },
          ] },
        ] });
      }
    }
    if (e.to === id && s === "asked") {
      topics.push({ ask: e.ask, errand: true, lines: [...e.answer, { act: () => errandStep(e, "answer") },
        { n: "Go back and tell " + FOLK[e.from].name + "." }] });
    }
    if (e.from === id && s === "answered") {
      topics.push({ ask: e.back, errand: true, lines: [...e.done, { act: () => errandStep(e, "finish") }] });
    }
  }
  return topics;
}

async function errandStep(e, step) {
  const result = await act(() => backend.errandStep(e.id, step));
  if (!result) return [TALK_END];
  folkErrands = result.errands;
  if (result.state) {
    state = result.state;
    refreshPanel();
  }
  if (step === "take") return [{ n: "New errand: ask " + FOLK[e.to].name + ". You'll find them at the " + ROOMS[FOLK[e.to].room].name + "." }];
  if (step === "finish") {
    music.sfx("pop");
    return [{ n: "Errand done! +" + result.sparkles + " Sparkles" }];
  }
  return [];
}

async function talkToFolk(id) {
  if (talk || busy) return true;
  await loadErrands();
  const result = await act(() => backend.chatWith(id));
  if (!result) return true;
  if (result.state) {
    state = result.state;
    refreshPanel();
  }
  const f = FOLK[id];
  talk = { id, folk: true, lines: [], step: 0, result, speaker: "v", choosing: false, log: [], asked: [], max: null };
  if (result.gift) talk.lines.push({ v: f.gift + " (+" + result.gift + " Sparkles)" });
  talk.lines.push(...(f.start ? f.start(result.friendship, talk) : simpleStart(f, result.friendship)));
  music.sfx("pop");
  showTalkLine();
  return true;
}

// for townsfolk without their own start: hello by how well you know them, then questions
function simpleStart(f, hearts) {
  const lines = [{ v: f.hello[hearts >= 7 ? 2 : hearts >= 3 ? 1 : 0] }];
  if (f.winter && typeof pondFrozen === "function" && pondFrozen()) lines.push({ v: f.winter });
  return [...lines, TALK_MENU];
}

// the folk kinds of lines, true when this took care of it
function folkLine(line) {
  if (line.menu) {
    showFolkMenu(line);
    return true;
  }
  if (line.end) {
    talk.lines.length = talk.step;
    endTalk();
    return true;
  }
  if (line.make) {
    talk.lines.splice(talk.step, 1, ...line.make(talk));
    showTalkLine();
    return true;
  }
  if (line.do) {
    line.do(talk);
    talk.step++;
    showTalkLine();
    return true;
  }
  if (line.act) {
    talk.choosing = true;
    const t = talk;
    line.act(t).then(more => {
      if (talk !== t) return;
      talk.lines.splice(talk.step + 1, 0, ...(more || []));
      talk.choosing = false;
      talk.step++;
      showTalkLine();
    });
    return true;
  }
  if (line.n) {
    talk.speaker = "n";
    talk.started = performance.now();
    $("talk-name").textContent = "";
    $("talk-text").textContent = folkText(line.n);
    $("talk-text").className = "voice-n";
    const more = document.createElement("span");
    more.className = "small";
    more.textContent = "tap to go on";
    $("talk-choices").append(more);
    return true;
  }
  return false;
}

function folkVoice(line) {
  if (!line.v) return "";
  const f = FOLK[talk.id];
  const voice = line.voice || (f.voice ? f.voice(talk.result.friendship) : "");
  return voice ? "voice-" + voice : "";
}

function folkButton(text, onClick, disabled = false) {
  const b = document.createElement("button");
  b.className = "light";
  b.textContent = text;
  b.disabled = disabled;
  b.onclick = e => {
    e.stopPropagation();
    onClick();
  };
  $("talk-choices").append(b);
}

// what you can ask now. Errands always show up, the rest depends on their mood
function showFolkMenu(line) {
  const f = FOLK[talk.id];
  const hearts = talk.result.friendship;
  if (line.max) talk.max = line.max;
  const max = talk.max || f.max || 3;
  talk.choosing = true;
  talk.speaker = "p";
  $("talk-name").textContent = state.pet.name;
  const errands = folkErrandTopics(talk.id).filter(t => !talk.asked.includes(t.ask));
  const left = max - talk.asked.filter(a => !FOLK_ERRANDS.some(e => [e.ask, e.back, "Need any help?"].includes(a))).length;
  const open = left > 0 ? f.topics.filter(t => (t.min || 0) <= hearts && !talk.asked.includes(t.ask)).slice(0, Math.min(3, left)) : [];
  let prompt = talk.asked.length ? (f.again || "Ask " + f.name + " something else?") : (f.prompt || "What should " + state.pet.name + " ask?");
  if (!open.length && !errands.length) prompt = f.enough || f.name + " has talked enough for today.";
  $("talk-text").textContent = prompt;
  for (const topic of [...errands, ...open]) {
    folkButton(topic.ask, () => {
      talk.asked.push(topic.ask);
      const lines = typeof topic.lines === "function" ? topic.lines(talk) : topic.lines;
      const after = !topic.errand && f.after ? f.after(talk) : [];
      talk.lines.splice(talk.step + 1, 0, { p: topic.ask }, ...lines, ...after, TALK_MENU);
      talk.step++;
      showTalkLine();
    });
  }
  const next = f.topics.find(t => (t.min || 0) > hearts);
  if (next && left > open.length && f.locks !== false) folkButton("More to talk about at " + next.min + " \u2665", () => {}, true);
  folkButton(f.byeLabel || "Bye!", () => {
    const lines = f.byeLines ? f.byeLines(hearts) : [{ p: "Bye, " + f.name + "!" }, { v: f.bye }];
    talk.lines.splice(talk.step + 1, 0, ...lines, TALK_END);
    talk.step++;
    showTalkLine();
  });
}

function folkName(id) {
  return FOLK[id].name + folkHearts(talk && talk.folk && talk.id === id ? talk.result.friendship : 0);
}

function endFolkTalk(t) {
  const f = FOLK[t.id];
  pal.hop = 0.4;
  pal.floaters.push({ icon: "heart", x: pal.x + 14, y: pal.y - 4, life: 1 });
  const n = t.result.friendship;
  if (t.result.earned) {
    toast(n >= FOLK_MAX_HEARTS
      ? "You and " + f.name + " are best friends! " + n + " of " + FOLK_MAX_HEARTS + " hearts"
      : "Friendship with " + f.name + ": " + n + " of " + FOLK_MAX_HEARTS + " hearts. Chat again tomorrow for another!");
  } else if (n < FOLK_MAX_HEARTS) {
    toast("You already got a heart from " + f.name + " today. Come back tomorrow!");
  }
}

// big Pal on the left, them in a little picture frame on the right
const folkFrame = document.createElement("canvas");
folkFrame.width = 24;
folkFrame.height = 24;

function grabFolkFace(ctx) {
  if (!talk || !talk.folk) return;
  const face = FOLK[talk.id].face;
  const c = folkFrame.getContext("2d");
  c.clearRect(0, 0, 24, 24);
  c.drawImage(ctx.canvas, face.x, face.y, 24, 24, 0, 0, 24, 24);
}

function drawFolkFace(ctx) {
  const up = talk.speaker === "v" ? Math.floor((performance.now() - talk.started) / 180) % 2 : 0;
  px(ctx, 72, 4 - up, 52, 52, "#241a18");
  px(ctx, 73, 5 - up, 50, 50, "#c9a85a");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(folkFrame, 0, 0, 24, 24, 74, 6 - up, 48, 48);
}

// ---------- the new characters' pictures ----------

function drawGoose(ctx, x, y) {
  const bob = Math.floor(performance.now() / 650) % 2;
  const white = "#e8e0d0";
  px(ctx, x + 7, y + 18, 1, 3, "#d89040");
  px(ctx, x + 11, y + 18, 1, 3, "#d89040");
  px(ctx, x + 6, y + 20, 3, 1, "#d89040");
  px(ctx, x + 10, y + 20, 3, 1, "#d89040");
  px(ctx, x + 3, y + 11, 13, 7, white);
  px(ctx, x + 15, y + 9, 2, 4, white);
  px(ctx, x + 7, y + 12, 8, 4, "#c8bca8");
  px(ctx, x + 4, y + 17, 11, 1, "#b8ae9e");
  px(ctx, x + 5, y + 5 + bob, 3, 7, white);
  px(ctx, x + 2, y + 1 + bob, 7, 5, white);
  px(ctx, x + 4, y + 2 + bob, 1, 1, "#1e1a18");
  px(ctx, x - 1, y + 3 + bob, 3, 2, "#d89040");
  px(ctx, x + 2, y - 1 + bob, 7, 2, "#4e6a3a");
  px(ctx, x, y + bob, 3, 1, "#4e6a3a");
  px(ctx, x + 2, y + 1 + bob, 7, 1, "#3e5a2e");
}

function drawOtter(ctx, x, y) {
  const bob = Math.round(Math.sin(performance.now() / 400));
  const fur = "#7a5a3e";
  px(ctx, x + 2, y + 2 + bob, 2, 2, fur);
  px(ctx, x + 10, y + 2 + bob, 2, 2, fur);
  px(ctx, x + 2, y + 3 + bob, 10, 10, fur);
  px(ctx, x + 4, y + 8 + bob, 6, 4, "#b8a080");
  px(ctx, x + 6, y + 8 + bob, 2, 1, "#2a1e18");
  px(ctx, x + 4, y + 6 + bob, 1, 2, "#1e1a18");
  px(ctx, x + 9, y + 6 + bob, 1, 2, "#1e1a18");
  px(ctx, x + 3, y + 10 + bob, 2, 1, "#c8b8a0");
  px(ctx, x + 9, y + 10 + bob, 2, 1, "#c8b8a0");
  // paws holding a shell
  px(ctx, x + 4, y + 12 + bob, 6, 3, "#e8c8b0");
  px(ctx, x + 5, y + 12 + bob, 4, 1, "#c98a7e");
  px(ctx, x + 2, y + 13 + bob, 2, 2, "#6a4a30");
  px(ctx, x + 10, y + 13 + bob, 2, 2, "#6a4a30");
  px(ctx, x, y + 15, 14, 1, "#8ab0b8");
  px(ctx, x - 2, y + 16, 4, 1, "#8ab0b8");
  px(ctx, x + 12, y + 16, 4, 1, "#8ab0b8");
}

function drawLamb(ctx, x, y) {
  const chew = Math.floor(performance.now() / 400) % 2;
  const wool = "#e8e0d0";
  for (const lx of [4, 7, 13, 16]) px(ctx, x + lx, y + 12, 1, 5, "#3e3a36");
  px(ctx, x + 3, y + 5, 16, 8, wool);
  for (let i = 0; i < 4; i++) px(ctx, x + 4 + i * 4, y + 4, 3, 2, wool);
  px(ctx, x + 18, y + 6, 2, 2, wool);
  px(ctx, x + 6, y + 8, 2, 2, "#d8cfc4");
  px(ctx, x + 12, y + 7, 2, 2, "#d8cfc4");
  // head with a daisy on top
  px(ctx, x, y + 3, 6, 7, "#5e5450");
  px(ctx, x - 1, y + 4, 2, 2, "#4e4440");
  px(ctx, x + 5, y + 4, 2, 2, "#4e4440");
  px(ctx, x + 1, y + 2, 4, 2, wool);
  px(ctx, x + 1, y + 5, 1, 1, "#e8e0c8");
  px(ctx, x + 4, y + 5, 1, 1, "#e8e0c8");
  px(ctx, x + 2, y + 8 + chew, 2, 1, "#c98a7e");
  px(ctx, x + 2, y, 3, 1, "#e8e0d0");
  px(ctx, x + 1, y + 1, 1, 1, "#e8e0d0");
  px(ctx, x + 5, y + 1, 1, 1, "#e8e0d0");
  px(ctx, x + 3, y + 1, 1, 1, "#e8c860");
}

function drawFerret(ctx, x, y) {
  const bob = Math.floor(performance.now() / 550) % 2;
  const fur = "#c8b090";
  px(ctx, x + 4, y + 8, 8, 14, fur);
  px(ctx, x + 5, y + 10, 6, 10, "#a8443a");
  px(ctx, x + 5, y + 10, 6, 1, "#c0504a");
  px(ctx, x + 11, y + 16, 5, 3, fur);
  px(ctx, x + 15, y + 14, 2, 4, "#8a6e4e");
  px(ctx, x + 4, y + 22, 3, 2, "#8a6e4e");
  px(ctx, x + 9, y + 22, 3, 2, "#8a6e4e");
  // head with the dark mask
  px(ctx, x + 3, y + bob, 10, 8, "#e8dcc0");
  px(ctx, x + 3, y - 1 + bob, 2, 2, fur);
  px(ctx, x + 11, y - 1 + bob, 2, 2, fur);
  px(ctx, x + 3, y + 3 + bob, 10, 2, "#6e5438");
  px(ctx, x + 5, y + 3 + bob, 1, 1, "#1e1a18");
  px(ctx, x + 10, y + 3 + bob, 1, 1, "#1e1a18");
  px(ctx, x + 7, y + 5 + bob, 2, 1, "#c98a7e");
  // a little wrapped present in its paws
  px(ctx, x + 1, y + 12, 6, 5, "#6e8aa0");
  px(ctx, x + 3, y + 12, 2, 5, "#e8c860");
  px(ctx, x + 2, y + 11, 4, 1, "#e8c860");
}

function drawAlpaca(ctx, x, y) {
  const tilt = Math.floor(performance.now() / 900) % 2;
  const wool = "#e8d8c0";
  for (const lx of [3, 6, 12, 15]) px(ctx, x + lx, y + 26, 2, 6, "#c8b8a0");
  px(ctx, x + 2, y + 17, 16, 10, wool);
  px(ctx, x + 1, y + 18, 2, 7, wool);
  px(ctx, x + 4, y + 18, 3, 2, "#f0e8dc");
  px(ctx, x + 11, y + 20, 3, 2, "#f0e8dc");
  px(ctx, x + 2, y + 9, 6, 10, wool);
  px(ctx, x + 1, y + 3 + tilt, 8, 7, wool);
  px(ctx, x + 1, y + tilt, 8, 4, "#f4ece0");
  px(ctx, x, y + 1 + tilt, 2, 2, "#f4ece0");
  px(ctx, x + 8, y + 1 + tilt, 2, 2, "#f4ece0");
  px(ctx, x + 1, y - 2 + tilt, 1, 3, "#c8b8a0");
  px(ctx, x + 7, y - 2 + tilt, 1, 3, "#c8b8a0");
  px(ctx, x + 2, y + 5 + tilt, 1, 1, "#1e1a18");
  px(ctx, x + 6, y + 5 + tilt, 1, 1, "#1e1a18");
  px(ctx, x + 3, y + 7 + tilt, 3, 2, "#d8c4a8");
  px(ctx, x + 4, y + 8 + tilt, 1, 1, "#8a5a5a");
  // a comb tucked in the fluff and a pink scarf
  px(ctx, x + 2, y + 15, 6, 2, "#c98a7e");
  px(ctx, x + 7, y + 15, 2, 4, "#c98a7e");
  px(ctx, x + 8, y + 1 + tilt, 3, 1, "#7a8a9a");
  for (let i = 0; i < 3; i++) px(ctx, x + 8 + i, y + 2 + tilt, 1, 1, "#7a8a9a");
}

function drawLily(ctx, x, y) {
  const breathe = Math.floor(performance.now() / 700) % 2;
  px(ctx, x, y + 10, 22, 4, "#4e6a3a");
  px(ctx, x + 2, y + 9, 18, 1, "#5e7a46");
  px(ctx, x + 14, y + 10, 3, 2, "#3e5a2e");
  px(ctx, x + 5, y + 4 - breathe, 12, 7 + breathe, "#6e8a44");
  px(ctx, x + 7, y + 7, 8, 3, "#c8c890");
  px(ctx, x + 5, y + 1, 4, 4, "#6e8a44");
  px(ctx, x + 13, y + 1, 4, 4, "#6e8a44");
  px(ctx, x + 6, y + 2, 2, 2, "#e8e0c8");
  px(ctx, x + 14, y + 2, 2, 2, "#e8e0c8");
  px(ctx, x + 7, y + 2, 1, 1, "#1e1a18");
  px(ctx, x + 14, y + 2, 1, 1, "#1e1a18");
  px(ctx, x + 9, y + 6, 4, 1, "#3e5a2e");
  px(ctx, x + 4, y + 10, 3, 1, "#5e7a3a");
  px(ctx, x + 15, y + 10, 3, 1, "#5e7a3a");
  // a woolly scarf when the pond is frozen
  if (typeof pondFrozen === "function" && pondFrozen()) {
    px(ctx, x + 5, y + 6, 12, 2, "#a8443a");
    px(ctx, x + 14, y + 7, 2, 4, "#a8443a");
    px(ctx, x + 7, y + 6, 1, 2, "#e8c860");
    px(ctx, x + 11, y + 6, 1, 2, "#e8c860");
  }
  // a pink flower crown
  px(ctx, x + 9, y - 1, 4, 2, "#c98a9e");
  px(ctx, x + 10, y - 2, 2, 1, "#e8a8b8");
  px(ctx, x + 10, y, 2, 1, "#e8c860");
}

const FOLK_DRAW = {
  goose: ctx => drawGoose(ctx, 68, 47),
  otter: ctx => drawOtter(ctx, 110, 53),
  lamb: ctx => drawLamb(ctx, 104, 55),
  ferret: ctx => drawFerret(ctx, 61, 45),
  alpaca: ctx => drawAlpaca(ctx, 102, 38),
  frog: ctx => drawLily(ctx, 99, 49),
};

// the new ones stand behind your Pal, after the place itself is drawn
for (const [id, draw] of Object.entries(FOLK_DRAW)) {
  const where = FOLK[id].room;
  const layers = PLACE_DRAW[where];
  if (!layers) continue;
  const back = layers[0];
  layers[0] = ctx => {
    back(ctx);
    draw(ctx);
  };
}

// a line in the hint about who you can talk to
for (const id of Object.keys(FOLK)) {
  const f = FOLK[id];
  const place = PLACES[f.room];
  if (!place || place.hint.includes(f.name)) continue;
  place.hint += " Tap " + f.name + " to chat.";
  ROOMS[f.room].hint = place.hint;
}
