// The town book. Every building on the Map has a page to fill: café recipe cards, salon ribbons,
// library stickers, pond pebbles, boutique buttons, vet badges, supermarket magnets, park leaves,
// arcade tokens and spa scent jars. A piece comes by itself once you did its thing often enough,
// a full page gives a piece of clothing you can only win there.
// Now and then the one who works there needs a hand (a ! bubble over them): bring a food,
// do something there or play its game. Helping gives Sparkles and counts for the last piece.
// Same ids, counters and numbers as sql/039_town_book.sql, change both!

const TOWN_HELP = { sparkles: 10, chance: 0.6 };

// glyphs drawn on the piece cards. a/A light and dark of the piece colour, k ink, w white, y gold
const BOOK_GLYPHS = {
  bow: [
    "aa...aa",
    "aAa.aAa",
    "aAAkAAa",
    "aAa.aAa",
    "aa.k.aa",
    "..k.k..",
  ],
  star: [
    "...a...",
    "..aaa..",
    "aaaaaaa",
    ".aaAaa.",
    "..aaa..",
    ".aa.aa.",
    "a.....a",
  ],
  moon: [
    "..aaaa.",
    ".aaa...",
    "aaA....",
    "aaA....",
    "aaA....",
    ".aaa...",
    "..aaaa.",
  ],
  book: [
    "aaaaaa.",
    "aAAAAaw",
    "aAyyAaw",
    "aAAAAaw",
    "aAAAAaw",
    "aaaaaaw",
    ".wwwwww",
  ],
  crayon: [
    "...k...",
    "..aaa..",
    "..AAA..",
    "..aaa..",
    "..aaa..",
    "..AAA..",
    "..aaa..",
  ],
  globe: [
    "..aaa..",
    ".aAaaa.",
    "aAAaaAa",
    "aAaaAAa",
    "aaaaAAa",
    ".aaAaa.",
    "..aaa..",
  ],
  owl: [
    "a.....a",
    "aaaaaaa",
    "awkawka",
    "aaayaaa",
    ".aAAAa.",
    ".aAAAa.",
    "..y.y..",
  ],
  pebble: [
    ".......",
    "..aaa..",
    ".aaaaa.",
    "awaaaaa",
    "aaaaaAa",
    ".aaaAA.",
    ".......",
  ],
  stripes: [
    ".......",
    "..aaa..",
    ".AAAAA.",
    "aaaaaaa",
    "AAAAAAA",
    ".aaaaa.",
    ".......",
  ],
  heart: [
    ".aa.aa.",
    "awaaaaa",
    "aaaaaaa",
    "aaaaaaa",
    ".aaaaa.",
    "..aaa..",
    "...a...",
  ],
  shell: [
    "..aaaa.",
    ".aAAAAa",
    "aAaaaAa",
    "aAaAaAa",
    "aAaaAa.",
    ".aAAa..",
    "..aa...",
  ],
  crown: [
    ".......",
    "a..a..a",
    "aa.a.aa",
    "aaaaaaa",
    "aAaaaAa",
    "aaaaaaa",
    ".......",
  ],
  button: [
    ".aaaaa.",
    "aaAAAaa",
    "aAkAkAa",
    "aAAAAAa",
    "aAkAkAa",
    "aaAAAaa",
    ".aaaaa.",
  ],
  paw: [
    ".a.a.a.",
    ".a.a.a.",
    "a.....a",
    "..aaa..",
    ".aaaaa.",
    ".aaaaa.",
    "..a.a..",
  ],
  scale: [
    "...k...",
    ".kkkkk.",
    "k..k..k",
    "a..k..a",
    "aa.k.aa",
    "...k...",
    ".kkkkk.",
  ],
  tooth: [
    ".kkkkk.",
    "kwwwwwk",
    "kwwwwAk",
    "kwwwwwk",
    "kwkkwwk",
    "kwk.kwk",
    ".k...k.",
  ],
  eye: [
    ".......",
    "..kkk..",
    ".kwawk.",
    "kwaAawk",
    ".kwawk.",
    "..kkk..",
    ".......",
  ],
  plus: [
    "..aaa..",
    "..aAa..",
    "aaaAaaa",
    "aAAAAAa",
    "aaaAaaa",
    "..aAa..",
    "..aaa..",
  ],
  leaf: [
    "....aa.",
    "..aaaa.",
    ".aaAaaa",
    "aaAaaa.",
    "aAaaa..",
    "Aaaa...",
    "A......",
  ],
  maple: [
    "...a...",
    "a.aaa.a",
    "aaaAaaa",
    ".aaAaa.",
    "aaaAaaa",
    "...A...",
    "...A...",
  ],
  clover: [
    ".aa.aa.",
    "aaaaaaa",
    ".aaAaa.",
    "aaaaaaa",
    ".aa.aa.",
    "...A...",
    "....A..",
  ],
  feather: [
    ".....aw",
    "....aaw",
    "...aaw.",
    "..aaw..",
    ".aaw...",
    ".Aw....",
    "A......",
  ],
  coin: [
    ".aaaaa.",
    "aAAAAAa",
    "aAaaaAa",
    "aAaAaAa",
    "aAaaaAa",
    "aAAAAAa",
    ".aaaaa.",
  ],
  token: [
    ".aaaaa.",
    "aAAAAAa",
    "aAAyAAa",
    "aAyyyAa",
    "aAAyAAa",
    "aAAAAAa",
    ".aaaaa.",
  ],
  jar: [
    ".kkkkk.",
    ".kAAAk.",
    "k.....k",
    "kaaaaak",
    "kaawaak",
    "kaaaaak",
    ".kkkkk.",
  ],
  glass: [
    ".k...k.",
    ".kwaak.",
    ".kaaak.",
    ".kaaak.",
    ".kaaak.",
    "..kkk..",
    "...k...",
  ],
};

// p: the piece id, n: its name, c: counter, need, how: how to get it, art: [glyph, light, dark] or ["icon", name]
const piece = (id, name, counter, need, how, art) => ({ id, name, counter, need, how, art });

