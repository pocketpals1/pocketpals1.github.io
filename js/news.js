// What's new. Every release gets a version and a few very short lines for players.
// Newest first. GAME_VERSION is always the version of the top entry
// Players see a little badge on the What's new button and the mailbox flag goes up
// until they read it, once per version

const RELEASES = [
  {
    version: "1.80",
    on: "2026-12-19",
    items: [
      "Play in Dutch! Pick Nederlands on the start screen",
      "Or tap NL at the top to switch any time",
    ],
  },
  {
    version: "1.79",
    on: "2026-12-19",
    items: [
      "Golden paw prints! A rare treasure you can't buy with Sparkles",
      "A secret island! Take the ferry from the bottom corner of the Map",
      "Clear the overgrown paths with golden paw prints: a beach, rock pools, a lighthouse, a café and a hidden grove",
      "Meet Captain Pim, Old Barnaby and Poppy, and find clothes you can only get on the island",
    ],
  },
  {
    version: "1.78",
    on: "2026-12-19",
    items: [
      "The Quests button is now Today: everything you can do right now in one list, with a Go button for each",
      "New big goal: grow your dream home step by step, all the way to the observatory",
      "Every step of the big goal gives Sparkles and a golden paw print!",
    ],
  },
  {
    version: "1.77",
    on: "2026-12-19",
    items: [
      "New Adventures button (the backpack)! The red number shows what's waiting for you",
      "Send your Pal on a trip. It comes back later with Sparkles, a snack, a keepsake and a postcard",
      "A rare plant pot in your garden, with a free Moonbell seed. Water it only when it glows!",
      "Every day someone in town loses something. Find it and give it back",
    ],
  },
  {
    version: "1.76",
    on: "2026-12-19",
    items: [
      "Every secret in the Town book now gives a golden paw print too, and 3 more for finding them all",
    ],
  },
  {
    version: "1.75",
    on: "2026-12-19",
    items: [
      "Psst... your Town book has a new Secrets page full of ??? cards",
      "Nobody will tell you how to find them. Explore, try silly things, come back at odd times",
      "Find them all for a prize nobody else knows about",
    ],
  },
  {
    version: "1.74",
    on: "2026-12-19",
    items: [
      "New game: Treat Jar! Find it on the Games page",
      "Drop treats into a big jar. Two of the same that touch squash into a bigger one, all the way up to a giant cake",
      "Don't let the pile spill over the top!",
    ],
  },
  {
    version: "1.73",
    on: "2026-12-19",
    items: [
      "Trick Class has no clock now. Keep copying Miss Clover's signs until you tap a wrong one!",
    ],
  },
  {
    version: "1.72",
    on: "2026-12-19",
    items: [
      "The school, café, salon, library, vet, boutique, arcade and spa got softer outlines so they look like the rest of the town",
    ],
  },
  {
    version: "1.71",
    on: "2026-12-19",
    items: [
      "Fewer buttons under the game, so there's more room to play",
      "The Market is inside the Shop now, and Achievements is inside Games",
      "Take photos with the new Camera app on the phone",
      "Secret codes and your Pal's tricks are inside Skins",
      "The Town book is on the Map, and Profile sits next to Help",
    ],
  },
  {
    version: "1.70",
    on: "2026-12-19",
    items: [
      "The ? button in games now sits right next to pause, so it never covers Sprig's card",
      "Snowman Contest got prettier: falling snow, a moon, little pines, flags and a wooden bench",
      "Finish a snowman and get confetti!",
    ],
  },
  {
    version: "1.69",
    on: "2026-12-19",
    items: [
      "Prettier sunsets and sunrises! The sky now fades from purple to pink to peach over the hills",
      "The low sun has a soft glow around it, outside and through the windows",
    ],
  },
  {
    version: "1.68",
    on: "2026-12-19",
    items: [
      "Achievements now show the ones you almost have at the top",
      "Finished achievements move down to their own Completed list",
    ],
  },
  {
    version: "1.67",
    on: "2026-12-19",
    items: [
      "Pawgram comments are fixed! No more empty or weird comments on your posts",
      "Comments from townsfolk stay the same every time you look",
    ],
  },
  {
    version: "1.66",
    on: "2026-12-17",
    items: [
      "New on the Map: Pawprint school! Miss Clover the sheepdog teaches your Pal tricks",
      "Play Trick Class: watch her signs and copy them. 3 good lessons and your Pal knows the trick",
      "11 tricks to learn, from Sit to a Backflip. Show them off with the new Tricks button",
      "Learned tricks are new poses in Photo mode",
      "A trick hall with a hoop, beam and trampoline, and a schoolyard with skipping and a tyre swing",
    ],
  },
  {
    version: "1.65",
    on: "2026-12-17",
    items: [
      "Fixed: quitting a game while its how-to-play cards were open left the cards and a blinking box on the screen",
    ],
  },
  {
    version: "1.64",
    on: "2026-12-17",
    items: [
      "Post on Pawgram! Share a room photo with a sticker and a few words",
      "The townsfolk like your posts and leave comments",
      "Ask anyone in town what's new on Pawgram, they love to gossip",
    ],
  },
  {
    version: "1.63",
    on: "2026-12-17",
    items: [
      "New game: Snowman Contest! Find the sign with the blue ribbon in Lantern lane at the Christmas market",
      "Roll snowballs to the right size, then dress the snowman just like Sprig's card for a ribbon",
    ],
  },
  {
    version: "1.62",
    on: "2026-12-17",
    items: [
      "Fireworks for New Year! On 31 December and 1 January they light up the sky outside every night",
      "At midnight there's a big show, a countdown and Happy New Year",
      "In your garden, tap the night sky to send up your own firework",
    ],
  },
  {
    version: "1.61",
    on: "2026-12-17",
    items: [
      "The buttons under the game are little pixel pictures now, so there's more room for your Pal",
      "Not sure what one does? Point at it and its name pops up",
    ],
  },
  {
    version: "1.60",
    on: "2026-12-17",
    items: [
      "Paw Express on your phone: order snacks and clothes, watch the van drive to your door",
      "Send presents to Barley and the other townsfolk, they text you back",
      "New phone apps: Weather, Calendar and Trails with a step counter",
    ],
  },
  {
    version: "1.59",
    on: "2026-12-17",
    items: [
      "The café kitchen looks like the rest of Crumb Café now: same cozy walls, wood and lamps",
    ],
  },
  {
    version: "1.58",
    on: "2026-12-17",
    items: [
      "New Town book! Every place in town has a page to fill: recipe cards, ribbons, stickers, pebbles, buttons, badges and more",
      "Fill a page and win clothes you can only get there",
      "Sometimes the townsfolk need a hand. Look for the ! over their head",
    ],
  },
  {
    version: "1.57",
    on: "2026-12-17",
    items: [
      "Your phone has a lock screen and a Settings app: pick a wallpaper, use your own photo, choose which Pal sits on it",
      "Townsfolk text you now! Mrs. Burrow never stops, Barley falls asleep, Gertie is grumpy. Text them back in Chats",
      "Ads is now Pawgram: the shops and townsfolk post, you can like posts and see your profile",
      "Cuter sticker faces, and a battery on your phone (it never runs out)",
    ],
  },
  {
    version: "1.56",
    on: "2026-12-17",
    items: [
      "New Santa hat on the loading screen! It's smaller and sits right between your Pal's ears, like the other hats",
    ],
  },
  {
    version: "1.55",
    on: "2026-12-17",
    items: [
      "The Pixels photo filter looks neat now: big tidy pixels in the background and your Pal stays sharp",
    ],
  },
  {
    version: "1.54",
    on: "2026-12-17",
    items: [
      "Your Pal really rides the rocking horse in the attic now",
      "The rocking horse in the library story corner works even without the attic",
    ],
  },
  {
    version: "1.53",
    on: "2026-12-17",
    items: [
      "The Santa hat on the loading screen sits snugly on your Pal's head now instead of floating above it",
    ],
  },
  {
    version: "1.52",
    on: "2026-12-17",
    items: [
      "A little red ! shows on the Wardrobe, Shop or Skins when you get something new, and on the new thing itself, until you've had a look",
      "New things to buy at your new level get a ! too",
      "Quests get a ! every morning when new ones are ready",
    ],
  },
  {
    version: "1.51",
    on: "2026-12-17",
    items: [
      "You got a phone! Tap Phone under the game",
      "Add friends with your friend code and send them words and Pal stickers. There's a town chat too",
      "Send your room photos to friends, look at ads and news, and see when a parcel is coming",
    ],
  },
  {
    version: "1.50",
    on: "2026-12-17",
    items: [
      "Little films! The first time you go somewhere new on the Map a short film plays, and sometimes when you come back too",
      "Finish all of today's quests, reach a new level, unlock a new animal or a new room and you get a film too",
      "Watch them again in the scrapbook, under Little films. Tap Skip if you're in a hurry",
    ],
  },
  {
    version: "1.49",
    on: "2026-12-17",
    items: [
      "Your Pal has wishes now! Look for the little star over its head and tap it",
      "It might want to go on the swings, eat a carrot, play a game, or wear its favourite hat",
      "Tap Let's go and it shows you the way. Make a wish come true for 10 Sparkles",
    ],
  },
  {
    version: "1.48",
    on: "2026-12-17",
    items: [
      "Photo poses are easier to see: your Pal waves, hugs, holds a cookie, gets hearts, a twinkle or a grumpy cloud",
      "Glasses go up on the head for Wink, Silly, Sleepy and Grumpy so you can see the face",
      "Photo filters: Old photo, Black and white, Cozy, Moonlight, Candy and Pixels",
    ],
  },
  {
    version: "1.47",
    on: "2026-12-17",
    items: [
      "Quiet Shelves is trickier: shelves fill from left to right, only the blinking gap takes a book",
      "More books nobody needs ride the belt, and the mouse comes more often and runs faster with your book",
    ],
  },
  {
    version: "1.46",
    on: "2026-12-17",
    items: [
      "Fairy lights and a little lantern in the garden! They switch on by themselves in the evening",
      "Nights outside are softer now, the moon helps you see",
      "Look at the sky in the morning and evening: pink and orange sunrises and sunsets, outside and through the windows",
    ],
  },
  {
    version: "1.45",
    on: "2026-12-17",
    items: [
      "The bubble over your Pal is bigger and easier to read",
      "A bathtub means bath time, a blue snowflake means cold, a sun means too warm",
    ],
  },
  {
    version: "1.44",
    on: "2026-12-17",
    items: [
      "22 new pieces of furniture in the Shop! A rocking chair, dollhouse, lava lamp, record player, cuckoo clock, garden gnome and lots more",
      "Every room in the house has 2 more spots, so there's space for all of it",
    ],
  },
  {
    version: "1.43",
    on: "2026-12-17",
    items: [
      "Your Pal gets hungry, sleepy and bored faster now, so keep an eye on the bars!",
      "Fun runs out the quickest, play with your Pal often",
    ],
  },
  {
    version: "1.42",
    on: "2026-12-17",
    items: [
      "The arcade and the spa are way bigger now, five rooms each! Walk right when you get there",
      "Arcade: prize wheel, race cars, air hockey, skee-ball, a ball pit, a tube slide and a snack bar",
      "Spa: a warm pool with a water slide, a rose petal bath, a tea lounge with a hammock and a moon garden with a hot tub",
    ],
  },
  {
    version: "1.41",
    on: "2026-12-17",
    items: [
      "The Christmas market shines on the Map now, with a red ! until you've been there",
    ],
  },
  {
    version: "1.40",
    on: "2026-12-17",
    items: [
      "Surprises at home! Every few minutes something happens in the house. Be quick and tap it",
      "Catch a sneaky mouse, find a lost sock, pop bath bubbles, catch flying popcorn or a butterfly",
      "At night look for shooting stars in the garden and make a wish",
      "Ding dong! Parcels come to the front door. Hurry to the hallway to open them",
    ],
  },
  {
    version: "1.39",
    on: "2026-12-17",
    items: [
      "Snow and rain in the attic, observatory and spa windows fall gently, like in the rest of the house",
    ],
  },
  {
    version: "1.38",
    on: "2026-12-17",
    items: [
      "Gentle Checkup at the vet has long hearts now! Press and keep holding until the tail is gone",
      "From level 2 some tails are wavy, slide up and down to keep the yellow dot on the line",
    ],
  },
  {
    version: "1.37",
    on: "2026-12-17",
    items: [
      "The pause button in games is now a small pause sign",
    ],
  },
  {
    version: "1.36",
    on: "2026-12-17",
    items: [
      "Merry Christmas! The cat wears a Santa hat on the loading screen, and your Pal gets one too when you travel",
    ],
  },
  {
    version: "1.35",
    on: "2026-12-17",
    items: [
      "The carousel at the Christmas market is calmer: your Pal sits on its own wooden reindeer and goes gently up and down",
    ],
  },
  {
    version: "1.34",
    on: "2026-12-17",
    items: [
      "Everyone in town talks their own way now. Gertie is grumpy, Mrs. Burrow never stops talking, Clover whispers, Otto asks riddles",
      "Be gentle with shy Clover and quiet in the library, or they won't talk to you!",
      "Errands! The townsfolk send you to ask each other things. Come back and tell them for Sparkles",
    ],
  },
  {
    version: "1.33",
    on: "2026-12-17",
    items: [
      "The paw spa, ribbon bar and other new town rooms got a makeover to match the rest of the game",
      "Their windows show the real sky and weather, and you can tap the curtains",
    ],
  },
  {
    version: "1.32",
    on: "2026-12-17",
    items: [
      "Dreams in the scrapbook are little films now: your Pal falls asleep, the dream plays in the Hollow Wood and it wakes up again",
      "The story is told under the picture while you watch, and a lantern lights up at the end. Tap Watch again to see it twice",
    ],
  },
  {
    version: "1.31",
    on: "2026-12-17",
    items: [
      "The Christmas market is here! Find it on the Map in the town square",
      "Hot chestnuts, a carousel, carolers, a snowman, a wish tree and lots of townsfolk out shopping",
      "Meet Hazel the hedgehog, Bramwell the toymaker and Sprig the reindeer",
      "It's only here until 6 January, then it packs up until next Christmas",
    ],
  },
  {
    version: "1.30",
    on: "2026-12-17",
    items: [
      "Quiet Shelves is new! Books ride a belt, tap one and it flies into its gap. Fill a whole shelf for a bonus and stop the book-stealing mouse",
      "Tapping a game in town or the arcade now asks first, so you don't start one by accident",
      "Every game has a Pause button, and you can quit a game any time",
    ],
  },
  {
    version: "1.29",
    on: "2026-12-17",
    items: [
      "The Map is tidier: every road connects, nothing sits on a road, and there's a little town square by the spa and arcade",
    ],
  },
  {
    version: "1.28",
    on: "2026-12-17",
    items: [
      "At the vet you now arrive in the waiting room first, then walk on to see Dr. Bramble",
      "At the café you go from the café to the kitchen, then out to the terrace",
    ],
  },
  {
    version: "1.27",
    on: "2026-12-17",
    items: [
      "No more warmth bar. A little message tells you when your Pal gets cold, too warm or comfy again",
    ],
  },
  {
    version: "1.26",
    on: "2026-12-17",
    items: [
      "The Christmas shop moved inside the Shop, look for the red button at the top",
    ],
  },
  {
    version: "1.25",
    on: "2026-12-17",
    items: [
      "A little game in every building! Café Rush, Fluff & Puff, Quiet Shelves, Outfit Match and Gentle Checkup",
      "Tap the café menu board, the salon sign, the library book cart, the boutique mannequin or the vet's stethoscope to play",
      "They're on the Games page too, with high scores and levels",
    ],
  },
  {
    version: "1.24",
    on: "2026-12-17",
    items: [
      "Every place in town is bigger! Use the arrows to walk to 2 new spots in each one",
      "Café terrace and kitchen, paw spa and ribbon bar, story corner and star room",
      "Reed bank and little bridge at the pond, a catwalk and sewing room at the boutique",
      "The vet has a waiting room and a teeth and eyes room",
    ],
  },
  {
    version: "1.23",
    on: "2026-12-17",
    items: [
      "New at the Fluff & Puff salon: fur dye! Tap the colour cabinet",
      "8 colours, all over, streaks or just the tips. It lasts a day, then washes out",
      "Friends see your dyed Pal on your profile card too",
    ],
  },
  {
    version: "1.22",
    on: "2026-12-17",
    items: [
      "Big things to save up for: new rooms for your house and new buildings in town!",
      "Rooms: attic playroom, greenhouse, music room, aquarium and an observatory",
      "On the Map: Pixel Paws arcade and Moonpetal spa",
      "Find them in the Shop, or walk right from the bedroom",
    ],
  },
  {
    version: "1.21",
    on: "2026-12-17",
    items: [
      "Someone to talk to in every place! Meet Gertie the goose, Otto the otter, Clover the lamb, Fennel, Coco and Lily the frog",
      "Mrs. Burrow the cashier, the bakers, the owl, Madame Moth and Dr. Bramble have lots more to say",
      "Pick what to ask. Chat every day for a heart, and good friends give you Sparkles",
    ],
  },
  {
    version: "1.20",
    on: "2026-12-17",
    items: [
      "New warmth meter! On snowy days your Pal gets chilly, on hot summer days too warm",
      "Scarves, sweaters, the fireplace and hot cocoa warm your Pal up",
      "Cool clothes, a new desk fan, shade and ice cream cool it down",
      "Get your Pal comfy again for bonus Sparkles",
      "The new Christmas jingle scarf and snowflake jumper keep your Pal warm too",
    ],
  },
  {
    version: "1.19",
    on: "2026-12-17",
    items: [
      "Every shop and the wardrobe now go from cheapest to most expensive",
      "Things you can't get yet are at the very end",
    ],
  },
  {
    version: "1.18",
    on: "2026-12-17",
    items: [
      "The Christmas shop is open! Antlers, star specs, a jingle scarf, a snowflake jumper, a little tree, candy cane wallpaper, a snowy carpet and gingerbread",
      "Hurry, it closes on 6 January. What you buy stays yours forever",
    ],
  },
  {
    version: "1.17",
    on: "2026-12-17",
    items: [
      "In winter Willow pond freezes over. Tap the ice to go ice skating!",
      "You can still fish at the pond through a hole in the ice",
      "Fixed: the library window shows the real sky now, not always night",
    ],
  },
  {
    version: "1.16",
    on: "2026-12-17",
    items: [
      "The food numbers in the kitchen are smaller and softer now, so your kitchen looks cozier",
      "The treat shelf is a bit sturdier",
    ],
  },
  {
    version: "1.15",
    on: "2026-12-17",
    items: [
      "Daily quests have a Go button that takes your Pal to the right place and points at what to tap",
    ],
  },
  {
    version: "1.14",
    on: "2026-12-17",
    items: [
      "Lantern Pairs: pictures stay lit long enough to see them on every level",
      "Higher Lantern Pairs levels have more lanterns instead of going faster",
      "Garden Dash: grab the little clocks for extra seconds and run longer",
    ],
  },
  {
    version: "1.13",
    on: "2026-12-17",
    items: [
      "Your Pal misses you while you're away! Come back after a night and it will be hungry, sleepy and ready to play",
      "Don't worry, your Pal never gets too sad just from waiting for you",
    ],
  },
  {
    version: "1.12",
    on: "2026-12-17",
    items: [
      "No more long waits in town! Everything in the café, salon, library, pond, boutique, vet, park and supermarket is ready again in 10 seconds",
      "Each thing gives its treats a few times a day, after that you can still do it just for fun",
    ],
  },
  {
    version: "1.11",
    on: "2026-12-17",
    items: [
      "Snowy days cover the whole town in snow, not just your garden",
      "Rainy days make everything wet, with puddles in the park and by the pond",
      "Open the front door and you see today's weather outside",
    ],
  },
  {
    version: "1.10",
    on: "2026-12-17",
    items: [
      "A tidier kitchen: every food has its own spot on the counter",
      "The kettle moved on top of the fridge and the window moved up, so nothing hides your food",
    ],
  },
  {
    version: "1.9.1",
    on: "2026-12-17",
    items: [
      "Fixed: hearts, bubbles and sleepy Zzz at the vet, salon, library and pond don't pile up anymore",
    ],
  },
  {
    version: "1.9",
    on: "2026-12-17",
    items: [
      "The house tour now shows the Map, Quests, Photo and the mailbox. Tap Help to see it again",
    ],
  },
  {
    version: "1.8",
    on: "2026-12-17",
    items: [
      "Visitors have lots more to say: new hellos, new things to chat about and different goodbyes",
      "They notice the weather and the time of day, and talk differently once you know them well",
      "Good friends tell you secrets they don't tell anyone else",
    ],
  },
  {
    version: "1.7",
    on: "2026-12-17",
    items: [
      "Six new places on the Map: a café, a pet salon, a library, a pond, a boutique and a vet",
      "The boutique has clothes you can't get anywhere else",
      "Move your furniture anywhere! Open the Shop and tap Move furniture around",
    ],
  },
  {
    version: "1.6",
    on: "2026-12-17",
    items: [
      "Daily quests! 4 new little jobs every day, each with a prize",
      "Finish all 4 for a bonus with Sparkles and a treat for the fridge",
    ],
  },
  {
    version: "1.5",
    on: "2026-12-17",
    items: [
      "Photo mode! Tap Photo, pick a pose, add stickers and a frame, then Snap",
      "Your Pal can pose in your real room with the camera too",
      "Your photos go in a new photo album in the scrapbook. They stay on your device",
    ],
  },
  {
    version: "1.4",
    on: "2026-12-17",
    items: [
      "The play park is bigger: walk right to the lake and the meadow",
      "Row a boat, make a wish, hop the stones, have a picnic, fly a kite, seesaw, roundabout and hopscotch",
      "The supermarket is bigger too: a bakery and a gift corner",
      "Treats and clothes you can only buy at the supermarket",
    ],
  },
  {
    version: "1.3",
    on: "2026-12-17",
    items: [
      "The house tour and game guides don't pop up every time anymore. Tick \"Don't show this again\", and tap Help (or ? in a game) whenever you need them",
    ],
  },
  {
    version: "1.2",
    on: "2026-12-17",
    items: [
      "A brand new welcome page with all the Pals saying hi. Who's hiding in the bush?",
    ],
  },
  {
    version: "1.1",
    on: "2026-12-17",
    items: [
      "Play as a guest without making an account",
      "Care gives XP only when your Pal really needs it",
      "Garden visitors say hello properly again",
      "Dreams in the scrapbook show up under the page",
      "Music wakes up again after your laptop sleeps",
      "Things you can tap now glow a little",
      "Treasures: super fancy outfits and furniture to save up for",
      "Minigames give 1 Sparkle for every 20 points now, so big scores count more",
    ],
  },
  {
    version: "1.0",
    on: "2026-12-16",
    items: [
      "Pocket Pals is open! Dog and cat to start, more animals with secret codes",
      "Map with a play park and a supermarket",
      "Garden patch, potions, a mailbox and player profiles",
      "Lantern Pairs and Garden Dash minigames",
    ],
  },
];

const GAME_VERSION = RELEASES[0].version;
const SEEN_VERSION_KEY = "pocket-pals-seen-version";

function hasNewVersion() {
  return localStorage.getItem(SEEN_VERSION_KEY) !== GAME_VERSION;
}

function markVersionSeen() {
  localStorage.setItem(SEEN_VERSION_KEY, GAME_VERSION);
}

function releaseDate(on) {
  return new Date(on + "T12:00:00Z").toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}
