// More things to talk about when a visitor comes back, so no two chats start or end the same way.
// hello: what the visitor says first, "new" for visits 2 to 4, "regular" for 5 to 9, "old" for 10 and more
// weather and time: said instead of hello now and then, when it fits
// chats: more topics on top of TALKS, friendChat only once you are good friends
// bye: more answers to each goodbye, next to the ones in VISITOR_MOODS. ask: a goodbye only for this visitor
// care: what the visitor says when your Pal is hungry, sleepy or bored

const VISITOR_EXTRA = {
  sparrow: {
    short: "Pip",
    hello: {
      new: ["Cheep! Me again. The fence missed me.", "Hello hello! Do you mind if I sit on post number nine?"],
      regular: ["Cheep! I told all the birds about your garden. Only two believed me.", "I'm back! I practised a new song on the way here."],
      old: ["Home sweet fence. I mean, hello friend!", "You know, I think this is my favourite place in the whole sky."],
    },
    weather: {
      rain: "Cheep... my feathers are soggy. I'll sing a wet song today.",
      snow: "Brrr! Look, I'm a fluffy ball! I puffed up all my feathers.",
      sunny: "Sunny day! I've been singing since breakfast and I'm not stopping.",
      windy: "Whoooa! The wind blew me here sideways. Hello!",
    },
    time: {
      morning: "Morning! Early birds get the worms. I got a crumb. Close enough.",
      night: "Shh... I'm not supposed to be up this late. Don't tell the owl.",
    },
    chats: [
      [
        { v: "Can I ask you something? Do you think my song is too loud?" },
        { choose: [
          { p: "It's perfect!", v: "Perfect?! I'm going to sing it twice as loud now." },
          { p: "Maybe a tiny bit.", v: "Hmm. A tiny bit. I can do tiny. I'll sing it to a ladybird." },
        ] },
      ],
      [
        { v: "I found a shiny button today. I don't know what it's for." },
        { p: "Maybe a raccoon dropped it." },
        { v: "Then I'll keep it safe until a raccoon asks. That's only fair." },
      ],
    ],
    friendChat: [
      { v: "I wrote a song just for you. It goes: cheep, cheep, {name}, cheep." },
      { p: "{happy}" },
      { v: "It has a second verse but it's the same as the first one." },
    ],
    bye: {
      kind: ["Bye! I'll practise a goodbye song for next time."],
      snack: ["Seeds! I'll share them with the fence posts. Not really. Thank you!"],
      busy: ["Busy busy. Okay. I'll come when you're less busy. Cheep."],
    },
    ask: "Sing me a new song next time, Pip!",
    care: "You look tired. I'll sing you something soft so you can rest.",
  },
  ladybird: {
    short: "Dot",
    hello: {
      new: ["Hello! It's me, Dot. Down here, by your foot.", "I came back! I counted, and this is visit number... a few."],
      regular: ["Good day! All seven spots are present and very happy to see you.", "I brought my best bow today. Ready? *bows*"],
      old: ["My favourite giant! I mean that nicely.", "I tell everyone about you. Even the snail, and that takes a long time."],
    },
    weather: {
      rain: "One raindrop hit me and I rolled all the way here. Hello!",
      snow: "Is this snow? It's bigger than me. I'm hiding under a leaf.",
      sunny: "Ooh, sun! My spots get warm and toasty.",
      windy: "Hold on to me! I'm very light and the wind is very strong!",
    },
    time: {
      morning: "Good morning! I just counted my spots. Still seven.",
      night: "It's dark. Are my spots still there? I can't see them.",
    },
    chats: [
      [
        { v: "Can I tell you a secret? Sometimes I wish I had eight spots." },
        { choose: [
          { p: "Seven is the best number.", v: "You're right! Seven is lucky. I'm lucky. Hooray!" },
          { p: "I could draw one on you.", v: "Oh! A pretend spot! Nobody would know. Except me. And you." },
        ] },
      ],
      [
        { v: "I climbed a whole flower today. From the bottom to the top." },
        { p: "That's like a mountain for you!" },
        { v: "It was a very tall mountain. It smelled nice though." },
      ],
    ],
    friendChat: [
      { v: "I named one of my spots after you. The middle one." },
      { p: "{happy}" },
      { v: "Now you're always with me. Even when I fly away." },
    ],
    bye: {
      kind: ["Bye! I'll fly back. If the wind lets me."],
      snack: ["Thank you! I'll eat it slowly. One crumb a day."],
      busy: ["That's okay. Small things are good at waiting."],
    },
    ask: "Count your spots for me tomorrow, Dot!",
    care: "Oh dear, you look sleepy. Lie down, I'll guard you. I'm very fierce.",
  },
  snail: {
    short: "Slowpoke",
    hello: {
      new: ["Hello... again... I left... yesterday...", "I'm here... I started... coming... last week..."],
      regular: ["My favourite... garden... the grass... is so... soft...", "I made... a shiny trail... all the way... from the gate..."],
      old: ["Friend... I came... the fast way... it only took... a day...", "Home... I mean... hello..."],
    },
    weather: {
      rain: "Rain... the best... weather... I can go... super fast...",
      snow: "Too cold... I'm staying... in my shell... but I can... still chat...",
      sunny: "So... sunny... I'm hiding... in the shade... hello...",
      windy: "The wind... blew me... one whole leaf... closer...",
    },
    time: {
      morning: "Good... morning... or is it... afternoon... already...",
      night: "Good... night... I mean... good evening... I'm early...",
    },
    chats: [
      [
        { v: "I had... a race... with a leaf..." },
        { choose: [
          { p: "Did you win?", v: "No... but I... came second... out of two..." },
          { p: "Leaves are fast!", v: "They cheat... they fly..." },
        ] },
      ],
      [
        { v: "Do you... ever... just... sit..." },
        { p: "Sometimes!" },
        { v: "It's... the best... thing... to do..." },
      ],
    ],
    friendChat: [
      { v: "I've been... thinking... for a week..." },
      { p: "About what?" },
      { v: "You're... my best... friend... there... I said it..." },
    ],
    bye: {
      kind: ["I'll be back... before... you know it... or after..."],
      snack: ["A strawberry... for me... I'll finish it... by spring..."],
      busy: ["Oh... I'll go... it will take... a while..."],
    },
    ask: "Take your time getting home, Slowpoke!",
    care: "You look... tired... like me... always... have a nap...",
  },
  frog: {
    short: "Mossy",
    hello: {
      new: ["Ribbit! Guess who? Hint: it's a frog.", "Hop hop! I'm back with fresh jokes."],
      regular: ["My favourite audience! Ready for a joke?", "Ribbit! Your pond waved at me. Ponds can't wave. Or can they?"],
      old: ["Best friend! I saved you the front row seat on my lily pad.", "Ribbit! I don't even need a joke, I'm just happy to see you."],
    },
    weather: {
      rain: "Rain! Free bath! Best weather for a frog!",
      snow: "Brr, I'm a frogsicle. Warm me up with a laugh?",
      sunny: "Too sunny. My skin likes it damp. I'll sit in your shade.",
      windy: "The wind stole my joke! It was about a toad. Now it's gone.",
    },
    time: {
      morning: "Morning! I was up before the sun. I croaked it awake.",
      night: "Ribbit! Night is when the best frogs sing.",
    },
    chats: [
      [
        { v: "Okay, joke time. What's a frog's favourite drink?" },
        { choose: [
          { p: "Croak-a-cola?", v: "Hey! That's my joke! How did you know?" },
          { p: "I don't know!", v: "Croak-a-cola! Ribbit ribbit ha!" },
        ] },
      ],
      [
        { v: "I tried to catch the moon in the pond last night." },
        { p: "Did you get it?" },
        { v: "I got wet. The moon is still up there. Smug." },
      ],
    ],
    friendChat: [
      { v: "Can I tell you something serious? No jokes." },
      { p: "Of course." },
      { v: "Your laugh is my favourite sound. Okay, that's enough serious. Ribbit!" },
    ],
    bye: {
      kind: ["Toad-ally see you soon! Ha!"],
      snack: ["A snack? You're un-frog-gettable!"],
      busy: ["Oh. Okay. I'll just hop it then."],
    },
    ask: "Bring a new joke next time, Mossy!",
    care: "You look sleepy. Want me to croak you a lullaby? It's mostly ribbits.",
  },
  moth: {
    short: "Duster",
    hello: {
      new: ["Hello... your lights look lovely tonight.", "I'm back. I left a bit of dust on your window. Sorry."],
      regular: ["I flew right past the street lamps. Yours is better.", "Hello again. Do you mind if I sit near the light?"],
      old: ["My favourite glow in the whole town. And my favourite friend.", "I'd fly anywhere for your garden. Even past the big moon."],
    },
    weather: {
      rain: "My wings are heavy with rain. I'll dry them near your lamp.",
      snow: "Snowflakes look like moths. I said hello to three of them.",
      sunny: "The sun is a very big lamp. Too big. I'm a bit dizzy.",
      windy: "The wind took me the long way. I saw a lot of lamps.",
    },
    time: {
      morning: "Is it morning? I should be asleep. But I wanted to say hi.",
      night: "Ah, night. My favourite time. Your windows glow so warmly.",
    },
    chats: [
      [
        { v: "Do you ever wonder what the moon is made of?" },
        { choose: [
          { p: "Cheese!", v: "Cheese? Then it must be a very old cheese." },
          { p: "Light, like a lamp.", v: "That's what I think too. The biggest lamp of all." },
        ] },
      ],
      [
        { v: "I used to live near the Hollow Wood lanterns. There were thousands." },
        { p: "That sounds beautiful." },
        { v: "It was. Now I have your lamp. That's enough for me." },
      ],
    ],
    friendChat: [
      { v: "I never told anyone, but I'm scared of the dark." },
      { p: "You can always come here." },
      { v: "That's why I keep coming. You're my lamp." },
    ],
    bye: {
      kind: ["I'll follow your light back here."],
      snack: ["A crumb of shortbread. Dusty. Perfect."],
      busy: ["I'll flutter off. Quietly. Like always."],
    },
    ask: "I'll leave the lamp on for you, Duster.",
    care: "You look tired. The light is soft here. Close your eyes a while.",
  },
  mole: {
    short: "Burrow",
    hello: {
      new: ["*pops out of the ground* Oh. It's you. Hi.", "Dug here again. Your soil is good soil."],
      regular: ["Found a button, two pebbles and you. Good day.", "Hi. I made a new tunnel. It's a shortcut. To here."],
      old: ["*pops up* My favourite hole in the world. I mean garden. Hi friend.", "I don't like the surface much. I like it here though."],
    },
    weather: {
      rain: "Rain's coming down, so I'm coming up. Tunnels get puddly.",
      snow: "It's warm underground. You should try it. No? Okay.",
      sunny: "Too bright. *squints* Is that you? Hi.",
      windy: "Windy up here. Underground there's no wind. Just saying.",
    },
    time: {
      morning: "Morning? Underground it's always the same time. Dirt o'clock.",
      night: "Night. Can't tell the difference. Hi anyway.",
    },
    chats: [
      [
        { v: "Found something old under your fence. A key, I think." },
        { choose: [
          { p: "What does it open?", v: "Don't know. Maybe nothing. Maybe something. I'll keep digging." },
          { p: "Can I see?", v: "*holds it up* It's a key. Or a very straight worm. No, key." },
        ] },
      ],
      [
        { v: "Do you know how many worms live under your garden?" },
        { p: "How many?" },
        { v: "Lots. I asked them. They wouldn't stop talking." },
      ],
    ],
    friendChat: [
      { v: "I dug a little room under your garden. For me. When I visit." },
      { p: "Your own room!" },
      { v: "Yeah. Put a pebble in it. Says your name. It's a good pebble." },
    ],
    bye: {
      kind: ["Back down I go. See you. Or hear you. Through the ground."],
      snack: ["Cookie. Better than worms. Don't tell the worms."],
      busy: ["Fine. Busy up here. Not busy down there."],
    },
    ask: "Tell me what you dig up next time, Burrow!",
    care: "You look like you need a lie down. Dirt's comfy. Just saying.",
  },
  squirrel: {
    short: "Pinecone",
    hello: {
      new: ["Hi-hi! Me-again! Did-you-miss-me? I-missed-you!", "Back-already! I-ran! Fast! Hi!"],
      regular: ["HI! I-hid-three-nuts-here! Or-four! Don't-tell!", "Hello-friend! Is-the-tree-still-there? Yes! Good!"],
      old: ["BEST-FRIEND! Hug! No-wait-too-fast! Hug!", "My-favourite-place! My-favourite-friend! My-favourite-everything!"],
    },
    weather: {
      rain: "Wet-tail! Wet-tail! I-look-like-a-mop!",
      snow: "SNOW! I-can't-find-ANY-nuts! Where-did-they-go?!",
      sunny: "Sunny! I-ran-up-six-trees-on-the-way!",
      windy: "WIND! I-flew! Squirrels-can-fly-today!",
    },
    time: {
      morning: "Good-morning! I've-been-up-for-HOURS! Probably!",
      night: "I-should-be-asleep! I-can't-sleep! Hi!",
    },
    chats: [
      [
        { v: "Quick-question! Acorns-or-pinecones?" },
        { choose: [
          { p: "Acorns!", v: "CORRECT! Wait-no-pinecones! No-acorns! Both!" },
          { p: "Pinecones, like your name!", v: "That's-my-name! You-remembered! Best-friend!" },
        ] },
      ],
      [
        { v: "I-hid-a-nut-last-year-and-it-grew-into-a-TREE!" },
        { p: "Wow, you're a farmer!" },
        { v: "I'm-a-forgetful-farmer! The-best-kind!" },
      ],
    ],
    friendChat: [
      { v: "I-stopped. I'm-sitting-still. For-you." },
      { p: "You're so calm!" },
      { v: "One-second-of-calm! Okay-done! Thank-you-for-being-my-friend!" },
    ],
    bye: {
      kind: ["Bye-bye! See-you-in-five-minutes! Or-tomorrow!"],
      snack: ["SNACK-FOR-ME? Hiding-it-right-now! Thank-you!"],
      busy: ["Busy-busy! Me-too! Bye!"],
    },
    ask: "Remember where you hid the nuts, Pinecone!",
    care: "You-look-sleepy! Sleep-is-boring! But-okay-sleep! I'll-be-quiet! Shhh!",
  },
  owl: {
    short: "Hush",
    hello: {
      new: ["Hoo. Good evening, little one.", "I came back to see how your lamp is doing."],
      regular: ["Hoo. Your garden grows wiser every time I come.", "The night is clear. Good for talking."],
      old: ["Ah, my friend. I've been looking forward to this all day. Well, all night.", "Hoo. Seeing you is the best part of my watch."],
    },
    weather: {
      rain: "Rain on the feathers. It reminds me of the Hollow Wood.",
      snow: "Snow makes the night so quiet. I can hear every leaf.",
      sunny: "Too bright for an old owl. I'll keep my eyes half shut.",
      windy: "The wind tells stories tonight. Shall we listen?",
    },
    time: {
      morning: "Hoo. Morning already? I'm up far too late. For you, though.",
      night: "Hoo. The moon is out. A good night to visit.",
    },
    chats: [
      [
        { v: "Do you know why owls say hoo?" },
        { choose: [
          { p: "To say hello?", v: "Close. We're asking who. Who are you. Who is out there. Who needs help." },
          { p: "Because it sounds nice?", v: "Hoo. That too. Never underestimate a nice sound." },
        ] },
      ],
      [
        { v: "In the Hollow Wood, I could see every lantern from my branch." },
        { p: "Do you miss it?" },
        { v: "I miss the light. But I found new light. Right here." },
      ],
    ],
    friendChat: [
      { v: "I'll tell you something I've told nobody. The lanterns didn't go out by themselves." },
      { p: "What happened?" },
      { v: "That is a story for another night. But you'll hear it. I promise." },
    ],
    bye: {
      kind: ["May your lamps burn bright until morning."],
      snack: ["A seed cake. You remember my favourite. Wise."],
      busy: ["Then rest. Even owls must sleep sometime."],
    },
    ask: "Tell me another Hollow Wood story next time, Hush.",
    care: "Your Pal looks weary. Rest now. I'll keep watch.",
  },
  hedgehog: {
    short: "Bramble",
    hello: {
      new: ["Oh. Hi. I came back. Is that okay?", "Um. Hello. I brought nothing. Sorry."],
      regular: ["Hi! I didn't curl up this time. Look!", "I've been looking forward to this. Is that weird?"],
      old: ["*uncurls right away* Hi! My favourite person!", "I'm not shy here anymore. Only here."],
    },
    weather: {
      rain: "Rain makes my spikes droopy. I look silly. Don't look.",
      snow: "So cold... can I curl up near your door?",
      sunny: "Sunny! I'm basking. My belly is getting warm.",
      windy: "The wind rolled me here. Literally. Like a ball.",
    },
    time: {
      morning: "Morning... I usually sleep now. But I wanted to see you.",
      night: "Good evening. Hedgehogs like the night. It's less scary.",
    },
    chats: [
      [
        { v: "Do you think I'm too prickly?" },
        { choose: [
          { p: "You're just right.", v: "Really? *uncurls* Okay. I believe you." },
          { p: "Prickly is cool!", v: "Cool? Nobody ever said that. I'll be extra cool now." },
        ] },
      ],
      [
        { v: "I found a mushroom that looked like a tiny umbrella." },
        { p: "Did you use it?" },
        { v: "I tried. It fell over. I fell over. We both fell over." },
      ],
    ],
    friendChat: [
      { v: "Can I tell you something? You're my first real friend." },
      { p: "{happy}" },
      { v: "I'm not even a little bit prickly right now. Feel. ...Okay, a little bit." },
    ],
    bye: {
      kind: ["Okay. I'll come back. I promise. I mean it."],
      snack: ["An apple slice! For me? *happy snuffle*"],
      busy: ["Right. Sorry. I'll go."],
    },
    ask: "You're always welcome here, Bramble.",
    care: "You look tired. I'll sit here quietly. I'm very good at quiet.",
  },
  fireflies: {
    short: "Glim",
    hello: {
      new: ["Blink blink! We're back! All of us!", "Hello! We counted, and all forty of us came!"],
      regular: ["Blink! We voted to come here again. It was everyone!", "Your garden glows when we're here. And we glow when you're here!"],
      old: ["BLINK BLINK BLINK! That's firefly for best friend!", "We made a new pattern just for you. Watch! *blinks a heart*"],
    },
    weather: {
      rain: "Our lights are flickering in the rain. Don't worry, we're fine!",
      snow: "Snowflakes reflect our light! Everything sparkles!",
      sunny: "It's so bright nobody can see us glowing. Sad blink.",
      windy: "The wind scattered us! Half of us are still coming!",
    },
    time: {
      morning: "Morning! We're dim now. Sleepy blinks.",
      night: "Night time! Our favourite! Blink blink blink!",
    },
    chats: [
      [
        { v: "Can you guess how many of us there are today?" },
        { choose: [
          { p: "Forty?", v: "Forty-one! A new one joined! She's tiny." },
          { p: "A million?", v: "We wish! Blink! We'll tell the others to come." },
        ] },
      ],
      [
        { v: "We spelled your name in the sky last night." },
        { p: "I didn't see it!" },
        { v: "It was very fast. And a bit wrong. But it was for you." },
      ],
    ],
    friendChat: [
      { v: "We talked about it, all forty-one of us." },
      { p: "About what?" },
      { v: "You're our lantern now. We'll always find our way back here." },
    ],
    bye: {
      kind: ["Blink, blink! That means see you soon!"],
      snack: ["A crumb of cake! Enough for all forty-one of us!"],
      busy: ["Dimming our lights. Okay. Bye."],
    },
    ask: "Spell my name in the sky again, Glim!",
    care: "Your Pal looks sleepy. We'll make a soft night light for you.",
  },
  keeper: {
    short: "Keeper",
    hello: {
      new: ["I have returned. Your lights called me.", "Good evening. I felt your lanterns from far away."],
      regular: ["Every time I come, the path is easier to find.", "Your home burns brighter. I am glad."],
      old: ["My friend. I came here first tonight.", "The Hollow Wood remembers you now. So do I."],
    },
    weather: {
      rain: "Rain cannot put out the light of a warm home.",
      snow: "The snow makes your windows glow twice as bright.",
      sunny: "Sunlight. The lanterns rest today.",
      windy: "The wind tested my flame on the way. It held.",
    },
    time: {
      morning: "Dawn. The hour when lanterns are put to sleep.",
      night: "Night falls. Now is when Keepers work.",
    },
    chats: [
      [
        { v: "Do you know what keeps a lantern lit?" },
        { choose: [
          { p: "Oil?", v: "Oil, yes. And someone who remembers to check on it." },
          { p: "Friends?", v: "Friends. You understand more than you know." },
        ] },
      ],
      [
        { v: "I walked the Hollow Wood path last night. One lantern flickered." },
        { p: "Is that good?" },
        { v: "It is the first in a long time. It is very good." },
      ],
    ],
    friendChat: [
      { v: "I want you to have something. Not an object. A promise." },
      { p: "What is it?" },
      { v: "When the Hollow Wood is bright again, you will be the first to see it." },
    ],
    bye: {
      kind: ["Keep your lanterns lit. I will return."],
      snack: ["Warm bread. You remember the old ways."],
      busy: ["As you wish. I will find another light."],
    },
    ask: "Tell me when another lantern lights up.",
    care: "Your Pal is weary. A tired flame needs rest to burn bright.",
  },
  tortoise: {
    short: "Tortoise",
    hello: {
      new: ["Ah. You again. Good. I like people who stay.", "Hello, young one. I came back. Slowly, but I came."],
      regular: ["I have counted our chats. Many. Or a few. I lose count.", "Good day. Your garden is older now. So am I."],
      old: ["Old friend. Your face is my favourite sight.", "I've known you a long time now. Long for you. Short for me."],
    },
    weather: {
      rain: "Rain. Good for the moss on my shell.",
      snow: "In winter I'm supposed to sleep. But I wanted to see you.",
      sunny: "Ah, sun. Perfect for a long sit.",
      windy: "Wind cannot move a tortoise. That is our secret power.",
    },
    time: {
      morning: "Good morning. The best time for slow thoughts.",
      night: "Evening. I'm up past my bedtime. By about a hundred years.",
    },
    chats: [
      [
        { v: "What do you want to be when you're old?" },
        { choose: [
          { p: "Wise, like you.", v: "Wise is easy. You just have to wait a long time and remember things." },
          { p: "Still having fun.", v: "Good answer. The best old ones never stop playing." },
        ] },
      ],
      [
        { v: "When I was young, the Hollow Wood had no name. It was just home." },
        { p: "Who named it?" },
        { v: "The owl's grandmother. Or her grandmother. I forget." },
      ],
    ],
    friendChat: [
      { v: "I'll tell you the secret to a long life." },
      { p: "Please!" },
      { v: "Friends like you. And a good nap after lunch." },
    ],
    bye: {
      kind: ["Go well. I'll be back. Not soon. But I will."],
      snack: ["Lettuce. The finest. You remembered."],
      busy: ["Busy. Hm. In a hundred years you won't remember why."],
    },
    ask: "Take care on your long walk, Tortoise.",
    care: "Your Pal looks tired. Rest is not lazy. Rest is wise.",
  },
};