const TOWN_BOOK = {
  cafe: {
    name: "Crumb Café", book: "Recipe cards", helper: "Barley", prize: "crumbapron", frame: "#b08a5a",
    pieces: [
      piece("cafe_honeycake", "Honey cake", "cake", 3, "Have cake at the café 3 times", ["icon", "cupcake"]),
      piece("cafe_cocoa", "Cocoa", "cocoa", 3, "Drink cocoa at the café 3 times", ["icon", "cocoa"]),
      piece("cafe_buns", "Morning buns", "bake", 2, "Bake in the café kitchen 2 times", ["icon", "croissant"]),
      piece("cafe_lemonade", "Lemonade", "lemonade", 2, "Have lemonade on the terrace 2 times", ["glass", "#e8d870", "#c8b040"]),
      piece("cafe_rush", "Rush hour pancakes", "best_cafe", 80, "Score 80 in Café Rush", ["icon", "pancake"]),
      piece("cafe_secret", "Barley's secret", "help_cafe", 2, "Help Barley 2 times", ["icon", "cookie"]),
    ],
  },
  salon: {
    name: "Fluff & Puff salon", book: "Ribbon box", helper: "Coco", prize: "silkbow", frame: "#a87088",
    pieces: [
      piece("salon_rose", "Rose ribbon", "wash", 3, "Get a salon wash 3 times", ["bow", "#d08a9a", "#a85a6a"]),
      piece("salon_moss", "Moss ribbon", "brush", 3, "Get brushed 3 times", ["bow", "#8aa060", "#5a7040"]),
      piece("salon_sky", "Sky ribbon", "pawsoak", 2, "Have a paw soak 2 times", ["bow", "#8ab0c8", "#5a7a98"]),
      piece("salon_sunny", "Sunny ribbon", "bow", 2, "Try the ribbon bows 2 times", ["bow", "#e8c860", "#b08a3a"]),
      piece("salon_plum", "Plum ribbon", "best_salon", 80, "Score 80 in Fluff & Puff", ["bow", "#8a5a8a", "#5a3a5a"]),
      piece("salon_glitter", "Coco's glitter ribbon", "help_salon", 2, "Help Coco 2 times", ["bow", "#f0e0f0", "#c8a0c8"]),
    ],
  },
  library: {
    name: "Library", book: "Sticker album", helper: "Mrs. Inkwing", prize: "owlspecs", frame: "#7a6a4a",
    pieces: [
      piece("library_book", "Storybook sticker", "read", 3, "Read a story 3 times", ["book", "#a8443a", "#7a2a22"]),
      piece("library_moon", "Sleepy moon sticker", "nook", 3, "Rest on the beanbag 3 times", ["moon", "#e8d870", "#b8a040"]),
      piece("library_crayon", "Crayon sticker", "draw", 2, "Draw with crayons 2 times", ["crayon", "#6e8aa0", "#4a6070"]),
      piece("library_globe", "Globe sticker", "globe", 2, "Spin the globe in the star room 2 times", ["globe", "#6e8aa0", "#6e8a4a"]),
      piece("library_star", "Gold star sticker", "best_library", 80, "Score 80 in Quiet Shelves", ["star", "#e8c860", "#b08a3a"]),
      piece("library_owl", "Owl sticker", "help_library", 2, "Help Mrs. Inkwing 2 times", ["owl", "#8a6a4a", "#c8a878"]),
    ],
  },
  pond: {
    name: "Willow pond", book: "Pebbles and shells", helper: "Lily", prize: "lilyhat", frame: "#5a7a6a",
    pieces: [
      piece("pond_grey", "Smooth pebble", "pebbles", 3, "Hunt for pebbles 3 times", ["pebble", "#9a9a90", "#6a6a60"]),
      piece("pond_heart", "Heart pebble", "pondpicnic", 2, "Have a picnic by the pond 2 times", ["heart", "#c8a8a0", "#a88880"]),
      piece("pond_stripe", "Striped pebble", "skipstone", 2, "Skip stones in the reeds 2 times", ["stripes", "#a89a80", "#6a5a4a"]),
      piece("pond_shell", "Snail shell", "feedfish", 2, "Feed the fish from the bridge 2 times", ["shell", "#d8b890", "#a87a50"]),
      piece("pond_gold", "Golden pebble", "best_fish", 100, "Score 100 fishing at the dock", ["pebble", "#e8c860", "#b08a3a"]),
      piece("pond_crown", "Royal pebble", "help_pond", 2, "Help Queen Lily 2 times", ["crown", "#e8c860", "#a8443a"]),
    ],
  },
  boutique: {
    name: "Moth & Velvet boutique", book: "Button tin", helper: "Madame Moth", prize: "velvetbowtie", frame: "#6a3a5a",
    pieces: [
      piece("boutique_rose", "Rose button", "twirl", 3, "Twirl in the boutique 3 times", ["button", "#d08a9a", "#a85a6a"]),
      piece("boutique_moss", "Moss button", "catwalk", 2, "Walk the catwalk 2 times", ["button", "#8aa060", "#5a7040"]),
      piece("boutique_sky", "Sky button", "sew", 2, "Use the sewing machine 2 times", ["button", "#8ab0c8", "#5a7a98"]),
      piece("boutique_gold", "Gold button", "buttons", 2, "Dig in the button jar 2 times", ["button", "#e8c860", "#b08a3a"]),
      piece("boutique_pearl", "Pearl button", "best_boutique", 60, "Score 60 in Outfit Match", ["button", "#f4ead8", "#c8beae"]),
      piece("boutique_moth", "Moth wing button", "help_boutique", 2, "Help Madame Moth 2 times", ["button", "#8a7a9a", "#5a4a6a"]),
    ],
  },
  vet: {
    name: "Paw & Claw clinic", book: "Brave badges", helper: "Dr. Bramble", prize: "stethoscope", frame: "#4a7a8a",
    pieces: [
      piece("vet_paw", "Checkup badge", "checkup", 2, "Have a checkup 2 times", ["paw", "#6e8aa0", "#4a6070"]),
      piece("vet_scale", "Weigh-in badge", "vetscale", 2, "Stand on the vet scale 2 times", ["scale", "#c8beae", "#8a7a6a"]),
      piece("vet_tooth", "Shiny tooth badge", "teeth", 2, "Brush teeth at the vet 2 times", ["tooth", "#f4ead8", "#8ab0c8"]),
      piece("vet_eye", "Sharp eyes badge", "eyetest", 2, "Read the eye chart 2 times", ["eye", "#6e8a4a", "#4e6a30"]),
      piece("vet_heart", "Gentle heart badge", "best_vet", 80, "Score 80 in Gentle Checkup", ["heart", "#c0504a", "#8a2a22"]),
      piece("vet_brave", "Super brave badge", "help_vet", 2, "Help Dr. Bramble 2 times", ["plus", "#f4ead8", "#c0504a"]),
    ],
  },
  market: {
    name: "Supermarket", book: "Fridge magnets", helper: "Mrs. Burrow", prize: "ginghamscarf", frame: "#a8443a",
    pieces: [
      piece("market_apple", "Apple magnet", "trolley", 3, "Ride a trolley 3 times", ["icon", "apple"]),
      piece("market_candy", "Candy magnet", "gumball", 3, "Get a gumball 3 times", ["icon", "candy"]),
      piece("market_bread", "Bread magnet", "sample", 2, "Try a bakery sample 2 times", ["icon", "bread"]),
      piece("market_cheese", "Cheese magnet", "photo", 2, "Use the photo booth 2 times", ["icon", "cheese"]),
      piece("market_milk", "Milk magnet", "duckride", 2, "Ride the duck ride 2 times", ["icon", "milk"]),
      piece("market_carrot", "Golden carrot magnet", "help_market", 2, "Help Mrs. Burrow 2 times", ["icon", "carrot"]),
    ],
  },
  park: {
    name: "Play park", book: "Leaf collection", helper: "Gertie", prize: "feathercap", frame: "#6e7a4a",
    pieces: [
      piece("park_oak", "Oak leaf", "swing", 3, "Go on the swings 3 times", ["leaf", "#8a9a4a", "#5a6a30"]),
      piece("park_maple", "Maple leaf", "slide", 3, "Go down the slide 3 times", ["maple", "#c0603a", "#8a3a22"]),
      piece("park_birch", "Birch leaf", "ducks", 3, "Visit the ducks 3 times", ["leaf", "#d8b850", "#a88a30"]),
      piece("park_willow", "Willow leaf", "boat", 2, "Row the boat on the lake 2 times", ["leaf", "#a8b870", "#6e8a4a"]),
      piece("park_clover", "Lucky clover", "kite", 2, "Fly a kite in the meadow 2 times", ["clover", "#6e9a4a", "#4e6a30"]),
      piece("park_feather", "Gertie's feather", "help_park", 2, "Help Gertie 2 times", ["feather", "#e8e0c0", "#a89a80"]),
    ],
  },
  arcade: {
    name: "Pixel Paws arcade", book: "Prize tokens", helper: "Pip", prize: "pixelshades", frame: "#c45a8a",
    pieces: [
      piece("arcade_bronze", "Bronze token", "claw", 3, "Try the claw machine 3 times", ["coin", "#c0803a", "#8a5a22"]),
      piece("arcade_silver", "Silver token", "dancemat", 2, "Dance on the dance mat 2 times", ["coin", "#c8c8d0", "#8a8a9a"]),
      piece("arcade_gold", "Gold token", "racecar", 2, "Race the race cars 2 times", ["coin", "#e8c860", "#b08a3a"]),
      piece("arcade_pink", "Neon pink token", "skeeball", 2, "Play skee-ball 2 times", ["coin", "#e88ab0", "#c45a8a"]),
      piece("arcade_teal", "Neon teal token", "ballpit", 2, "Jump in the ball pit 2 times", ["coin", "#8ad0c8", "#5ab0a8"]),
      piece("arcade_star", "Pip's star token", "help_arcade", 2, "Help Pip 2 times", ["token", "#4a3a6a", "#2e2a3a"]),
    ],
  },
  spa: {
    name: "Moonpetal spa", book: "Scent jars", helper: "Mrs. Puddle", prize: "cucumbers", frame: "#7a8aa0",
    pieces: [
      piece("spa_rose", "Rose water", "hotspring", 3, "Soak in the hot spring 3 times", ["jar", "#d08a9a", "#a85a6a"]),
      piece("spa_mud", "Mud mask", "mudbath", 2, "Have a mud bath 2 times", ["jar", "#8a6a4a", "#5a4030"]),
      piece("spa_lavender", "Lavender oil", "massage", 2, "Get a massage 2 times", ["jar", "#a890c0", "#705a90"]),
      piece("spa_petal", "Petal salts", "petalbath", 2, "Take a petal bath 2 times", ["jar", "#e8b0b8", "#c07888"]),
      piece("spa_mint", "Mint leaves", "spatea", 2, "Sip flower tea 2 times", ["jar", "#8ab88a", "#5a885a"]),
      piece("spa_moon", "Moon dew", "help_spa", 2, "Help Mrs. Puddle 2 times", ["jar", "#c8d0e8", "#8a98b8"]),
    ],
  },
};

