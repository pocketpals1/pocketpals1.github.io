// Everything players can say to each other on the phone. There is no typing, players are kids.
// The number is what gets saved, so never change what a number means and never reuse one.
// New ones go at the end with the next number, and PHONE_LAST_PHRASE in a new sql file goes up too
// (sql/037_phone.sql has it as private.phone_last_phrase())

const PHONE_GROUPS = [
  { id: "hi", name: "Hi" },
  { id: "feel", name: "Feelings" },
  { id: "pal", name: "Pals" },
  { id: "play", name: "Let's play" },
  { id: "trade", name: "Market" },
  { id: "answer", name: "Answers" },
  { id: "bye", name: "Bye" },
];

const PHONE_PHRASES = {
  1: { group: "hi", text: "Hi!" },
  2: { group: "hi", text: "Hello friend!" },
  3: { group: "hi", text: "Good morning!" },
  4: { group: "hi", text: "Good night!" },
  5: { group: "hi", text: "How are you?" },
  6: { group: "hi", text: "I'm back!" },
  7: { group: "hi", text: "Are you there?" },
  8: { group: "feel", text: "I'm so happy!" },
  9: { group: "feel", text: "I'm a bit sad" },
  10: { group: "feel", text: "I'm so tired" },
  11: { group: "feel", text: "That's so cool!" },
  12: { group: "feel", text: "Haha!" },
  13: { group: "feel", text: "Wow!" },
  14: { group: "feel", text: "Oh no!" },
  15: { group: "feel", text: "I'm bored" },
  16: { group: "feel", text: "I'm fine, thanks!" },
  17: { group: "pal", text: "Look at my Pal!" },
  18: { group: "pal", text: "Your Pal is so cute!" },
  19: { group: "pal", text: "I love your outfit!" },
  20: { group: "pal", text: "My Pal is hungry" },
  21: { group: "pal", text: "My Pal is sleeping" },
  22: { group: "pal", text: "I got a new Pal!" },
  23: { group: "pal", text: "Which Pal do you have?" },
  24: { group: "pal", text: "Look at my room!" },
  25: { group: "pal", text: "I dyed my Pal's fur!" },
  26: { group: "pal", text: "I levelled up!" },
  27: { group: "play", text: "Want to play?" },
  28: { group: "play", text: "Let's play Snack Catch!" },
  29: { group: "play", text: "I beat my high score!" },
  30: { group: "play", text: "Good game!" },
  31: { group: "play", text: "Meet me at the park!" },
  32: { group: "play", text: "See you at the café!" },
  33: { group: "play", text: "Let's go fishing!" },
  34: { group: "play", text: "I caught a big fish!" },
  35: { group: "play", text: "Have you been to the boutique?" },
  36: { group: "play", text: "My garden is blooming!" },
  37: { group: "trade", text: "Check the Market!" },
  38: { group: "trade", text: "Want to swap?" },
  39: { group: "trade", text: "I'm saving up Sparkles" },
  40: { group: "trade", text: "What do you want?" },
  41: { group: "trade", text: "Good deal!" },
  42: { group: "trade", text: "No thanks" },
  43: { group: "answer", text: "Yes!" },
  44: { group: "answer", text: "No" },
  45: { group: "answer", text: "Maybe" },
  46: { group: "answer", text: "OK!" },
  47: { group: "answer", text: "Thank you!" },
  48: { group: "answer", text: "You're welcome!" },
  49: { group: "answer", text: "Sorry!" },
  50: { group: "answer", text: "Me too!" },
  51: { group: "answer", text: "Cool!" },
  52: { group: "answer", text: "I don't know" },
  53: { group: "answer", text: "Best friends!" },
  54: { group: "bye", text: "Bye!" },
  55: { group: "bye", text: "See you tomorrow!" },
  56: { group: "bye", text: "Gotta go!" },
  57: { group: "bye", text: "Have fun!" },
  58: { group: "bye", text: "Merry Christmas!" },
  59: { group: "bye", text: "Happy birthday!" },
  60: { group: "bye", text: "Sweet dreams!" },
};

const PHONE_LAST_PHRASE = 60;

function phraseText(id) {
  return (PHONE_PHRASES[id] || { text: "..." }).text;
}