// your Pal saying hello again, by animal
const PAL_HELLOS = {
  dog: ["{short}! You came back! Best day ever!", "Hi hi! I saved you a spot by the fence!", "{short}! Wanna see me fetch? Watch!"],
  cat: ["Oh. {short}. You're here again. ...Good.", "I wasn't waiting for you. I was just sitting here.", "{short}. Fine. You may sit with me."],
  raccoon: ["{short}! Did you bring anything shiny this time?", "Hey, {short}! I found a cool bottle cap, wanna see?", "{short}! Perfect timing, I was getting bored."],
  snowleopard: ["Welcome back, {short}. It's good to see you.", "{short}. Come, sit. Tell me about your day.", "Ah, {short}. I hoped you'd come."],
  redfox: ["Well, look who's back. Hey, {short}.", "{short}! I had a feeling you'd show up.", "Ha, {short}. Couldn't stay away, huh?"],
  monkey: ["{short}! {short}! {short}!! HI!", "WHOA it's {short}! Swing with me!", "Best visitor ever is BACK! Hi {short}!"],
  waffledeer: ["{short}! Would you like a waffle? I made extra!", "Hello, {short}! Your timing is sweet as syrup.", "{short}! I was just thinking about you. And waffles."],
};

// your Pal saying how it feels, then the visitor's care line
const PAL_FEELINGS = {
  hungry: ["My tummy keeps rumbling, sorry.", "I'm a bit hungry right now.", "Is it snack time? It feels like snack time."],
  tired: ["*yawns* Sorry, I'm really sleepy.", "I can barely keep my eyes open.", "I think I need a nap soon."],
  bored: ["I've been so bored all day!", "There's nothing to do... until now!", "Do you know any games? I'm sooo bored."],
};

// different ways to say each goodbye. snack costs Sparkles, so it always says so
const GOODBYE_WORDS = {
  kind: [
    "Thanks for visiting! Come back soon.",
    "It was so nice to see you!",
    "Bye! Visit again whenever you want.",
    "See you next time, {short}!",
    "You're always welcome here.",
  ],
  snack: [
    "Want to share a snack? (5 Sparkles)",
    "Wait, take a snack for the road! (5 Sparkles)",
    "I saved you a treat! (5 Sparkles)",
    "Hungry, {short}? Let's eat something! (5 Sparkles)",
  ],
  busy: [
    "Sorry, I'm a bit busy right now.",
    "I have to go, sorry.",
    "Not now, {short}, maybe later.",
    "I'm in the middle of something.",
  ],
};
