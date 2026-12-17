// Background music, made with the Web Audio API.
// No music files, the notes are written right here.

// a slow cosy tune for the house
const HOME_TUNE = {
  beat: 0.42, lead: "sine", volume: 0.08, bass: [45, 41, 48, 43],
  notes: [
    [69, 2], [72, 1], [71, 1], [69, 2], [64, 2],
    [65, 1], [67, 1], [69, 1], [67, 1], [64, 4],
    [62, 2], [65, 1], [64, 1], [62, 2], [57, 2],
    [59, 1], [60, 1], [62, 1], [64, 1], [57, 4],
  ],
};

// a happier faster one for the minigames
const GAME_TUNE = {
  beat: 0.26, lead: "triangle", volume: 0.12, bass: [48, 48, 53, 55],
  notes: [
  // [note, beats]   note numbers: 60 is middle C, 0 is a rest
  [64, 1], [67, 1], [69, 1], [67, 1], [64, 1], [62, 1], [60, 2],
  [62, 1], [64, 1], [67, 1], [64, 1], [62, 2], [0, 2],
  [64, 1], [67, 1], [69, 1], [72, 1], [71, 1], [69, 1], [67, 2],
  [69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [0, 2],
  ],
};

const TUNES = { home: HOME_TUNE, game: GAME_TUNE };

const music = {
  ctx: null,
  timer: null,
  tune: "home",
  muted: localStorage.getItem("pocket-pals-muted") === "yes",

  note(freqNumber, start, length, type, volume) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, (freqNumber - 69) / 12);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain).connect(this.out);
    osc.start(start);
    osc.stop(start + length);
  },

  playLoop() {
    const tune = TUNES[this.tune];
    const beat = tune.beat;
    // while the browser has the sound paused, don't pile up notes, they'd all play at once later
    if (this.ctx.state !== "running") {
      this.timer = setTimeout(() => this.playLoop(), 500);
      return;
    }
    let t = this.ctx.currentTime + 0.05;
    let beats = 0;
    for (const [n, len] of tune.notes) {
      if (n) this.note(n, t, len * beat * 0.9, tune.lead, tune.volume);
      t += len * beat;
      beats += len;
    }
    for (let b = 0; b < beats; b += 4) {
      this.note(tune.bass[(b / 4) % tune.bass.length], this.ctx.currentTime + 0.05 + b * beat, beat * 3.5, "sine", 0.08);
    }
    this.timer = setTimeout(() => this.playLoop(), beats * beat * 1000);
  },

  // name is "home" or "game"
  start(name = this.tune) {
    if (this.timer && name === this.tune) return;
    this.stop();
    this.tune = name;
    if (this.muted) return;
    this.ctx = this.ctx || new AudioContext();
    this.ctx.resume();
    // all notes go through "out", so stop() can silence notes that are already planned
    this.out = this.ctx.createGain();
    this.out.connect(this.ctx.destination);
    this.playLoop();
  },

  stop() {
    clearTimeout(this.timer);
    this.timer = null;
    if (this.out) this.out.disconnect();
  },

  // sound effects for tapping things in the rooms
  sfx(kind) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const out = this.out;
    if (!out) return;
    if (kind === "click") this.note(84, t, 0.05, "square", 0.03);
    if (kind === "pop") this.note(76, t, 0.08, "sine", 0.08);
    if (kind === "squeak") { this.note(88, t, 0.08, "square", 0.04); this.note(91, t + 0.08, 0.08, "square", 0.04); }
    if (kind === "chime") [72, 76, 79, 84].forEach((n, i) => this.note(n, t + i * 0.12, 0.4, "sine", 0.06));
    if (kind === "tick") this.note(96, t, 0.03, "square", 0.02);
    if (kind === "knock") { this.note(40, t, 0.08, "triangle", 0.15); this.note(40, t + 0.15, 0.08, "triangle", 0.15); }
    if (kind === "dingdong") { this.note(79, t, 0.5, "sine", 0.08); this.note(75, t + 0.35, 0.7, "sine", 0.08); }
    if (kind === "whistle") this.note(93, t, 0.6, "sine", 0.05);
    if (kind === "firework") {
      [79, 81, 83, 86, 88].forEach((n, i) => this.note(n, t + i * 0.07, 0.08, "sine", 0.025));
      this.note(43, t + 0.45, 0.35, "triangle", 0.16);
      [96, 91, 94].forEach((n, i) => this.note(n, t + 0.5 + i * 0.09, 0.05, "square", 0.012));
    }
  },

  // short sound effects
  blip(good) {
    if (this.muted || !this.timer) return;
    const t = this.ctx.currentTime;
    if (good) this.note(79, t, 0.12, "square", 0.05);
    else this.note(40, t, 0.25, "sawtooth", 0.06);
  },

  toggle() {
    this.muted = !this.muted;
    localStorage.setItem("pocket-pals-muted", this.muted ? "yes" : "no");
    return this.muted;
  },
};
