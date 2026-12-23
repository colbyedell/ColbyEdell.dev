// ─────────────────────────────────────────────────────────────
//  Christmas 2026 — the ONLY file you need to edit for content.
//
//  Each recipient gets a link:  play.html?who=<id>
//  `game` is the file name (without .js) of a module in ./games/
//  `gameOptions` is passed straight to that game.
//  `gift` is what the reveal card shows after the game is won.
// ─────────────────────────────────────────────────────────────

export const YEAR = 2026;
export const TITLE = 'Christmas 2026';
export const FROM = 'Colby';

export const recipients = [
  {
    id: 'grampa',
    name: 'Grampa',
    color: '#d9482b',
    game: 'grill',
    gift: {
      emoji: '🏁',
      title: 'NHRA Gatornationals Tickets',
      tagline: 'Final day of the 2027 Gatornationals.',
      details: [
        'Sunday, March 14, 2027',
        'Gainesville Raceway, Gainesville, FL',
      ],
      confetti: ['🏁', '🏎️', '🔥', '💨', '🐊'],
    },
  },
  {
    id: 'meema',
    name: 'Meema',
    color: '#8e5bd0',
    game: 'puzzle',
    gameOptions: {
      // Optional: a photo to use as the puzzle picture (path relative to play.html),
      // e.g. image: 'assets/meema.jpg'. Without it, a picture is painted from the gift below.
      image: null,
      colors: ['#3b1d6e', '#b0408f', '#f29e4c'],
      decor: ['✨', '🕯️', '🎶', '🌙', '🎻', '⭐'],
    },
    gift: {
      emoji: '🕯️',
      title: 'Fleetwood Mac Candlelight Concert',
      tagline: 'Pick the date that works for you.',
      details: ['January 24', 'May 15', 'July 10'],
      confetti: ['🕯️', '🎶', '🧩', '💜', '✨'],
    },
  },
  {
    id: 'mom',
    name: 'Mom',
    color: '#1f8a5b',
    game: 'embroider',
    gameOptions: {
      motif: 'star',              // see MOTIFS in games/embroider.js
      lines: ['Michelin Star', 'Dinner'], // the words that get embroidered (keep them short)
    },
    gift: {
      emoji: '🍽️',
      title: 'A Michelin Star Dinner',
      tagline: 'At the restaurant of your choice.',
      details: [],
      confetti: ['⭐', '🍽️', '🧵', '🥂', '🪡'],
    },
  },
  {
    id: 'dad',
    name: 'Dad',
    color: '#2b6fd9',
    game: 'tsa',
    gameOptions: {
      officerName: 'Officer Edell', // the name badge in the game
    },
    gift: {
      emoji: '💆‍♂️',
      title: 'A Massage Voucher',
      tagline: 'Take a day to relax.',
      details: [],
      confetti: ['💆‍♂️', '✈️', '🧳', '😌', '💙'],
    },
  },
];
