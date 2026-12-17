// The townsfolk: someone to talk to in every place on the Map.
// Tap them and you get a little conversation. You pick what to ask, some questions
// have more choices inside. Talking once a day gives a friendship heart (up to 10),
// and at 3, 6 and 10 hearts they give you Sparkles. Same numbers in sql/026_town_friends.sql
//
// Each one: room, box (where you tap), face (what shows big while talking),
// hello (by how good friends you are), topics (min: hearts you need), gift and bye.
// Lines work like the garden visitors in js/talk.js: v is them, p is your Pal,
// choose gives your Pal a choice, an option can have then: [more lines]

const FOLK_MAX_HEARTS = 10;
const FOLK_GIFTS = { 3: 10, 6: 20, 10: 40 };

const FOLK = {
  goose: {
    name: "Gertie", job: "the park keeper", room: "park",
    box: { x: 66, y: 46, w: 20, h: 24 }, face: { x: 62, y: 44 },
    hello: [
      "Honk! Mind the flowers, little one. Oh, hello! I'm Gertie, I look after the park.",
      "Honk honk! Back again? The swings missed you.",
      "My favourite visitor! Honk! The whole park is brighter when you come.",
    ],
    topics: [
      { ask: "What does a park keeper do?", lines: [
        { v: "I sweep the paths, count the ducks and tell the slide to behave." },
        { p: "How do you tell a slide to behave?" },
        { v: "Firmly. And with a little polish on Sundays." },
      ] },
      { ask: "Are the ducks your friends?", lines: [
        { v: "Cousins, sort of. They're very loud at breakfast." },
        { choose: [
          { p: "Louder than you?", v: "HONK! ...Fair point. Maybe the same." },
          { p: "What do they eat?", v: "Crumbs, mostly. And once, a whole sandwich. Nobody knows whose." },
        ] },
      ] },
      { ask: "What's the best thing in the park?", lines: [
        { v: "Hmm. Let me think." },
        { choose: [
          { p: "The slide!", v: "Fast and shiny. I polish it myself, you know." },
          { p: "The ice cream cart!", v: "Shh, don't tell anyone, but I like the berry one best." },
          { p: "You, Gertie!", v: "Oh! Oh my. Honk. My feathers are blushing." },
        ] },
      ] },
      { ask: "Do you ever go on the swings?", min: 3, lines: [
        { v: "Only at night, when nobody is looking." },
        { p: "Is it fun?" },
        { v: "I flap a little on the way up. It's the closest a park goose gets to flying." },
      ] },
      { ask: "Tell me a park secret", min: 6, lines: [
        { v: "Under the third bench there's a tiny door. Mice live there." },
        { choose: [
          { p: "Can we visit?", v: "Knock twice and say 'cheese, please'. They'll know I sent you." },
          { p: "I'll keep it secret!", v: "Good. A park needs a few secrets to stay magic." },
        ] },
      ] },
      { ask: "Why do you wear a hat?", min: 10, lines: [
        { v: "My granny gave it to me when I got this job. She was the park keeper before me." },
        { p: "{happy}" },
        { v: "One day you'll look after something too. Just be kind and sweep a lot." },
      ] },
    ],
    gift: "You're a proper park friend now. Here, I found these Sparkles by the sandbox!",
    bye: "Off you go! Stay on the path! Well, mostly.",
  },

  otter: {
    name: "Otto", job: "who rents out the rowboat", room: "park_lake",
    box: { x: 108, y: 54, w: 18, h: 16 }, face: { x: 104, y: 48 },
    hello: [
      "Splash! Oh hi! I'm Otto. I look after the rowboat. And the lake. And this shell.",
      "Hey hey! Want to hear about the fish today? They're grumpy.",
      "My best friend! I saved you my second favourite shell. Just kidding, I'm keeping it.",
    ],
    topics: [
      { ask: "What's that shell for?", lines: [
        { v: "Otters keep a favourite rock or shell. I keep mine in my pocket." },
        { p: "You have a pocket?" },
        { v: "A fur pocket! Under my arm. Very useful. Also full of snacks." },
      ] },
      { ask: "Is the lake deep?", lines: [
        { v: "In the middle it's so deep, the fish wear little scarves." },
        { choose: [
          { p: "That's not true!", v: "Have you checked? No? Then it might be." },
          { p: "What colour scarves?", v: "Blue, mostly. Fish are very fashionable." },
        ] },
      ] },
      { ask: "Can you teach me to float?", lines: [
        { v: "Easy! Lie on your back, look at the sky, and think fluffy thoughts." },
        { p: "Like clouds?" },
        { v: "Like clouds. Or marshmallows. Marshmallows float really well." },
      ] },
      { ask: "Do you have a family?", min: 3, lines: [
        { v: "Six brothers and sisters! We hold paws when we sleep so nobody drifts away." },
        { choose: [
          { p: "That's so sweet!", v: "It is. Except my brother snores bubbles." },
          { p: "Can I join?", v: "You'd have to hold paws all night. And get wet. But yes!" },
        ] },
      ] },
      { ask: "What's under the water?", min: 6, lines: [
        { v: "Stones, weeds, an old boot, and a sunken teapot." },
        { p: "A teapot?" },
        { v: "I think someone had a tea party on a boat once. It didn't go well." },
        { choose: [
          { p: "Let's find it!", v: "Deal! Bring a towel. And maybe some biscuits, for the fish." },
          { p: "Poor teapot...", v: "Don't worry, a family of snails lives in it now. It's their castle." },
        ] },
      ] },
      { ask: "What's your dream?", min: 10, lines: [
        { v: "To swim all the way down the river to the sea. Just once." },
        { p: "Will you come back?" },
        { v: "Of course! This lake is home. And you're here." },
      ] },
    ],
    gift: "You're a lake friend now! I found Sparkles on the bottom, they're for you.",
    bye: "Bye! Don't fall in the lake! Unless you want to. It's nice!",
  },

  lamb: {
    name: "Clover", job: "who lives in the meadow", room: "park_meadow",
    box: { x: 104, y: 54, w: 22, h: 17 }, face: { x: 102, y: 48 },
    hello: [
      "Baa... oh! Hello. I'm Clover. Sorry, I was nibbling a daisy.",
      "Baa! You came back! I saved you a flower.",
      "My bestest friend! Baa baa! Let's roll down the hill later!",
    ],
    topics: [
      { ask: "Do you like the meadow?", lines: [
        { v: "I love it. The grass tastes different in every corner." },
        { p: "Which corner is best?" },
        { v: "By the kite. It tastes a bit windy." },
      ] },
      { ask: "Why are you so fluffy?", lines: [
        { v: "I just grow like this! In summer it's a bit warm." },
        { choose: [
          { p: "Can I hug you?", v: "Yes! Everyone says I'm like a pillow. A pillow that baas." },
          { p: "Do you get haircuts?", v: "Once a year at the salon. Coco says I'm her biggest job." },
        ] },
      ] },
      { ask: "Can you fly the kite?", lines: [
        { v: "I tried once. The wind took the kite AND me." },
        { p: "Oh no!" },
        { v: "It was okay. I landed in a hay pile. Best day ever, actually." },
      ] },
      { ask: "Are you ever scared?", min: 3, lines: [
        { v: "Thunder makes me shiver. Then I count the sheep in my head." },
        { choose: [
          { p: "Do sheep count sheep?", v: "Of course! Who do you think counts us? Usually goats." },
          { p: "I'll stay with you next time", v: "Really? Baa... that would make the thunder small." },
        ] },
      ] },
      { ask: "What do you dream about?", min: 6, lines: [
        { v: "Jumping over the moon. But the moon keeps moving." },
        { p: "Maybe it wants to play" },
        { v: "Ooh! Tag with the moon! I'll try tonight." },
      ] },
      { ask: "Will you always be here?", min: 10, lines: [
        { v: "As long as the clover grows. That's what my name means, you know." },
        { p: "{happy}" },
        { v: "Then I'll be here forever. Clover is very stubborn. Like me!" },
      ] },
    ],
    gift: "Baa! You're my good friend now. I found Sparkles in the grass, take them!",
    bye: "Baa-bye! Watch out for the hopscotch, it's slippery after rain.",
  },

  cashier: {
    name: "Mrs. Burrow", job: "the supermarket cashier", room: "market",
    box: { x: 96, y: 14, w: 30, h: 36 }, face: { x: 99, y: 10 },
    hello: [
      "Hello and welcome! I'm Mrs. Burrow. Beep beep, that's my till saying hi.",
      "Oh, it's you! My favourite customer. Don't tell the others.",
      "There you are! I was just telling the till about you. Beep!",
    ],
    topics: [
      { ask: "What are today's deals?", lines: [
        { v: "Today's deals: " + "{deals}" + ". Half price, all day!" },
        { choose: [
          { p: "Ooh, I'll get some!", v: "Smart shopper! The shelves are right behind you." },
          { p: "Why do deals change?", v: "So everyone gets a turn to be cheap. Even the celery." },
        ] },
      ] },
      { ask: "Do you like your job?", lines: [
        { v: "I love it! I scan things, I say hello, I find lost mittens." },
        { p: "Lost mittens?" },
        { v: "Seventeen this week. I keep them in a box. Someday someone will need eleven left mittens." },
      ] },
      { ask: "What's the beeping thing?", lines: [
        { v: "My till! Every food has a little code. The till reads it and goes beep." },
        { choose: [
          { p: "Can I scan something?", then: [
            { v: "Here, scan this carrot. Hold it up... a bit more..." },
            { p: "BEEP!" },
            { v: "Perfect! You're a natural. That one's on the house." },
          ] },
          { p: "Does it ever not beep?", v: "Once it went 'boop'. I took the day off. Very worrying." },
        ] },
      ] },
      { ask: "What should I buy?", lines: [
        { v: "Depends! Is your Pal hungry, or just snacky?" },
        { choose: [
          { p: "Really hungry!", v: "Then something big. Pasta or soup. Fills you right up." },
          { p: "Just snacky", v: "A berry or an apple. Or the gumball machine... but don't tell your teeth." },
          { p: "I don't know!", v: "Fridge first, then shop. That's my rule. Saves Sparkles." },
        ] },
      ] },
      { ask: "Who else shops here?", lines: [
        { v: "Oh, everyone! Gertie the goose buys bread for the ducks. Otto buys snacks for his pocket." },
        { p: "Who's the funniest?" },
        { v: "The owl from the library. She reads every box out loud before she buys it." },
      ] },
      { ask: "Why are badgers stripy?", min: 3, lines: [
        { v: "So we can find each other in the dark. A stripe says 'hello, it's me'." },
        { choose: [
          { p: "I want a stripe!", v: "Hmm, a bit of flour on your nose. There! Very stripy." },
          { p: "Do you live underground?", v: "I have a burrow with eleven rooms. One is only for jam." },
        ] },
      ] },
      { ask: "What's your favourite food?", min: 3, lines: [
        { v: "Honey on toast. Every single day. I'm not even sorry." },
        { p: "Every day?" },
        { v: "Twice on Sundays! Once for me and once for my till. The till doesn't eat it, so I do." },
      ] },
      { ask: "Were you always a cashier?", min: 6, lines: [
        { v: "No! When I was young I dug tunnels. Long ones, under the whole town." },
        { choose: [
          { p: "Where do they go?", then: [
            { v: "One goes to the bakery. Very handy for warm bread." },
            { p: "And the others?" },
            { v: "One goes to the library. And one... I forgot. Maybe we find it together one day." },
          ] },
          { p: "Why did you stop?", v: "My paws got tired, and I missed chatting. Tunnels are bad listeners." },
        ] },
      ] },
      { ask: "Can I help at the till?", min: 6, lines: [
        { v: "Of course! Stand here. Say 'next please!' in your nicest voice." },
        { p: "Next please!" },
        { v: "Lovely! The line's empty, but it felt very official. Thank you, helper." },
      ] },
      { ask: "Do you have a secret?", min: 10, lines: [
        { v: "Lean in... I'm the one who leaves the free sample at the bakery on cold days." },
        { p: "That's you?" },
        { v: "Shh! A warm bun makes a cold day short. That's my whole secret." },
      ] },
    ],
    gift: "You've been so lovely to chat with. Here, a little thank you from the till. Beep!",
    bye: "Have a lovely day! Say hi to the ducks for me.",
  },

  rabbit: {
    name: "Juniper", job: "the supermarket baker", room: "market_bakery",
    box: { x: 26, y: 2, w: 22, h: 26 }, face: { x: 25, y: 3 },
    hello: [
      "Hello hello! I'm Juniper, I bake everything here. Mind the flour, it gets everywhere.",
      "You're back! Just in time, something is in the oven.",
      "My favourite taster! Come, come, I'll tell you a baking secret.",
    ],
    topics: [
      { ask: "What are you baking?", lines: [
        { v: "Right now? Carrot cake. It's always carrot cake on a good day." },
        { choose: [
          { p: "Because you're a rabbit?", v: "Because it's delicious! ...And yes, a little bit because I'm a rabbit." },
          { p: "Can I have some?", v: "Tap the counter, it's in the glass case. Freshest in town!" },
        ] },
      ] },
      { ask: "Why are your ears in the hat?", lines: [
        { v: "Safety! Once a whole ear fell in the cupcake batter." },
        { p: "Oh no!" },
        { v: "Best cupcakes I ever made, though. A bit fluffy." },
      ] },
      { ask: "What's the free sample today?", lines: [
        { v: "A tiny cinnamon bun! Take one, but only one. The scale is watching." },
        { p: "The scale?" },
        { v: "It knows everything. Ask it how many buns you had. Actually, don't." },
      ] },
      { ask: "When do you start baking?", min: 3, lines: [
        { v: "Before the sun! The moon helps me knead." },
        { choose: [
          { p: "Isn't that tiring?", v: "A bit. I nap in the flour sacks after lunch. Very soft." },
          { p: "How does the moon help?", v: "It shines on the dough so I can see. Good moon." },
        ] },
      ] },
      { ask: "Do you know the café baker?", min: 6, lines: [
        { v: "Barley? Of course! We swap recipes every Friday." },
        { p: "Who's the best baker?" },
        { v: "Him for cakes. Me for bread. We agreed. After a long argument. With lots of tasting." },
      ] },
      { ask: "What's your grandma's recipe?", min: 10, lines: [
        { v: "The cupcakes. The secret is... you hum while you stir." },
        { p: "Hum what?" },
        { v: "Anything happy. Grandma hummed the same song for seventy years. Now you know. Don't tell!" },
      ] },
    ],
    gift: "You're my official taster now! Here, take some Sparkles from the tip jar.",
    bye: "Bye bye! Come back when it smells nice. So, always!",
  },

  ferret: {
    name: "Fennel", job: "who wraps presents in the gift corner", room: "market_gifts",
    box: { x: 60, y: 46, w: 18, h: 24 }, face: { x: 57, y: 44 },
    hello: [
      "Ooh! A customer! I'm Fennel. I wrap presents. Want to see a bow?",
      "Hi again! I tied forty bows today. My paws are tingly.",
      "My favourite! I wrapped a box just for you. It's empty, but the wrapping is amazing.",
    ],
    topics: [
      { ask: "Show me a bow!", lines: [
        { v: "Loop, swoop, pull! Ta-da!" },
        { choose: [
          { p: "Wow! So pretty!", v: "Thank you! I practise on my own tail. It's very tidy now." },
          { p: "Can you do it faster?", v: "Loopswooppull! Oops. Now I'm wrapped. Help." },
        ] },
      ] },
      { ask: "What's the best gift?", lines: [
        { v: "Ooh, hard question. What do you think?" },
        { choose: [
          { p: "Something shiny", v: "Raccoon answer! I like it. Shiny things make eyes go sparkly." },
          { p: "Something you made", v: "Yes! The best gifts have a bit of you in them." },
          { p: "A hug", v: "Hugs don't need wrapping. That makes them the most perfect gift." },
        ] },
      ] },
      { ask: "Have you tried the duck ride?", lines: [
        { v: "Every lunch break! Quack quack, bounce bounce." },
        { p: "Doesn't it get boring?" },
        { v: "Never. Some days I pretend it's a dragon. Those are the best days." },
      ] },
      { ask: "Why do you like wrapping?", min: 3, lines: [
        { v: "Because nobody knows what's inside. It's a little mystery for everyone." },
        { p: "Even you?" },
        { v: "Sometimes I wrap with my eyes closed. Then it's a mystery for me too!" },
      ] },
      { ask: "What's in the photo booth?", min: 6, lines: [
        { v: "A stool, a curtain and a camera that flashes. And sometimes a moth." },
        { choose: [
          { p: "A moth?", v: "Madame Moth from the boutique. She takes very serious photos." },
          { p: "Let's take one together!", v: "Yes! Make your silliest face. I'll do my noodle face." },
        ] },
      ] },
      { ask: "What gift would you want?", min: 10, lines: [
        { v: "Nobody ever asks me that." },
        { p: "I'm asking!" },
        { v: "...A friend who visits a lot. Oh wait. I already got that one." },
      ] },
    ],
    gift: "I wrapped you some Sparkles! Okay, it's just Sparkles. But I tried a bow.",
    bye: "Bye bye! Tell everyone gifts are fun!",
  },

  bear: {
    name: "Barley", job: "who runs Crumb Café", room: "cafe",
    box: { x: 82, y: 8, w: 22, h: 24 }, face: { x: 81, y: 7 },
    hello: [
      "Welcome to Crumb Café! I'm Barley. Sit anywhere, mind the crumbs.",
      "Ah, my regular! The usual? Whatever it is, I remember.",
      "My dear friend! I saved the biggest slice for you. Well, I almost did.",
    ],
    topics: [
      { ask: "What's the best cake?", lines: [
        { v: "Honey cake. It's the cake I was born to make." },
        { choose: [
          { p: "Because bears love honey?", v: "Exactly. It's not even a secret. Look at my apron." },
          { p: "What about chocolate?", v: "Chocolate is a very close second. On Mondays it wins." },
        ] },
      ] },
      { ask: "How do you make cocoa?", lines: [
        { v: "Warm milk, cocoa, a bit of sugar, and one marshmallow for luck." },
        { p: "Only one?" },
        { v: "One for luck. The other five are just for fun." },
      ] },
      { ask: "Who comes to the café?", lines: [
        { v: "Everyone! The owl reads here. Otto drips on the floor. Clover eats the flowers on the table." },
        { p: "The flowers?!" },
        { v: "I put out extra now. They're her favourite snack." },
      ] },
      { ask: "Why do you bake at night?", min: 3, lines: [
        { v: "The town is quiet, the oven is warm, and I can sing as loud as I want." },
        { choose: [
          { p: "Sing something!", v: "La la LAAA... the cookies are crunchyyy... Okay, that's enough. They're shy." },
          { p: "Don't you get sleepy?", v: "Bears are good sleepers. I sleep all winter. You'll see." },
        ] },
      ] },
      { ask: "Did you always bake?", min: 6, lines: [
        { v: "When I was small I came from the Hollow Wood with only a jar of honey." },
        { p: "What happened?" },
        { v: "I traded half for flour and baked my first cake. The town ate it in one minute. So I stayed." },
      ] },
      { ask: "Can you teach me a recipe?", min: 10, lines: [
        { v: "My special cookies: butter, sugar, flour, oats, and a sprinkle of being patient." },
        { p: "How do I sprinkle patience?" },
        { v: "You wait for them to cool before you eat them. That's the hardest step of all." },
      ] },
    ],
    gift: "You're family here now. Take these Sparkles, and don't argue with a bear.",
    bye: "See you soon! Take a cookie for the road. Kidding, they cost 2.",
  },

  alpaca: {
    name: "Coco", job: "the salon stylist", room: "salon",
    box: { x: 100, y: 38, w: 22, h: 33 }, face: { x: 99, y: 33 },
    hello: [
      "Darling, look at you! I'm Coco. I make everybody fluffy.",
      "Oh, you're back! Your fur is looking lovely. Who did it? Oh, me!",
      "My favourite client! Sit, sit, let me fix that one little hair.",
    ],
    topics: [
      { ask: "How do you get so fluffy?", lines: [
        { v: "Brush every day, dry on warm, and believe in yourself." },
        { choose: [
          { p: "Believe in myself?", v: "Fluff comes from the heart, darling. Then the hair dryer does the rest." },
          { p: "Can I be that fluffy?", v: "Fluffier! Well. Almost. Let's not get carried away." },
        ] },
      ] },
      { ask: "What's your hardest job?", lines: [
        { v: "Clover the lamb. Once a year. It takes all day and three brushes." },
        { p: "Does she sit still?" },
        { v: "She falls asleep. Then she snores. Then she rolls off the chair." },
      ] },
      { ask: "Pick a look for me!", lines: [
        { v: "Ooh, let me see. Turn around. Hmm." },
        { choose: [
          { p: "Something cute", v: "A little bow and fresh fluff. Simple, sweet, perfect." },
          { p: "Something wild", v: "Big hat, sunglasses, a scarf. Walk in like you own the place!" },
          { p: "Something cozy", v: "A soft cardigan and a sleepy face. Like a warm cup of cocoa." },
        ] },
        { v: "The mirror can help you try it. Tap it anytime." },
      ] },
      { ask: "Where are you from?", min: 3, lines: [
        { v: "The mountains, darling. Very windy. Terrible for hair." },
        { p: "Is that why you became a stylist?" },
        { v: "Exactly! I spent years fixing my own fluff. Now I fix everyone's." },
      ] },
      { ask: "Do you ever have a bad hair day?", min: 6, lines: [
        { v: "Every Tuesday. Nobody knows why. It's a mystery." },
        { choose: [
          { p: "What do you do?", v: "Wear a hat and pretend it's a fashion choice. It always works." },
          { p: "You always look great!", v: "Oh stop it. No, keep going. Actually, stop, I'm blushing." },
        ] },
      ] },
      { ask: "What's real beauty?", min: 10, lines: [
        { v: "Between us? The fluff doesn't matter much." },
        { p: "Then what does?" },
        { v: "A kind face. Yours is lovely, darling. That's my professional opinion." },
      ] },
    ],
    gift: "Here's a tip for you, darling. A Sparkly tip! Fabulous friends get rewards.",
    bye: "Ciao, darling! Stay fluffy!",
  },

  owl: {
    name: "Mrs. Inkwing", job: "the librarian", room: "library",
    box: { x: 80, y: 18, w: 14, h: 28 }, face: { x: 75, y: 16 },
    hello: [
      "Hoo. Welcome to the library. I'm Mrs. Inkwing. Inside voices, please.",
      "Ah, my young reader. Hoo. Did you finish your last story?",
      "My dearest bookworm. Hoo! I put a new book aside for you.",
    ],
    topics: [
      { ask: "Can you recommend a book?", lines: [
        { v: "What do you feel like? A brave story or a cozy one?" },
        { choose: [
          { p: "Brave!", v: "Then read The Lantern Keeper. Small creatures can do big things." },
          { p: "Cozy!", v: "Soup for Seven. Read it with a blanket. That's a library rule. Not really." },
          { p: "Funny!", v: "The Map With No Edges. Imagine a map so big it becomes a blanket. Hoo hoo." },
        ] },
      ] },
      { ask: "Why do owls love books?", lines: [
        { v: "We're awake all night. Somebody has to read the stars and the stories." },
        { p: "Do you sleep in the day?" },
        { v: "With one eye open. In case somebody folds a page corner. Hoo." },
      ] },
      { ask: "How many books are here?", lines: [
        { v: "Four thousand and twelve. Thirteen, if you count my diary." },
        { choose: [
          { p: "Can I read your diary?", v: "Hoo! Absolutely not. It's mostly about tea anyway." },
          { p: "Have you read them all?", v: "Twice. Some three times. The good ones you read until they're soft." },
        ] },
      ] },
      { ask: "Where do the books come from?", min: 3, lines: [
        { v: "Many came from the Hollow Wood. I carried them here one by one." },
        { p: "That's so many trips!" },
        { v: "Four thousand trips. Owls are good flyers. And very stubborn." },
      ] },
      { ask: "Can I write a book?", min: 6, lines: [
        { v: "Of course! Every book starts with one small sentence." },
        { choose: [
          { p: "Once upon a time...", v: "Classic. Strong start. I'm already curious. Hoo." },
          { p: "My Pal is the best", v: "An honest start. And true, I think. Keep writing!" },
        ] },
        { v: "When it's done, I'll put it on a shelf. A real library book." },
      ] },
      { ask: "What's your favourite book?", min: 10, lines: [
        { v: "The one I haven't read yet. But... there is one I love." },
        { p: "Which one?" },
        { v: "An old book of names. Every friend who came to this town wrote theirs. Yours will go in too." },
      ] },
    ],
    gift: "For a dedicated reader, hoo. A few Sparkles. Don't use them as bookmarks.",
    bye: "Goodbye, and come back soon. Hoo. Quietly.",
  },

  frog: {
    name: "Lily", job: "who sits on the big lily pad", room: "pond",
    box: { x: 98, y: 48, w: 24, h: 16 }, face: { x: 98, y: 42 },
    hello: [
      "Ribbit! A visitor! I'm Lily. I'm the queen of this lily pad. It's a small kingdom.",
      "Ribbit ribbit! Welcome back to my kingdom.",
      "My royal friend! Ribbit! You can sit on the pad. Mind the edge.",
    ],
    topics: [
      { ask: "You're a queen?", lines: [
        { v: "Of this pad, yes. The kingdom is one frog wide." },
        { choose: [
          { p: "Can I be a knight?", v: "I knight you Sir Splashalot! ...Or Lady Splashalot. You pick." },
          { p: "Where's your crown?", v: "It's a flower. It fell in the water twice today. Queens have hard days." },
        ] },
      ] },
      { ask: "What's it like in the pond?", lines: [
        { v: "Cool, green, a bit muddy. The fish gossip all day." },
        { p: "What do they say?" },
        { v: "Mostly 'blub'. But they say it in a very rude way." },
      ] },
      { ask: "Can you catch flies?", lines: [
        { v: "Thwip! Got one! ...Oh, it was a leaf." },
        { p: "Did you eat it?" },
        { v: "Queens don't spit. So yes. It was very crunchy." },
      ] },
      { ask: "Do you know Mossy?", min: 3, lines: [
        { v: "My cousin with the bad jokes? He visits gardens and tells everyone puns." },
        { choose: [
          { p: "He's funny!", v: "Don't tell him that! He'll never stop. Ribbit." },
          { p: "His jokes are terrible!", v: "I KNOW! Thank you! Finally, someone understands." },
        ] },
      ] },
      { ask: "What do you do at night?", min: 6, lines: [
        { v: "I sing with all the frogs. Every pond in town joins in." },
        { p: "What song?" },
        { v: "Ribbit, ribbit, ribbit. It has a very long middle part." },
      ] },
      { ask: "Will you sing for me?", min: 10, lines: [
        { v: "For my best friend? Ahem... Ribbit-ribbit-riiiiibbit!" },
        { p: "{happy}" },
        { v: "That's the royal song. Only friends of the queen ever hear it." },
      ] },
    ],
    winter: "Brrr! The pond is frozen, so my kingdom is a skating rink now. Queens wear scarves in winter.",
    gift: "By royal order, you get Sparkles! I found them at the bottom of my kingdom.",
    bye: "Farewell, brave knight! Ribbit!",
  },

  keeper: {
    name: "Madame Moth", job: "who runs the boutique", room: "boutique",
    box: { x: 68, y: 10, w: 24, h: 18 }, face: { x: 68, y: 8 },
    hello: [
      "Welcome, darling! I'm Madame Moth. Everything here is one of a kind. Like you.",
      "Darling! Back so soon? I adore a returning customer.",
      "My muse! You inspire my whole new collection, darling.",
    ],
    topics: [
      { ask: "How do you make the clothes?", lines: [
        { v: "I spin silk at night, by the lamp. Moths love a lamp, darling." },
        { choose: [
          { p: "Do you ever get distracted?", v: "Constantly. I once stared at a lamp for three hours. Lovely evening." },
          { p: "Can I learn?", v: "With practice! Start with a scarf. Everyone starts with a scarf." },
        ] },
      ] },
      { ask: "What's in fashion?", lines: [
        { v: "This season: cozy. Cardigans, scarves, a little lace." },
        { p: "And next season?" },
        { v: "Even cozier. Fashion is just getting warmer every year, darling." },
      ] },
      { ask: "What do you think of my outfit?", lines: [
        { v: "Turn around. Slowly. Mm-hm." },
        { choose: [
          { p: "Be honest!", v: "Honestly? It's charming. Only you could wear it like that." },
          { p: "Is it too much?", v: "Too much? Darling, there's no such thing as too much. Only not enough." },
        ] },
      ] },
      { ask: "Do you eat clothes?", min: 3, lines: [
        { v: "Darling! How rude! ...Only a tiny nibble. Of old wool. Once." },
        { p: "Was it good?" },
        { v: "Like a cracker. A fashionable cracker. Now hush, the customers will hear." },
      ] },
      { ask: "Who's your best customer?", min: 6, lines: [
        { v: "Coco from the salon. She buys a new hat every Tuesday." },
        { p: "Why Tuesday?" },
        { v: "She says it's for a bad hair day. Every Tuesday. I don't ask, darling." },
      ] },
      { ask: "Will you design something for me?", min: 10, lines: [
        { v: "I'm already sketching it. Silver threads, a little moon, and pockets for snacks." },
        { p: "Pockets for snacks?" },
        { v: "I know you, darling. Every great outfit has snack pockets." },
      ] },
    ],
    gift: "For my favourite client, darling. A few Sparkles. Spend them on something fabulous.",
    bye: "Ciao, darling! Don't let anyone tell you stripes and dots don't match.",
  },

  doctor: {
    name: "Dr. Bramble", job: "the vet", room: "vet",
    box: { x: 98, y: 12, w: 16, h: 24 }, face: { x: 94, y: 10 },
    hello: [
      "Hello! I'm Dr. Bramble. Let's see how your Pal is doing. Slowly, I'm a tortoise.",
      "Ah, my brave patient. How are we feeling today?",
      "My dear friend! You make my old shell feel young.",
    ],
    topics: [
      { ask: "How is my Pal?", lines: [
        { v: "{checkup}" },
        { choose: [
          { p: "Any tips?", v: "Sleep, good food, a bath now and then, and lots of play. Easy!" },
          { p: "Thank you, doctor!", v: "Anytime. That's what I'm here for. Very slowly." },
        ] },
      ] },
      { ask: "Why did you become a vet?", lines: [
        { v: "When I was small I helped a bird with a sore wing. It flew away happy." },
        { p: "That's lovely!" },
        { v: "It visits me every spring. It's a very old bird now. We're old friends." },
      ] },
      { ask: "Are lollipops healthy?", lines: [
        { v: "Hmm. Not really. But being brave is very healthy." },
        { choose: [
          { p: "So I get one?", v: "Only if you were brave. Were you brave?" },
          { p: "I'll brush my teeth after", v: "Excellent answer! You'll be a doctor one day." },
        ] },
      ] },
      { ask: "How old are you?", min: 3, lines: [
        { v: "One hundred and four. Or five. I stopped counting at a hundred." },
        { p: "Wow!" },
        { v: "Tortoises take their time with everything. Even birthdays." },
      ] },
      { ask: "What's inside your shell?", min: 6, lines: [
        { v: "Me! And a little pocket where I keep a spare stethoscope." },
        { choose: [
          { p: "Can I listen to your heart?", v: "Of course. Hear that? Thump... thump... A slow, happy heart." },
          { p: "Is it cozy?", v: "Very. I nap in there between patients." },
        ] },
      ] },
      { ask: "What's the best medicine?", min: 10, lines: [
        { v: "I'll tell you, since you're a good friend. It isn't in the cabinet." },
        { p: "Where is it?" },
        { v: "Right here. A friend who cares. You already give that to your Pal every day." },
      ] },
    ],
    gift: "Doctor's orders: take these Sparkles. One dose. Very effective.",
    bye: "Take care! Rest well, eat well, and come see me anytime.",
  },
};