const BOOK_ORDER = ["cafe", "salon", "library", "pond", "boutique", "vet", "market", "park", "arcade", "spa"];

// the one who asks for help in each place, and where they stand
const screenThing = (screen, thing) => () => TOWN_SCREENS[screen].things[thing].box;
const TOWN_HELPERS = {
  cafe: { room: "cafe", box: () => FOLK.bear.box },
  salon: { room: "salon", box: () => FOLK.alpaca.box },
  library: { room: "library", box: () => FOLK.owl.box },
  pond: { room: "pond", box: () => FOLK.frog.box },
  boutique: { room: "boutique", box: () => FOLK.keeper.box },
  vet: { room: "vet", box: () => FOLK.doctor.box },
  market: { room: "market", box: () => FOLK.cashier.box },
  park: { room: "park", box: () => FOLK.goose.box },
  arcade: { room: "arcade_prizes", box: screenThing("arcade_prizes", "pip") },
  spa: { room: "spa", box: () => SPA.lily },
};

// what they ask. Same ids, kinds, targets and n as town_asks in SQL.
// room and box: where to do it, for the Show me button
const TOWN_ASKS = {
  cafe_berries: { kind: "bring", target: "berries", n: 2, say: "Yawn... I'm out of berries for my berry tart. Could you bring me 2 berries? I'd go myself but... the comfy chair...", thanks: "Berries! Now the tart can be tart. Thank you, little one. Mmm." },
  cafe_milk: { kind: "bring", target: "milk", n: 1, say: "The cocoa machine is out of milk again. Could you bring me a milk from your fridge?", thanks: "Milk! The cocoa machine says thank you. It says it in bubbles." },
  cafe_dishes: { kind: "do", target: "dishes", n: 1, say: "The dishes in the kitchen are piling up to the ceiling... could you wash a few? The sink is in the kitchen next door.", room: "cafe_kitchen", box: screenThing("cafe_kitchen", "sink"), thanks: "Sparkly plates! You're hired. Well, not really. But thank you!" },
  cafe_rush: { kind: "play", target: "cafe", n: 1, say: "So many guests today and I'm so sleepy... Could you help serve a round of Café Rush? The menu board starts it.", room: "cafe", box: () => CAFE.board, thanks: "Everyone got their cake. You're a natural. Have a nap on me. I mean... Sparkles." },
  salon_apple: { kind: "bring", target: "apple", n: 2, say: "Darling, I'm making my famous apple shampoo. Could you bring me 2 apples?", thanks: "Fabulous! Your fur will smell like an orchard next time, I promise." },
  salon_dryer: { kind: "do", target: "dryer", n: 1, say: "Darling, the new dryer needs testing. Would your Pal sit under it for a fluff?", room: "salon", box: () => SALON.dryer, thanks: "Look at that volume! The dryer passes. So does your Pal." },
  salon_nails: { kind: "do", target: "nails", n: 1, say: "I got a new claw polish colour! Try it in the spa corner and tell me if it's chic.", room: "salon_spa", box: screenThing("salon_spa", "nails"), thanks: "Chic. Very chic. I knew it." },
  salon_game: { kind: "play", target: "salon", n: 1, say: "Darling, I'm drowning in clients! Could you do a round of Fluff & Puff? The scissors sign starts it.", room: "salon", box: () => SALON.sign, thanks: "Every client fluffy and happy. You have the touch, darling." },
  library_cookie: { kind: "bring", target: "cookie", n: 1, say: "Hoo. I'm a little peckish. Could you bring me a cookie? Shh. And no crumbs on the books.", thanks: "Hoo hoo. A cookie. I'll eat it very quietly. Thank you." },
  library_read: { kind: "do", target: "read", n: 1, say: "Hoo. A little one wants to hear a story but my voice is tired. Could your Pal read one at the shelves?", room: "library", box: () => LIBRARY.shelves, thanks: "Lovely reading. The little one fell asleep smiling. Hoo." },
  library_puppets: { kind: "do", target: "puppets", n: 1, say: "The children's corner is too quiet. Even for me. Could you put on a puppet show there?", room: "library_kids", box: screenThing("library_kids", "puppets"), thanks: "Hoo! I heard giggles. Very small, very good giggles." },
  library_game: { kind: "play", target: "library", n: 1, say: "The book cart is overflowing, hoo. Could you help shelve with Quiet Shelves? The cart starts it.", room: "library", box: () => LIBRARY.cart, thanks: "Every book in its place. That's my favourite thing. Thank you." },
  pond_bread: { kind: "bring", target: "bread", n: 1, say: "Royal decree! The pond ducks demand bread. Bring the queen 1 bread at once! Please.", thanks: "The ducks bow to you. Well, they're eating. It looks like bowing." },
  pond_feed: { kind: "do", target: "feedfish", n: 1, say: "My royal fish are hungry! Go to the little bridge and feed them, by order of the queen.", room: "pond_bridge", box: screenThing("pond_bridge", "fish"), thanks: "My fish are full and happy. You may stay in my kingdom forever." },
  pond_pebbles: { kind: "do", target: "pebbles", n: 1, say: "Oh no! A jewel fell off my crown. Could you hunt in the pebbles for it?", room: "pond", box: () => POND.pebbles, thanks: "That's not my jewel. ...But it's very shiny. I'll keep it. Thank you!" },
  pond_fish: { kind: "play", target: "fish", n: 1, say: "There's a big fish who's been rude to me. Go fishing at the dock and teach it some manners!", room: "pond", box: () => POND.dock, thanks: "Hah! That'll teach it. Ribbit." },
  boutique_sew: { kind: "do", target: "sew", n: 1, say: "Darling, a button popped off my best coat. Could you sew it back on in the sewing room?", room: "boutique_sewing", box: screenThing("boutique_sewing", "machine"), thanks: "Perfect stitches. You could work here. Not yet, but one day." },
  boutique_catwalk: { kind: "do", target: "catwalk", n: 1, say: "I put new lights on the catwalk. Someone has to test them, and you have the walk, darling.", room: "boutique_catwalk", box: screenThing("boutique_catwalk", "catwalk"), thanks: "The lights love you. I love the lights. Ooh, lights." },
  boutique_fabric: { kind: "do", target: "fabric", n: 1, say: "I can't choose a fabric for my next dress. Go feel them in the sewing room and tell me which is softest.", room: "boutique_sewing", box: screenThing("boutique_sewing", "fabric"), thanks: "The velvet! Of course. You have taste, darling." },
  boutique_game: { kind: "play", target: "boutique", n: 1, say: "The mannequin looks so plain. Could you dress it up with Outfit Match? Tap the mannequin.", room: "boutique", box: () => BOUTIQUE.mannequin, thanks: "Now THAT is a window display. People will stop and stare." },
  vet_carrot: { kind: "bring", target: "carrot", n: 1, say: "A... little bunny patient... won't eat. Could you bring... a carrot? It might help.", thanks: "Crunch crunch... listen to that. Good sign. Thank you... nurse." },
  vet_toys: { kind: "do", target: "vettoys", n: 1, say: "A puppy in the waiting room... is scared. Could you play... with the toys... with him?", room: "vet_waiting", box: screenThing("vet_waiting", "toys"), thanks: "He's wagging... now. Brave puppy. Kind Pal." },
  vet_xray: { kind: "do", target: "xray", n: 1, say: "The X-ray machine... needs a test. Could your Pal... stand in front of it? Doesn't hurt... at all.", room: "vet_teeth", box: screenThing("vet_teeth", "xray"), thanks: "All bones... where they should be. Excellent... skeleton." },
  vet_game: { kind: "play", target: "vet", n: 1, say: "Busy... day. Could you help... with Gentle Checkup? The stethoscope... on the wall.", room: "vet", box: () => VET.stetho, thanks: "Every patient... checked. You'd make... a fine vet." },
  market_trolley: { kind: "do", target: "trolley", n: 1, say: "Oh dear, the trolleys are all over the place again! Could you bring one back for me? Just ride it over, nobody's looking!", room: "market", box: () => MARKET.trolley, thanks: "Back where it belongs! Oh you're a dear. Did I tell you about my seventeen mittens?" },
  market_sample: { kind: "do", target: "sample", n: 1, say: "Juniper made a new sample at the bakery and she wants to know if it's good. Try it and come back!", room: "market_bakery", box: () => BAKERY.sample, thanks: "Tasty? I knew it! I'll tell her. I'll tell everyone. I'll tell the till." },
  market_photo: { kind: "do", target: "photo", n: 1, say: "The photo booth in the gift corner has a new film. Could you test it with a silly face?", room: "market_gifts", box: () => GIFTS.photo, thanks: "Silly faces! The booth works! I'm putting one on the fridge." },
  park_ducks: { kind: "do", target: "ducks", n: 1, say: "HONK. I need the ducks counted. I counted them but they moved. Go count them.", room: "park", box: () => PARK.ducks, thanks: "...That's the right number. Hmph. Good." },
  park_bread: { kind: "bring", target: "bread", n: 1, say: "The ducks are hungry. Bring bread. Not cake. Not candy. BREAD. One.", thanks: "Bread. Correct. The ducks approve. So do I. Barely." },
  park_sandbox: { kind: "do", target: "sandbox", n: 1, say: "Someone made a mess in the sandbox. Go and build something nice there so it looks tidy.", room: "park", box: () => PARK.sandbox, thanks: "A sandcastle. Hmph. It's... a good sandcastle." },
  arcade_cheese: { kind: "bring", target: "cheese", n: 1, say: "Squeak! I've been counting tickets all day and forgot lunch. Could you bring me a cheese?", thanks: "CHEESE! You're the best! I'd give you a million tickets but I only have seven." },
  arcade_claw: { kind: "do", target: "claw", n: 1, say: "Somebody said the claw machine is broken. Can you try it for me? It's by the dance mat.", room: "arcade", box: () => ARCADE.claw, thanks: "It works! Phew. The robot was very worried." },
  arcade_pusher: { kind: "do", target: "coinpush", n: 1, say: "The coin pusher is stuck! Push some coins in and wiggle it free, please!", room: "arcade_prizes", box: screenThing("arcade_prizes", "pusher"), thanks: "Clink clink clink! It's moving again! You're a hero!" },
  spa_berries: { kind: "bring", target: "berries", n: 1, say: "Hello dear. I'm making berry water for the guests. Could you bring me some berries?", thanks: "Lovely. Pink water, so pretty. Thank you, dear." },
  spa_tea: { kind: "do", target: "spatea", n: 1, say: "I made a new flower tea in the tea lounge. Would you taste it and tell me if it's too flowery?", room: "spa_tea", box: screenThing("spa_tea", "tea"), thanks: "Just flowery enough? Wonderful. Ribbit." },
  spa_koi: { kind: "do", target: "koifeed", n: 1, say: "The koi in the moon garden are waiting for breakfast. Would you feed them for me, dear?", room: "spa_garden", box: screenThing("spa_garden", "koi"), thanks: "Happy koi, happy spa. Thank you, dear." },
};

