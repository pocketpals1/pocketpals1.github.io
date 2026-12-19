// Pawprint school on the Map: Miss Clover the sheepdog teaches Pals tricks (js/tricks.js).
// Three screens like the other town places: the classroom, the trick hall and the schoolyard.
// The blackboard opens the Tricks window, a lesson is a round of Trick Class (copy the teacher's signs).
// The numbers in SCHOOL_ACTS and the game are in sql/043_pal_school.sql too, change both!

PLACES.school = {
  group: "school", name: "Pawprint school", tune: "school",
  hint: "Tap the blackboard to pick a trick and take a lesson with Miss Clover. Sit at a desk or spin the globe. Tap Miss Clover to chat. Walk right for the trick hall and the schoolyard.",
  travel: ["Walking to school...", "Sharpening pencils...", "Here we are!"],
};
TOWN_IDS.push("school");
PLACE_ORDER.school = ["school"];
ROOMS.school = { name: PLACES.school.name, hint: PLACES.school.hint };
ROOM_START.school = { x: 34, y: 48 };

const SCHOOL_SCREENS = {
  school: {
    things: {
      board:  { box: { x: 28, y: 4, w: 50, h: 28 }, tap: () => openBox("tricks-box") },
      desks:  { box: { x: 80, y: 38, w: 46, h: 28 }, act: "schooldesk" },
      globe:  { box: { x: 106, y: 14, w: 20, h: 22 }, act: "schoolglobe" },
      window: windowThing(86, 6, 14, 12),
    },
  },
  school_gym: {
    name: "Trick hall", start: { x: 60, y: 48 },
    hint: "Jump through the hoop, walk the balance beam or bounce on the little trampoline.",
    things: {
      hoop:   { box: { x: 4,  y: 14, w: 30, h: 52 }, act: "hoopjump" },
      beam:   { box: { x: 42, y: 40, w: 46, h: 18 }, act: "balancebeam" },
      tramp:  { box: { x: 94, y: 40, w: 32, h: 26 }, act: "minitramp" },
    },
  },
  school_yard: {
    name: "Schoolyard", outdoor: true, start: { x: 70, y: 50 },
    hint: "Skip rope with the class, swing on the tyre swing or open a lunchbox on the bench.",
    things: {
      rope:   { box: { x: 2,  y: 28, w: 42, h: 38 }, act: "skiprope" },
      swing:  { box: { x: 52, y: 4,  w: 26, h: 50 }, act: "tyreswing" },
      bench:  { box: { x: 88, y: 34, w: 38, h: 28 }, act: "lunchbox" },
    },
  },
};

// price below 0 means you get Sparkles. say pops up, pose puts your Pal in place (k is 0..1)
const SCHOOL_ACTS = {
  schooldesk:  { name: "Desk work", fun: 6, energy: -2, xp: 2, wait: 10, length: 3.5,
                 say: n => n + " " + pick(["writes its name in big wobbly letters", "draws a picture of you", "counts to ten, then to twenty", "copies the trick signs off the board"]) + ".",
                 pose: a => pose(92, 38, false) },
  schoolglobe: { name: "Globe", fun: 6, xp: 1, wait: 10, length: 3,
                 say: n => n + " spins the globe and points... " + pick(["at the sea!", "at a big mountain!", "at Pocket town, it's a tiny dot.", "at somewhere very snowy."]),
                 pose: a => pose(90, 48, false) },
  hoopjump:    { name: "Hoop jump", fun: 12, energy: -4, xp: 2, wait: 10, length: 2.6,
                 say: n => n + " jumps right through the hoop. Ta-da!", pose: hoopJump },
  balancebeam: { name: "Balance beam", fun: 10, energy: -3, xp: 2, wait: 10, length: 4,
                 say: n => n + " walks the whole beam without wobbling. Well, only a little.", pose: beamWalk },
  minitramp:   { name: "Trampoline", fun: 14, energy: -5, xp: 2, wait: 10, length: 3.5,
                 say: () => "Boing! Boing! Boing!", pose: trampBounce },
  skiprope:    { name: "Skipping rope", fun: 12, energy: -5, xp: 2, wait: 10, length: 3.5,
                 say: n => n + " skips " + pick(["ten", "twelve", "twenty"]) + " times without tripping!", pose: ropeSkip },
  tyreswing:   { name: "Tyre swing", fun: 12, energy: -2, xp: 2, wait: 10, length: 4,
                 say: () => "Swing high, swing low on the tyre swing!", pose: tyreRide },
  lunchbox:    { name: "Lunchbox", price: 3, hunger: 18, fun: 4, xp: 1, wait: 10, length: 3,
                 say: () => "A sandwich, an apple and a cookie. Best lunch ever!", pose: a => pose(100, 40, false) },
};

function hoopJump(a, k) {
  // runs in from the right, jumps through and lands on the left
  const air = Math.min(1, Math.max(0, (k - 0.3) / 0.4));
  const x = k < 0.3 ? 46 - k / 0.3 * 16 : k < 0.7 ? 30 - air * 26 : 4;
  pose(Math.round(x), 48 - Math.round(Math.sin(Math.PI * air) * 14), true);
}