// ---------- what they say, filled in ----------

function folkHearts(n) {
  return n > 0 ? " " + "\u2665".repeat(Math.min(n, FOLK_MAX_HEARTS)) : "";
}

function folkHello(f, hearts) {
  return f.hello[hearts >= 7 ? 2 : hearts >= 3 ? 1 : 0];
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

async function talkToFolk(id) {
  if (talk || busy) return true;
  const result = await act(() => backend.chatWith(id));
  if (!result) return true;
  if (result.state) {
    state = result.state;
    refreshPanel();
  }
  const f = FOLK[id];
  const lines = [{ v: folkHello(f, result.friendship - (result.earned ? 1 : 0)) }];
  if (f.winter && typeof pondFrozen === "function" && pondFrozen()) lines.push({ v: f.winter });
  if (result.gift) lines.push({ v: f.gift + " (+" + result.gift + " Sparkles)" });
  lines.push({ menu: true });
  talk = { id, folk: true, lines, step: 0, result, speaker: "v", choosing: false, log: [], asked: [] };
  music.sfx("pop");
  showTalkLine();
  return true;
}

// what you can ask now: up to 3 things you haven't asked yet, then a lock if more need hearts
function showFolkMenu() {
  const f = FOLK[talk.id];
  const hearts = talk.result.friendship;
  const choices = $("talk-choices");
  talk.choosing = true;
  talk.speaker = "p";
  $("talk-name").textContent = state.pet.name;
  $("talk-text").textContent = talk.asked.length ? "Ask " + f.name + " something else?" : "What should " + state.pet.name + " ask?";
  const open = f.topics.filter(t => (t.min || 0) <= hearts && !talk.asked.includes(t.ask)).slice(0, 3);
  for (const topic of open) {
    const b = document.createElement("button");
    b.className = "light";
    b.textContent = topic.ask;
    b.onclick = e => {
      e.stopPropagation();
      talk.asked.push(topic.ask);
      talk.lines.splice(talk.step + 1, 0, { p: topic.ask }, ...topic.lines, { menu: true });
      talk.step++;
      showTalkLine();
    };
    choices.append(b);
  }
  const next = f.topics.find(t => (t.min || 0) > hearts);
  if (next && open.length < 3) {
    const lock = document.createElement("button");
    lock.className = "light";
    lock.disabled = true;
    lock.textContent = "More to talk about at " + next.min + " \u2665";
    choices.append(lock);
  }
  const bye = document.createElement("button");
  bye.className = "light";
  bye.textContent = "Bye!";
  bye.onclick = e => {
    e.stopPropagation();
    talk.lines.splice(talk.step + 1, 0, { p: "Bye, " + f.name + "!" }, { v: f.bye });
    talk.step++;
    showTalkLine();
  };
  choices.append(bye);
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