// the clothes for a full page. Only from the town book, free, can't go on the Market
Object.assign(ITEMS, {
  crumbapron: {
    name: "Crumb apron", slot: "top", price: 0, gift: true, townPrize: "cafe",
    x: 0, y: 9, onBody: "bl",
    colors: { w: "#ece0c8", b: "#8a5a30", p: "#c98a7e" },
    rows: [
      "....wwwwwwwwwwww....",
      "....wwwbwwwwwwww....",
      "....wwwwwwwwwbww....",
      "....wwppppwwwwww....",
      "....wwppppwwbwww....",
    ],
  },
  silkbow: {
    name: "Silk bow", slot: "hat", price: 0, gift: true, townPrize: "salon",
    x: 5, y: -3,
    colors: { r: "#d07a9a", R: "#9a4a6a" },
    rows: [
      ".rr....rr.",
      "rRrr..rrRr",
      "rRRrRRrRRr",
      "rRrr..rrRr",
      ".rr....rr.",
    ],
  },
  owlspecs: {
    name: "Owl spectacles", slot: "eyes", price: 0, gift: true, townPrize: "library",
    x: 4, y: 4,
    colors: { y: "#b08a3a", g: "#d8e0e0" },
    rows: [
      "yyyy....yyyy",
      "ygggyyyyyggy",
      "yggy....yggy",
      ".yy......yy.",
    ],
  },
  lilyhat: {
    name: "Lily pad hat", slot: "hat", price: 0, gift: true, townPrize: "pond",
    x: 2, y: -3,
    colors: { g: "#6e8a4a", G: "#4e6a30", p: "#e8a0b0", P: "#c06a8a" },
    rows: [
      ".......pp.......",
      "......pPPp......",
      "..gggggggggg.g..",
      ".gGgggggggggGg..",
      "GGGGGGGGGGGGGGG.",
    ],
  },
  velvetbowtie: {
    name: "Velvet bow tie", slot: "neck", price: 0, gift: true, townPrize: "boutique",
    x: 6, y: 10,
    colors: { v: "#7a3a5a", V: "#4a1a32" },
    rows: [
      "vv....vv",
      "vVvVVvVv",
      "vv....vv",
    ],
  },
  stethoscope: {
    name: "Toy stethoscope", slot: "neck", price: 0, gift: true, townPrize: "vet",
    x: 3, y: 9,
    colors: { k: "#4a6070", s: "#d8d8e0", S: "#8a8a9a" },
    rows: [
      "k............k",
      ".k..........k.",
      "..k........k..",
      "...kkkkkkkk...",
      "..........k...",
      ".........sSs..",
    ],
  },
  ginghamscarf: {
    name: "Gingham scarf", slot: "neck", price: 0, gift: true, townPrize: "market",
    x: 2, y: 10,
    colors: { r: "#a8443a", w: "#f4ead8" },
    rows: [
      "rwrwrwrwrwrwrwrw",
      "wrwrwrwrwrwrwrwr",
      "..........rw....",
      "..........wr....",
    ],
  },
  feathercap: {
    name: "Feather cap", slot: "hat", price: 0, gift: true, townPrize: "park",
    x: 3, y: -4,
    colors: { c: "#6e7a5a", C: "#4e5a3e", f: "#e8e0c0", F: "#b8a888" },
    rows: [
      "..........ff..",
      "...........f..",
      "...cccccc.Ff..",
      "..ccccccccF...",
      "..CCCCCCCCCCCC",
    ],
  },
  pixelshades: {
    name: "Pixel shades", slot: "eyes", price: 0, gift: true, townPrize: "arcade",
    x: 4, y: 5,
    colors: { p: "#c45a8a", t: "#5ab0a8" },
    rows: [
      "pppppppppppp",
      "ptttp..ptttp",
      "ppppp..ppppp",
    ],
  },
  cucumbers: {
    name: "Cucumber slices", slot: "eyes", price: 0, gift: true, townPrize: "spa",
    x: 4, y: 4,
    colors: { g: "#4e6a30", l: "#b8d088", L: "#e8f0c8" },
    rows: [
      ".gg......gg.",
      "gllg....gllg",
      "gLlg....gLlg",
      ".gg......gg.",
    ],
  },
});