function beamWalk(a, k) {
  const s = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
  pose(Math.round(44 + s * 26), 30 + (Math.floor(a.t * 5) % 2), k >= 0.5);
}

function trampBounce(a, k) {
  pose(100, 36 - Math.round(Math.abs(Math.sin(a.t * 4)) * 14), false);
}

function ropeSkip(a, k) {
  pose(13, 46 - (ropeUp(a.t) ? 5 : 0), false);
}

function ropeUp(t) {
  return Math.cos(t * 6) > 0.2;
}

function tyreSwing(t) {
  return Math.sin(t * 2.2);
}

function tyreRide(a, k) {
  const s = tyreSwing(a.t);
  pose(Math.round(55 + s * 8), 30 + Math.round(Math.abs(s) * -2), s < 0);
}

for (const [kind, rule] of Object.entries(SCHOOL_ACTS)) {
  const { length, say, pose: where, ...numbers } = rule;
  OUTSIDE[kind] = numbers;
  ACT_LENGTH[kind] = length;
  TOWN_POSES[kind] = where;
  SCREEN_ACTS[kind] = rule;
}

TOWN_SCREENS.school = { group: "school", ...SCHOOL_SCREENS.school };
for (const id of ["school_gym", "school_yard"]) {
  const s = SCHOOL_SCREENS[id];
  TOWN_SCREENS[id] = { group: "school", ...s };
  PLACES[id] = { group: "school", name: s.name, hint: s.hint, tune: "school", outdoor: !!s.outdoor };
  PLACE_ORDER.school.push(id);
  ROOMS[id] = { name: s.name, hint: s.hint };
  ROOM_START[id] = s.start;
}

// ---------- Miss Clover ----------

FOLK.sheepdog = {
  name: "Miss Clover", job: "the trick teacher", room: "school",
  box: { x: 6, y: 22, w: 18, h: 28 }, face: { x: 3, y: 20 },
  hello: [
    "Good morning, class! Oh, it's just you. Good morning anyway! I'm Miss Clover.",
    "Ah, my favourite pupil! Paws ready? Tail ready? Splendid.",
    "There you are! I told the whole staff room about your last lesson. Well, I told the goldfish.",
  ],
  topics: [
    { ask: "How do I learn a trick?", lines: [
      { v: "Tap the blackboard and pick a trick. Then we have a lesson: Trick Class." },
      { v: "I hold up signs, you copy them in the same order. Keep going until you slip up. Score " + TRICK_PASS + " or more and the lesson counts." },
      { p: "How many lessons?" },
      { v: TRICK_LESSONS + " lessons and the trick is yours forever. Then you can show it off at home and in photos!" },
    ] },
    { ask: "Why can't I learn the backflip yet?", lines: [
      { v: "Some tricks need a bigger, stronger Pal. Every trick on the board says which level it opens at." },
      { choose: [
        { p: "That's not fair!", v: "I know, I know. But I won't have anyone landing on their nose in my class. Grow a little, then we flip." },
        { p: "I'll level up fast!", v: "That's the spirit! Play, care, explore. You'll be flipping before you know it." },
      ] },
    ] },
    { ask: "Can you see with all that fur?", lines: [
      { v: "Pardon? Oh, the fringe. Everyone asks." },
      { choose: [
        { p: "Do you ever trip?", v: "Only on Mondays. I think the floor moves on Mondays." },
        { p: "Can I see your eyes?", v: "Nobody has seen my eyes since 1998. It's a mystery. Teachers need a little mystery." },
      ] },
    ] },
    { ask: "What was your first trick?", min: 3, lines: [
      { v: "Herding! I herded twelve sheep into a barn when I was just a pup." },
      { p: "Wow!" },
      { v: "It was the wrong barn. But they were very neatly herded." },
    ] },
    { ask: "Who is your best pupil?", min: 6, lines: [
      { v: "A teacher must never pick favourites." },
      { p: "{happy}" },
      { v: "...but if I did, they'd have your ears. And your tail. Exactly your tail. Shh." },
    ] },
    { ask: "What's the hardest trick ever?", min: 10, lines: [
      { v: "The triple backflip with a twist. Only one Pal ever did it." },
      { choose: [
        { p: "Who?", v: "Nobody knows. They did it once at midnight, took a bow and walked off. Some say they still practise in the trick hall." },
        { p: "Could I do it?", v: "With enough lessons? I wouldn't bet against you. Just don't tell your vet." },
      ] },
    ] },
  ],
  gift: "Top of the class! Here's a gold star. Well, Sparkles. Gold stars don't buy much.",
  bye: "Class dismissed! Practise your tricks, and don't forget to stretch.",
};

// ---------- drawing ----------