// ---------- drawing ----------

function drawBookGlyph(ctx, art, x, y, locked) {
  if (art[0] === "icon") {
    if (!locked) return drawIcon(ctx, art[1], x + 1, y + 1);
    const icon = ICONS[art[1]];
    const shadow = Object.fromEntries(Object.keys(icon.colors).map(k => [k, "#7a6a58"]));
    return drawGrid(ctx, icon.rows, x + 1, y + 1, shadow);
  }
  const rows = BOOK_GLYPHS[art[0]];
  const colors = locked
    ? { a: "#7a6a58", A: "#6a5a4a", k: "#6a5a4a", w: "#7a6a58", y: "#7a6a58" }
    : { a: art[1], A: art[2], k: "#241a18", w: "#f4ead8", y: "#e8c860" };
  drawGrid(ctx, rows, x, y, colors);
}

// a little card with the piece on it, 11 by 11
function drawPieceCard(ctx, page, p, locked) {
  px(ctx, 0, 0, 11, 11, locked ? "#5a4a3e" : page.frame);
  px(ctx, 1, 1, 9, 9, locked ? "#6e5e50" : "#f4ecdc");
  drawBookGlyph(ctx, p.art, 2, 2, locked);
}

// ! in a speech bubble over whoever needs a hand
function drawHelpBubbleAt(ctx, x, y) {
  const ink = "#241a18";
  px(ctx, x + 1, y, 7, 1, ink);
  px(ctx, x + 1, y + 9, 7, 1, ink);
  px(ctx, x, y + 1, 1, 8, ink);
  px(ctx, x + 8, y + 1, 1, 8, ink);
  px(ctx, x + 1, y + 1, 7, 8, "#f4ecdc");
  px(ctx, x + 2, y + 10, 2, 1, ink);
  px(ctx, x + 2, y + 11, 1, 1, ink);
  px(ctx, x + 4, y + 2, 1, 4, "#c0504a");
  px(ctx, x + 4, y + 7, 1, 1, "#c0504a");
}