const CLOVER = { x: 7, y: 24 };
const SIGN_COLORS = { sit: "#6e8aa0", paw: "#c8783a", spin: "#7aa060", jump: "#c9a85a", bow: "#c98a9e" };
const SIGN_ROWS = {
  sit:  ["...x...", "...x...", "...x...", "x..x..x", ".x.x.x.", "..xxx..", "...x..."],
  jump: ["...x...", "..xxx..", ".x.x.x.", "x..x..x", "...x...", "...x...", "...x..."],
  spin: ["..xxx..", ".x...xx", "x....xx", "x......", "x.....x", ".x...x.", "..xxx.."],
  paw:  [".x...x.", ".x.x.x.", "...x...", ".......", "..xxx..", ".xxxxx.", ".xxxxx."],
  bow:  ["x.....x", "xx...xx", "xxx.xxx", "xxxxxxx", "xxx.xxx", "xx...xx", "x.....x"],
};

function drawSign(ctx, move, x, y) {
  px(ctx, x - 1, y - 1, 11, 11, OUTLINE);
  px(ctx, x, y, 9, 9, "#f4ead8");
  drawGrid(ctx, SIGN_ROWS[move], x + 1, y + 1, { x: SIGN_COLORS[move] });
}

// Miss Clover: a shaggy grey and white sheepdog with a fringe over her eyes,
// a red neckerchief and a pointer. card is a sign she holds up high
function drawClover(ctx, x, y, card = null, mouth = false) {
  const bob = Math.floor(now() * 1.3) % 2;
  const white = "#e4ded4", grey = "#8a8890", shade = "#c8c0b4";
  // legs and feet
  px(ctx, x + 3, y + 21, 4, 5, OUTLINE);
  px(ctx, x + 10, y + 21, 4, 5, OUTLINE);
  px(ctx, x + 4, y + 21, 2, 4, white);
  px(ctx, x + 11, y + 21, 2, 4, white);
  // body: grey back, white front
  px(ctx, x + 2, y + 10 + bob, 13, 12 - bob, OUTLINE);
  px(ctx, x + 1, y + 11 + bob, 15, 10 - bob, OUTLINE);
  px(ctx, x + 2, y + 11 + bob, 13, 10 - bob, grey);
  px(ctx, x + 5, y + 12 + bob, 7, 9 - bob, white);
  for (let i = 0; i < 3; i++) px(ctx, x + 3 + i * 4, y + 20, 2, 1, shade);
  // neckerchief
  px(ctx, x + 4, y + 10 + bob, 9, 2, "#a8443a");
  px(ctx, x + 7, y + 12 + bob, 3, 2, "#a8443a");
  // head with floppy ears and the famous fringe
  px(ctx, x + 3, y - 1 + bob, 11, 12, OUTLINE);
  px(ctx, x + 1, y + 1 + bob, 15, 9, OUTLINE);
  px(ctx, x + 2, y + 1 + bob, 13, 9, white);
  px(ctx, x + 4, y + bob, 9, 1, white);
  px(ctx, x - 1, y + 3 + bob, 4, 9, OUTLINE);
  px(ctx, x + 14, y + 3 + bob, 4, 9, OUTLINE);
  px(ctx, x, y + 3 + bob, 2, 8, grey);
  px(ctx, x + 15, y + 3 + bob, 2, 8, grey);
  px(ctx, x + 3, y + 1 + bob, 11, 4, shade);
  for (let i = 0; i < 6; i++) px(ctx, x + 3 + i * 2, y + 5 + bob, 1, 1 + (i % 2), shade);
  px(ctx, x + 6, y + 7 + bob, 5, 3, "#f4ead8");
  px(ctx, x + 7, y + 7 + bob, 3, 1, OUTLINE);
  if (mouth) px(ctx, x + 7, y + 9 + bob, 3, 1, "#8a3a30");
  // the pointer, or a sign held up high
  if (card) {
    px(ctx, x + 15, y + 6, 3, 6, grey);
    drawSign(ctx, card, x + 15, y - 6);
  } else {
    px(ctx, x + 15, y + 14 + bob, 3, 3, white);
    for (let i = 0; i < 8; i++) px(ctx, x + 17 + i, y + 13 + bob - i, 1, 1, "#8a5a3a");
  }
}

function schoolWall(ctx) {
  wallAndFloor(ctx, "#6a7058", "#4a3a2a", "#7a5a3a", "#6a4a2e");
  for (let x = 5; x < 128; x += 9) px(ctx, x, 0, 1, 30, "#646a52");
  px(ctx, 0, 30, 128, 14, "#5e4a34");
  px(ctx, 0, 30, 128, 1, "#8a6e4e");
  px(ctx, 0, 31, 128, 1, OUTLINE);
  for (let x = 6; x < 128; x += 12) px(ctx, x, 32, 1, 12, "#4e3c2a");
}

function drawSchoolRoom(ctx, lesson = false) {
  schoolWall(ctx);
  // the blackboard with chalk tricks on it
  const b = SCHOOL_SCREENS.school.things.board.box;
  px(ctx, b.x, b.y, b.w, b.h - 2, OUTLINE);
  px(ctx, b.x + 1, b.y + 1, b.w - 2, b.h - 4, "#8a6a4a");
  px(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 8, "#2e3a32");
  px(ctx, b.x + 3, b.y + 3, b.w - 6, 1, "#3e4a42");
  px(ctx, b.x + 2, b.y + b.h - 4, b.w - 4, 2, "#a8845a");
  px(ctx, b.x + 8, b.y + b.h - 5, 4, 1, "#ece4d8");
  px(ctx, b.x + 14, b.y + b.h - 5, 3, 1, "#c98a9e");
  const chalk = "#d8d4c8";
  if (!lesson) {
    // a chalk Pal doing a jump with an arrow, and the trick signs underneath
    const cx = b.x + 8;
    for (const [dx, dy] of [[2, 0], [3, 0], [4, 0], [1, 1], [5, 1], [0, 2], [6, 2], [0, 3], [6, 3], [1, 4], [5, 4], [2, 5], [3, 5], [4, 5]]) px(ctx, cx + dx, b.y + 7 + dy, 1, 1, chalk);
    px(ctx, cx + 2, b.y + 9, 1, 1, chalk);
    px(ctx, cx + 4, b.y + 9, 1, 1, chalk);
    for (let i = 0; i < 9; i++) px(ctx, cx + 9 + i, b.y + 14 - Math.round(Math.sin(i / 8 * Math.PI) * 5), 1, 1, chalk);
    px(ctx, cx + 16, b.y + 13, 2, 1, chalk);
    px(ctx, cx + 17, b.y + 12, 1, 1, chalk);
    ["sit", "paw", "spin", "jump"].forEach((m, i) => drawGrid(ctx, SIGN_ROWS[m], b.x + 6 + i * 10, b.y + 15, { x: chalk }));
    // TRICKS written at the top right in tiny chalk letters
    for (let i = 0; i < 5; i++) px(ctx, b.x + 30 + i * 3, b.y + 6, 2, 1, chalk);
    for (let i = 0; i < 3; i++) px(ctx, b.x + 32 + i * 4, b.y + 9, 3, 1, "#a8b8a8");
  }
  // gold star chart
  px(ctx, 110, 4, 16, 9, OUTLINE);
  px(ctx, 111, 5, 14, 7, "#ece4d8");
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if ((r * 4 + c) % 5 !== 3) px(ctx, 112 + c * 3, 6 + r * 2, 2, 1, "#e8c860");
  if (!lesson) {
    townWindow(ctx, 86, 6, 14, 12, "sage");
    // the globe on a little cabinet
    block(ctx, 108, 26, 18, 20, "#8a5a3a", "#a8703a", "#6e4a30");
    px(ctx, 110, 32, 14, 1, "#6e4a30");
    const spin = actNow("schoolglobe");
    const turn = Math.floor((spin ? spin.t * 6 : now() * 0.4)) % 4;
    px(ctx, 116, 23, 2, 3, "#c9a85a");
    px(ctx, 111, 15, 12, 9, OUTLINE);
    px(ctx, 112, 16, 10, 7, "#4e6a7a");
    px(ctx, 113 + turn, 17, 3, 2, "#6e8a44");
    px(ctx, 116 + (turn + 2) % 4, 20, 2, 2, "#6e8a44");
    px(ctx, 112, 16, 10, 1, "#6e8a9a");
  }
}

function drawSchoolDesks(ctx) {
  // two little desks with chairs, the near one is yours
  for (const [x, y] of [[84, 40], [104, 46]]) {
    px(ctx, x + 2, y + 6, 2, 12, OUTLINE);
    px(ctx, x + 16, y + 6, 2, 12, OUTLINE);
    block(ctx, x, y, 20, 7, "#a8703a", "#c8904a", "#8a5a3a");
    px(ctx, x + 4, y + 2, 5, 3, "#ece4d8");
    px(ctx, x + 11, y + 2, 1, 3, "#c0504a");
  }
  const writing = actNow("schooldesk");
  if (writing && Math.floor(writing.t * 4) % 2) px(ctx, 90, 41, 1, 1, OUTLINE);
}

function drawSchool(ctx) {
  markSchoolVisited();
  drawSchoolRoom(ctx);
  const talking = talk && talk.folk && talk.id === "sheepdog" && talk.speaker === "v";
  drawClover(ctx, CLOVER.x, CLOVER.y, null, talking && Math.floor(now() * 5) % 2 === 0);
}

function drawSchoolFront(ctx) {
  drawSchoolDesks(ctx);
  drawScreenBits(ctx);
}