// ---------- state ----------

// { pieces: [...], asks: { place: { ask, done, have } }, sparkles } from the backend
let bookInfo = null;
// places where you said Not now: tapping them chats again until you come back
const helpSnoozed = new Set();
const BOOK_SEEN_KEY = "pocket-pals-book-seen";

function bookSeen() {
  try {
    return JSON.parse(localStorage.getItem(BOOK_SEEN_KEY) || "null");
  } catch (e) {
    return null;
  }
}

function markBookSeen() {
  if (!bookInfo) return;
  localStorage.setItem(BOOK_SEEN_KEY, JSON.stringify(bookInfo.pieces));
  refreshBookDot();
}

function refreshBookDot() {
  const seen = bookSeen();
  const fresh = bookInfo && seen ? bookInfo.pieces.filter(id => !seen.includes(id)).length : 0;
  $("book-dot").textContent = fresh;
  $("book-dot").classList.toggle("hidden", !fresh);
  $("map-book-dot").textContent = fresh;
  $("map-book-dot").classList.toggle("hidden", !fresh);
}

function bookPlaceOf(pieceId) {
  return BOOK_ORDER.find(id => TOWN_BOOK[id].pieces.some(p => p.id === pieceId));
}

function bookPiece(pieceId) {
  const page = TOWN_BOOK[bookPlaceOf(pieceId)];
  return page && page.pieces.find(p => p.id === pieceId);
}