function drawSchoolGym(ctx) {
  wallAndFloor(ctx, "#7a6a54", "#4a3a2a", "#a8804e", "#946c40");
  // court lines on the wooden floor
  px(ctx, 0, 58, 128, 1, "#d8c8a0");
  px(ctx, 62, 46, 1, 26, "#d8c8a0");
  // wall bars
  for (let x = 40; x < 90; x += 5) px(ctx, x, 6, 2, 38, "#8a6040");
  for (let y = 8; y < 44; y += 5) px(ctx, 40, y, 50, 1, "#6e4a30");
  // high windows
  for (const wx of [8, 98]) {
    px(ctx, wx - 1, 3, 22, 10, OUTLINE);
    drawWindowSky(ctx, wx, 4, 20, 8);
    px(ctx, wx + 10, 4, 1, 8, OUTLINE);
  }
  // a banner with a paw
  px(ctx, 52, 2, 26, 9, OUTLINE);
  px(ctx, 53, 3, 24, 7, "#a8443a");
  drawGrid(ctx, SIGN_ROWS.paw, 61, 3, { x: "#e8c860" });
  // the hoop on a stand
  const h = SCHOOL_SCREENS.school_gym.things.hoop.box;
  px(ctx, h.x + 13, h.y + 26, 3, 26, OUTLINE);
  px(ctx, h.x + 14, h.y + 26, 1, 25, "#c8c0b4");
  px(ctx, h.x + 6, h.y + 50, 17, 2, OUTLINE);
  for (let a = 0; a < 40; a++) {
    const t = a / 40 * Math.PI * 2;
    px(ctx, h.x + 14 + Math.round(Math.cos(t) * 11), h.y + 14 + Math.round(Math.sin(t) * 12), 1, 1, a % 8 < 4 ? "#c0504a" : "#ece4d8");
  }
  // the balance beam, your Pal walks along the top
  const b = SCHOOL_SCREENS.school_gym.things.beam.box;
  for (const lx of [b.x + 4, b.x + b.w - 8]) {
    px(ctx, lx, b.y + 10, 4, 8, OUTLINE);
    px(ctx, lx + 1, b.y + 10, 2, 7, "#8a8890");
  }
  block(ctx, b.x, b.y + 6, b.w, 5, "#c8904a", "#e0b070", "#a8703a");
  // mats
  px(ctx, 2, 63, 36, 6, OUTLINE);
  px(ctx, 3, 63, 34, 5, "#4a6070");
  px(ctx, 3, 63, 34, 1, "#6e8aa0");
}

function drawSchoolGymFront(ctx) {
  // the little trampoline
  const t = SCHOOL_SCREENS.school_gym.things.tramp.box;
  const bounce = actNow("minitramp");
  const sag = bounce && Math.abs(Math.sin(bounce.t * 4)) < 0.25 ? 1 : 0;
  for (const lx of [t.x + 3, t.x + t.w - 6]) px(ctx, lx, t.y + 16, 3, 9, OUTLINE);
  px(ctx, t.x, t.y + 12 + sag, t.w, 5, OUTLINE);
  px(ctx, t.x + 1, t.y + 13 + sag, t.w - 2, 3, "#3e3a46");
  px(ctx, t.x + 1, t.y + 12, t.w - 2, 1, "#4e6a7a");
  drawScreenBits(ctx);
}

function drawSchoolYard(ctx) {
  // sky, the school's brick wall with a door, a fence and a tree
  px(ctx, 0, 0, 128, 40, "#7e8a8e");
  px(ctx, 0, 0, 128, 8, "#6e7a80");
  px(ctx, 84, 6, 16, 3, "#a8aea8");
  px(ctx, 0, 2, 40, 38, OUTLINE);
  px(ctx, 0, 3, 39, 36, "#8a4a3a");
  for (let y = 5; y < 38; y += 4) for (let x = (y % 8 ? 0 : 3); x < 38; x += 7) px(ctx, x, y, 5, 1, "#7a3e30");
  px(ctx, 6, 8, 12, 10, OUTLINE);
  drawWindowSky(ctx, 7, 9, 10, 8);
  px(ctx, 24, 8, 12, 10, OUTLINE);
  drawWindowSky(ctx, 25, 9, 10, 8);
  // the bell over the door
  px(ctx, 18, 22, 8, 18, OUTLINE);
  px(ctx, 19, 23, 6, 17, "#5e4430");
  px(ctx, 20, 20, 4, 2, "#c9a85a");
  // fence
  for (let x = 40; x < 128; x += 5) px(ctx, x, 30, 3, 10, "#a89070");
  px(ctx, 40, 32, 88, 1, "#8a7458");
  px(ctx, 40, 37, 88, 1, "#8a7458");
  // the tree with the tyre swing
  px(ctx, 76, 4, 4, 36, "#4a3220");
  px(ctx, 56, 0, 44, 10, "#4e5a30");
  px(ctx, 60, 8, 36, 4, "#56603f");
  px(ctx, 62, 2, 8, 3, "#6e7e44");
  // playground ground with hopscotch
  px(ctx, 0, 40, 128, 32, "#8a7e6a");
  px(ctx, 0, 40, 128, 1, "#6e6450");
  for (let y = 44; y < 72; y += 6) for (let x = (y % 12) * 2; x < 128; x += 16) px(ctx, x, y, 5, 1, "#7e7260");
  for (let i = 0; i < 3; i++) {
    px(ctx, 52 + i * 8, 64, 7, 1, "#d8d4c8");
    px(ctx, 52 + i * 8, 64, 1, 6, "#d8d4c8");
  }
  // the bench with lunchboxes
  const b = SCHOOL_SCREENS.school_yard.things.bench.box;
  block(ctx, b.x + 2, b.y + 10, b.w - 4, 5, "#8a5a3a", "#a8703a", "#6e4a30");
  for (const lx of [b.x + 5, b.x + b.w - 8]) px(ctx, lx, b.y + 15, 3, 10, OUTLINE);
  block(ctx, b.x + 2, b.y + 4, b.w - 4, 4, "#8a5a3a", "#a8703a");
  for (const [lx, c] of [[b.x + 8, "#a8443a"], [b.x + 24, "#4a6070"]]) {
    px(ctx, lx, b.y + 5, 8, 6, OUTLINE);
    px(ctx, lx + 1, b.y + 6, 6, 4, c);
    px(ctx, lx + 3, b.y + 4, 2, 1, OUTLINE);
  }
}

// two classmates turn the rope, the Pal skips in the middle
const ROPE_FRIENDS = [
  { fur: "#e8e0d0", coat: "#6e8a4a", scarf: "#e8c860", ears: "bunny" },
  { fur: "#a8a094", coat: "#a8443a", scarf: "#ece4d8", ears: "mouse" },
];

function drawSchoolYardFront(ctx) {
  const t = now();
  const skipping = actNow("skiprope");
  const r = SCHOOL_SCREENS.school_yard.things.rope.box;
  drawShopper(ctx, r.x + 1, 48, ROPE_FRIENDS[0], 0, false);
  drawShopper(ctx, r.x + 34, 48, ROPE_FRIENDS[1], 0, true);
  // the rope swings round: over the top when up, along the ground when down
  const phase = skipping ? Math.cos(skipping.t * 6) : Math.cos(t * 2);
  const depth = Math.round(phase * 12);
  for (let i = 0; i <= 26; i++) {
    const x = r.x + 7 + i;
    const sag = Math.round(Math.sin(i / 26 * Math.PI) * depth);
    px(ctx, x, 55 - sag + 6, 1, 1, "#e8c860");
  }
  // the tyre on its rope
  const ride = actNow("tyreswing");
  const s = ride ? tyreSwing(ride.t) : Math.sin(t * 0.8) * 0.2;
  const tx = 65 + Math.round(s * 8);
  for (let y = 12; y < 40; y++) px(ctx, 78 + Math.round((tx - 78) * (y - 12) / 28), y, 1, 1, "#c8b890");
  px(ctx, tx - 7, 40, 14, 6, OUTLINE);
  px(ctx, tx - 6, 41, 12, 4, "#3e3a36");
  px(ctx, tx - 3, 42, 6, 2, "#8a7e6a");
  drawScreenBits(ctx);
}

Object.assign(PLACE_DRAW, {
  school: [drawSchool, drawSchoolFront],
  school_gym: [drawSchoolGym, drawSchoolGymFront],
  school_yard: [drawSchoolYard, drawSchoolYardFront],
});

// ---------- on the Map, top right next to the library ----------

MAP_SPOTS.school = { x: 105, y: 22, w: 22, h: 21 };

drawPremiumMap = (base => ctx => {
  base(ctx);
  const s = MAP_SPOTS.school;
  // red brick with a white trim, a bell tower and a clock
  px(ctx, s.x + 1, s.y + 8, 20, 11, "#8a4a3a");
  for (let y = s.y + 10; y < s.y + 19; y += 3) px(ctx, s.x + 1, y, 20, 1, "#7a3e30");
  for (let i = 0; i < 4; i++) px(ctx, s.x + i, s.y + 8 - i, 22 - i * 2, 1, "#4a3a3a");
  px(ctx, s.x + 8, s.y + 1, 6, 6, "#8a4a3a");
  px(ctx, s.x + 7, s.y, 8, 1, "#4a3a3a");
  px(ctx, s.x + 10, s.y + 2, 2, 2, "#e8c860");
  px(ctx, s.x + 9, s.y + 12, 4, 7, "#4a3220");
  px(ctx, s.x + 3, s.y + 11, 4, 4, "#e8c860");
  px(ctx, s.x + 15, s.y + 11, 4, 4, "#e8c860");
  px(ctx, s.x + 10, s.y - 3, 1, 3, "#3e2a1a");
  px(ctx, s.x + 11, s.y - 3, 3, 2, "#a8443a");
  if (!schoolVisited()) drawMapAlert(ctx, s.x + s.w - 13, s.y - 9 + Math.round(Math.abs(Math.sin(now() * 4)) * -2));
})(drawPremiumMap);

const SCHOOL_VISIT_KEY = "pocket-pals-school-visited";
let schoolSeen = null;

function schoolVisited() {
  if (schoolSeen === null) schoolSeen = localStorage.getItem(SCHOOL_VISIT_KEY) === "1";
  return schoolSeen;
}