function placeLocked(place) {
  return !!PREMIUM[place] && !hasPlace(place);
}

// today's open ask in a place, or null
function openAsk(place) {
  const a = bookInfo && bookInfo.asks[place];
  return a && !a.done && TOWN_ASKS[a.ask] && !placeLocked(place) ? a : null;
}

// asks again a moment after something happened, many quick taps make one call
function checkBookSoon() {
  clearTimeout(checkBookSoon.timer);
  checkBookSoon.timer = setTimeout(loadBook, 1200);
}

async function loadBook() {
  if (!state || !state.pet) return;
  let fresh;
  try {
    fresh = await backend.townBook();
  } catch (e) {
    return;
  }
  bookUpdate(fresh);
}

// a new book from the backend: shows what's new and the prizes
function bookUpdate(fresh) {
  bookInfo = { pieces: fresh.pieces, asks: fresh.asks, sparkles: fresh.sparkles };
  // first time ever on this device: what you already have isn't news
  if (bookSeen() === null) localStorage.setItem(BOOK_SEEN_KEY, JSON.stringify(fresh.pieces.filter(id => !fresh.new.includes(id))));
  if ((fresh.new.length || fresh.prizes.length) && fresh.state) {
    state = fresh.state;
    refreshPanel();
  }
  if (fresh.new.length === 1) {
    const p = bookPiece(fresh.new[0]);
    const page = TOWN_BOOK[bookPlaceOf(p.id)];
    toast("New in your Town book: " + p.name + " for the " + page.name + " " + page.book.toLowerCase() + "!");
    music.sfx("chime");
  } else if (fresh.new.length > 1) {
    toast(fresh.new.length + " new pieces in your Town book! Find the Town book on the Map.");
    music.sfx("chime");
  }
  for (const item of fresh.prizes) showBookPrize(item);
  refreshBookDot();
  if (!$("book-box").classList.contains("hidden")) fillBook();
}

function showBookPrize(item) {
  const page = TOWN_BOOK[ITEMS[item].townPrize];
  showPopup("You filled the " + page.book.toLowerCase() + "!",
    page.helper + " gives you the " + ITEMS[item].name + ". You can only get it at the " + page.name +
    ". It's in your Wardrobe and fits every animal.", state.pet.skin);
  const c = $("popup-canvas").getContext("2d");
  c.clearRect(0, 0, 40, 34);
  drawPal(c, state.pet.skin, 10, 12, "happy", false, { [ITEMS[item].slot]: item }, activeDye());
}

// when you get to a place: someone there needs a hand? A new day may have new asks
async function bookArrived(place) {
  helpSnoozed.delete(place);
  await loadBook();
  const a = openAsk(place);
  if (!a) return;
  setTimeout(() => toast(TOWN_BOOK[place].helper + " needs a hand today! Look for the ! and tap them."), 2500);
}

// ---------- in the room ----------

function helpHere() {
  const place = PLACES[room] && PLACES[room].group;
  if (!place || !TOWN_HELPERS[place] || TOWN_HELPERS[place].room !== room || !openAsk(place)) return null;
  return place;
}

function helpBubbleAt(place) {
  const b = TOWN_HELPERS[place].box();
  return { x: Math.round(b.x + b.w / 2) - 4, y: Math.max(1, Math.round(b.y) - 12) };
}

function drawHelpBubble(ctx) {
  const place = helpHere();
  if (!place || talk || minigame) return;
  const b = helpBubbleAt(place);
  const bob = Math.floor(performance.now() / 450) % 2;
  drawHelpBubbleAt(ctx, b.x, b.y - bob);
}

// the bubble always opens the ask, the helper too unless you said Not now
function helpTap(x, y) {
  const place = helpHere();
  if (!place) return false;
  const b = helpBubbleAt(place);
  const onBubble = inBox(x, y, { x: b.x - 3, y: b.y - 3, w: 15, h: 17 });
  if (!onBubble && (helpSnoozed.has(place) || !inBox(x, y, TOWN_HELPERS[place].box()))) return false;
  openHelp(place);
  return true;
}

// ---------- the help window ----------

let helpPlace = null;

const BRING_NAMES = { berries: "berries", milk: "milk", apple: "apples", cookie: "cookie", bread: "bread", carrot: "carrot", cheese: "cheese" };

function askNeed(ask) {
  if (ask.kind === "bring") return ask.n + " " + (BRING_NAMES[ask.target] || ask.target);
  if (ask.kind === "play") return "a round of " + GAMES[ask.target].name;
  return OUTSIDE[ask.target].name.toLowerCase();
}

function openHelp(place) {
  helpPlace = place;
  openBox("help-box");
  fillHelp();
}

function fillHelp() {
  const place = helpPlace;
  const page = TOWN_BOOK[place];
  const a = bookInfo && bookInfo.asks[place];
  const ask = a && TOWN_ASKS[a.ask];
  $("help-title").textContent = page.helper + " needs a hand";
  if (!ask || a.done) {
    $("help-title").textContent = page.helper;
    $("help-text").textContent = a && a.done ? "Thanks again for your help today!" : "Nothing to do right now. Come back another day!";
    $("help-have").textContent = "";
    $("help-give").classList.add("hidden");
    $("help-go").classList.add("hidden");
    return;
  }
  const ready = a.have >= ask.n;
  $("help-text").textContent = "\u201c" + ask.say + "\u201d";
  let have;
  if (ask.kind === "bring") {
    const name = BRING_NAMES[ask.target] || ask.target;
    have = "You have " + a.have + " " + name + ". " + page.helper + " needs " + ask.n + "." +
      (ready ? "" : " Buy some at your fridge or the supermarket.");
  } else {
    have = ready ? "Done! Tap the button to tell " + page.helper + "." : "Not done yet.";
  }
  $("help-have").textContent = have + " Helping gives " + bookInfo.sparkles + " Sparkles and counts for the " + page.book.toLowerCase() + ".";
  $("help-give").classList.remove("hidden");
  $("help-give").textContent = ask.kind === "bring" ? "Give " + askNeed(ask) : "I did it!";
  $("help-give").disabled = !ready;
  const go = $("help-go");
  go.classList.toggle("hidden", ready || ask.kind === "bring");
  go.textContent = ask.kind === "play" ? "Play now" : "Show me where";
}

async function giveHelp() {
  const place = helpPlace;
  const a = bookInfo.asks[place];
  const ask = TOWN_ASKS[a.ask];
  const result = await act(() => backend.helpTown(place));
  if (!result) return;
  closeBoxes();
  questPointerDone("help_" + place);
  bookUpdate(result);
  state = result.state;
  refreshPanel();
  pal.hop = 0.4;
  for (let i = 0; i < 3; i++) pal.floaters.push({ icon: "heart", x: pal.x + 4 + i * 5, y: pal.y - 2 - i * 2, life: 1.2 + i * 0.2 });
  music.sfx("chime");
  toast(TOWN_BOOK[place].helper + ": " + ask.thanks + " (+" + result.got + " Sparkles)");
}

function goHelp() {
  const place = helpPlace;
  const ask = TOWN_ASKS[bookInfo.asks[place].ask];
  if (ask.kind === "play" && PLACES[room] && PLACES[room].group === place) {
    closeBoxes();
    askToPlay(ask.target);
    return;
  }
  goToPlace({ room: ask.room, box: ask.box, note: "Tap here for " + TOWN_BOOK[place].helper }, "help_" + place, "Help");
}

$("help-give").onclick = giveHelp;
$("help-go").onclick = goHelp;
$("help-later").onclick = () => {
  if (helpPlace) helpSnoozed.add(helpPlace);
  closeBoxes();
};

// ---------- the book window ----------

function pieceProgress(p) {
  const n = (state.counters || {})[p.counter] || 0;
  if (p.counter.startsWith("best_")) return n ? "Best so far: " + n : "";
  return Math.min(n, p.need) + " of " + p.need;
}

function bookCard(page, p, have, isNew) {
  const el = document.createElement("div");
  el.className = "piece-card" + (have ? "" : " locked") + (isNew ? " fresh" : "");
  const c = document.createElement("canvas");
  c.width = 11;
  c.height = 11;
  drawPieceCard(c.getContext("2d"), page, p, !have);
  const name = document.createElement("b");
  name.textContent = have ? p.name : "???";
  const how = document.createElement("span");
  how.className = "small";
  how.textContent = have ? "Collected!" : p.how + ". " + pieceProgress(p);
  el.append(c, name, how);
  return el;
}

function prizeCard(page) {
  const item = ITEMS[page.prize];
  const have = state.items.includes(page.prize);
  const el = document.createElement("div");
  el.className = "piece-card prize" + (have ? "" : " locked");
  const c = document.createElement("canvas");
  c.width = 28;
  c.height = 28;
  drawPal(c.getContext("2d"), state.pet.skin, 4, 10, "happy", false, { [item.slot]: page.prize }, activeDye());
  const name = document.createElement("b");
  name.textContent = item.name;
  const how = document.createElement("span");
  how.className = "small";
  how.textContent = have ? "Yours! It's in the Wardrobe" : "Fill the page to win it. Only here!";
  el.append(c, name, how);
  return el;
}

function fillBook() {
  const box = $("book-list");
  box.innerHTML = "";
  if (!bookInfo) {
    box.textContent = "Opening the book...";
    loadBook();
    return;
  }
  const seen = bookSeen() || [];
  const here = PLACES[room] ? PLACES[room].group : null;
  const order = here && TOWN_BOOK[here] ? [here, ...BOOK_ORDER.filter(id => id !== here)] : BOOK_ORDER;
  let total = 0;
  for (const place of order) {
    const page = TOWN_BOOK[place];
    const got = page.pieces.filter(p => bookInfo.pieces.includes(p.id));
    total += got.length;
    const section = document.createElement("div");
    section.className = "book-page";
    section.dataset.place = place;
    const head = document.createElement("h3");
    head.textContent = page.name + ": " + page.book + " " + got.length + "/" + page.pieces.length;
    const note = document.createElement("p");
    note.className = "small";
    if (placeLocked(place)) note.textContent = "Unlock the " + page.name + " on the Map first.";
    else if (openAsk(place)) note.textContent = page.helper + " needs a hand today! Go and find the ! there.";
    else note.textContent = "Do things at the " + page.name + " to collect them all.";
    const grid = document.createElement("div");
    grid.className = "piece-grid";
    for (const p of page.pieces) {
      const have = bookInfo.pieces.includes(p.id);
      grid.append(bookCard(page, p, have, have && !seen.includes(p.id)));
    }
    grid.append(prizeCard(page));
    section.append(head, note, grid);
    box.append(section);
  }
  box.prepend(secretsPage());
  const all = BOOK_ORDER.reduce((sum, id) => sum + TOWN_BOOK[id].pieces.length, 0);
  $("book-count").textContent = "You have " + total + " of " + all + " pieces.";
  // looked at them now, the red number goes away when you close the book
  markBookSeen.pending = true;
}

// closing any window after looking at the book counts as seen
const bookCloseWatch = new MutationObserver(() => {
  if (markBookSeen.pending && $("book-box").classList.contains("hidden")) {
    markBookSeen.pending = false;
    markBookSeen();
  }
});
bookCloseWatch.observe($("book-box"), { attributes: true, attributeFilter: ["class"] });

// the first look once the game has a Pal
const bookStart = setInterval(() => {
  if (!state || !state.pet || bookInfo) return;
  clearInterval(bookStart);
  loadBook();
}, 1500);