function markSchoolVisited() {
  if (schoolVisited()) return;
  schoolSeen = true;
  localStorage.setItem(SCHOOL_VISIT_KEY, "1");
}

// ---------- Trick Class: copy Miss Clover's signs ----------

// the trick the next lesson counts for, picked on the blackboard
let lessonTrick = null;

const CLASS_SLOT_Y = 59;

class TrickClass extends TownGame {
  constructor(...args) {
    super(...args);
    this.moves = this.level >= 3 ? ["sit", "paw", "spin", "jump", "bow"] : ["sit", "paw", "spin", "jump"];
    this.seq = [];
    this.newRound(2);
    this.doing = null;
    // no clock in Trick Class, the lesson goes on until you copy a wrong sign
    this.timeLeft = Infinity;
  }

  slotX(i) {
    const w = this.moves.length * 16 - 3;
    return Math.round(76 - w / 2 + i * 16);
  }

  newRound(length) {
    this.seq = Array.from({ length }, () => tgPick(this.moves));
    this.showRound();
  }

  showRound() {
    this.phase = "show";
    this.at = 0;
    this.got = 0;
    this.wait = 0.8;
  }

  showTime() {
    return 0.75 / this.fast;
  }

  keyDown(key) {
    const i = Number(key) - 1;
    if (i >= 0 && i < this.moves.length) this.press(this.moves[i]);
  }

  tap(x, y) {
    if (this.over) return;
    this.moves.forEach((m, i) => {
      if (inBox(x, y, { x: this.slotX(i) - 3, y: CLASS_SLOT_Y - 3, w: 15, h: 15 })) this.press(m);
    });
  }

  press(move) {
    if (this.over || this.phase !== "copy") return;
    this.doing = { move, t: 0 };
    if (move !== this.seq[this.got]) {
      this.bad(0, 60, 22);
      this.phase = "oops";
      this.wait = 1.4;
      return;
    }
    this.got++;
    music.sfx("pop");
    if (this.got === this.seq.length) {
      this.good(8 * this.seq.length, 60, 22);
      this.phase = "yay";
      this.wait = 0.9;
    }
  }

  update(dt) {
    if (!this.tick(dt)) return;
    if (this.doing) {
      this.doing.t += dt;
      if (this.doing.t > 0.5) this.doing = null;
    }
    this.wait -= dt;
    if (this.wait > 0) return;
    if (this.phase === "show") {
      this.at++;
      this.wait = this.showTime();
      if (this.at > this.seq.length) {
        this.phase = "copy";
        this.got = 0;
      }
    } else if (this.phase === "yay") {
      // one more sign on the end, like a growing song
      if (this.seq.length < 9) this.seq.push(tgPick(this.moves));
      else this.seq = this.seq.map(() => tgPick(this.moves));
      this.showRound();
    } else if (this.phase === "oops") {
      this.over = true;
      this.onEnd(this.score);
    }
  }

  draw(ctx) {
    drawSchoolRoom(ctx, true);
    this.dim(ctx);
    const showing = this.phase === "show" && this.at >= 1 && this.at <= this.seq.length && this.wait > 0.15 / this.fast;
    drawClover(ctx, CLOVER.x, CLOVER.y, showing ? this.seq[this.at - 1] : null, showing);
    // chalk dots on the board: one for each sign, filled as you copy them
    this.seq.forEach((m, i) => {
      const x = 32 + i * 5;
      const lit = this.phase === "show" ? i < this.at : i < this.got || this.phase === "yay";
      px(ctx, x, 14, 3, 3, lit ? "#e8c860" : "#5a6a5e");
    });
    const word = this.phase === "show" ? "WATCH" : this.phase === "copy" ? "YOUR TURN" : this.phase === "yay" ? "GREAT!" : "OOPS";
    drawWord(ctx, word, 32, 20, this.phase === "oops" ? "#c0504a" : "#d8d4c8");
    // your Pal does each sign as you tap it
    const d = this.doing;
    const face = this.phase === "oops" ? "sad" : "happy";
    if (d && this.phase !== "oops") drawTrickPal(ctx, d.move, Math.min(1, d.t / 0.5), 56, 34, this.skin, face, false, this.outfit, activeDye());
    else drawPal(ctx, this.skin, 56, 34 + (this.phase === "copy" ? 0 : Math.floor(now() * 2) % 2), face, false, this.outfit, activeDye());
    // the sign buttons
    px(ctx, this.slotX(0) - 4, CLASS_SLOT_Y - 4, this.moves.length * 16 + 4, 17, "rgba(46,30,20,0.6)");
    this.moves.forEach((m, i) => {
      const x = this.slotX(i);
      const on = d && d.move === m;
      tgSlot(ctx, x - 1, CLASS_SLOT_Y - 1, on);
      drawGrid(ctx, SIGN_ROWS[m], x + 1, CLASS_SLOT_Y + 1, { x: SIGN_COLORS[m] });
    });
    this.drawPops(ctx);
  }

  hudText() {
    const t = lessonTrick && TRICKS[lessonTrick];
    return "Lv " + this.level + "  Score " + this.score + (this.streak > 1 ? "  x" + this.streak : "") +
      "   Row " + this.seq.length + (t ? "   Lesson: " + t.name + " (" + TRICK_PASS + " to pass)" : "");
  }
}

// tiny blocky letters for the blackboard, 3x5 each
const CHALK_FONT = {
  W: ["x.x", "x.x", "xxx", "xxx", "x.x"], A: [".x.", "x.x", "xxx", "x.x", "x.x"], T: ["xxx", ".x.", ".x.", ".x.", ".x."],
  C: [".xx", "x..", "x..", "x..", ".xx"], H: ["x.x", "x.x", "xxx", "x.x", "x.x"], Y: ["x.x", "x.x", ".x.", ".x.", ".x."],
  O: [".x.", "x.x", "x.x", "x.x", ".x."], U: ["x.x", "x.x", "x.x", "x.x", "xxx"], R: ["xx.", "x.x", "xx.", "x.x", "x.x"],
  N: ["x.x", "xxx", "xxx", "x.x", "x.x"], G: [".xx", "x..", "x.x", "x.x", ".xx"], E: ["xxx", "x..", "xx.", "x..", "xxx"],
  P: ["xx.", "x.x", "xx.", "x..", "x.."], S: [".xx", "x..", ".x.", "..x", "xx."], "!": [".x.", ".x.", ".x.", "...", ".x."],
};

function drawWord(ctx, word, x, y, color) {
  for (const ch of word) {
    if (CHALK_FONT[ch]) drawGrid(ctx, CHALK_FONT[ch], x, y, { x: color });
    x += 4;
  }
}

GAME_LEVELS.unlock.school = [0, 100, 200, 300, 400];

GAMES.school = {
  name: "Trick Class", place: "school",
  tutorial: "Miss Clover holds up signs one after another: sit, paw, spin and jump (and bow from level 3). Watch closely, then tap the same signs in the same order (or press 1 to 5). " +
    "Get them all right and she adds one more sign. There's no clock, the lesson goes on until you tap a wrong sign. " +
    "Score " + TRICK_PASS + " or more and the lesson counts for the trick you picked on the blackboard.",
  make: (skin, outfit, onEnd, level) => new TrickClass(skin, outfit, onEnd, level),
  guide: [
    { title: "Trick Class", text: "Miss Clover holds up signs one by one. Watch which ones and in what order!", box: { x: 4, y: 10, w: 28, h: 42 } },
    { title: "Your turn", text: "When the board says YOUR TURN, tap the same signs in the same order. Your Pal does each one.", box: { x: 40, y: 54, w: 72, h: 17 } },
    { title: "Pass the lesson", text: "Every row you get right gets one sign longer. One wrong sign and class is over! Score " + TRICK_PASS + " to pass, " + TRICK_LESSONS + " passed lessons and your Pal knows the trick!" },
  ],
  after: score => lessonDone(score),
};

async function lessonDone(score) {
  const id = lessonTrick && !knowsTrick(lessonTrick) ? lessonTrick : nextTrick();
  if (!id) return;
  const t = TRICKS[id];
  if (score < TRICK_PASS) {
    setTimeout(() => toast("So close! Score " + TRICK_PASS + " in Trick Class for the " + t.name + " lesson to count. Try again!"), 2500);
    return;
  }
  const result = await act(() => backend.schoolLesson(id));
  if (!result) return;
  state = result.state;
  refreshPanel();
  lessonTrick = id;
  if (result.learned) {
    lessonTrick = null;
    showPopup(state.pet.name + " learned " + t.name + "!",
      "Miss Clover gives you a gold star and " + result.sparkles + " Sparkles. Find it under Skins at home to show it off, or use it as a pose in photos!", state.pet.skin);
    const c = $("popup-canvas").getContext("2d");
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    drawTrickPal(c, id, t.photo, 10, 14 - Math.min(0, (t.move(t.photo).dy || 0) + 6), state.pet.skin, "happy", false, state.pet.outfit, activeDye());
    setTimeout(() => showTrick(id, true), 400);
  } else {
    setTimeout(() => toast("Lesson passed! " + t.name + ": " + result.lessons + " of " + TRICK_LESSONS + " lessons. " +
      (TRICK_LESSONS - result.lessons) + " more to go!"), 2500);
  }
}

// ---------- music: a bouncy little march ----------

TUNES.school = {
  beat: 0.27, lead: "square", volume: 0.04, bass: [48, 43, 45, 41],
  notes: [
    [72, 1], [72, 1], [79, 2], [79, 1], [81, 1], [79, 2],
    [77, 1], [76, 1], [74, 1], [72, 1], [74, 2], [0, 2],
    [76, 1], [77, 1], [79, 2], [84, 1], [81, 1], [79, 2],
    [77, 1], [74, 1], [76, 1], [74, 1], [72, 3], [0, 3],
  ],
};
