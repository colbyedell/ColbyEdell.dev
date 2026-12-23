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
    id: 'grandpa',
    name: 'Grandpa',
    color: '#d9482b',
    game: 'grill',
    gift: {
      emoji: '🏁',
      title: 'NHRA Gatornationals Tickets',
      tagline: 'Finals day. Nitro, noise, and 330 mph.',
      details: [
        'Sunday, March 14, 2027',
        '58th annual NHRA Gatornationals',
        'Gainesville Raceway · Gainesville, FL',
      ],
      confetti: ['🏁', '🏎️', '🔥', '💨', '🐊'],
    },
  },
  {
    id: 'grandma',
    name: 'Grandma',
    color: '#8e5bd0',
    game: 'puzzle',
    gameOptions: {
      // Optional: a photo to use as the puzzle picture (path relative to play.html),
      // e.g. image: 'assets/grandma.jpg'. Without it, a picture is painted from the gift below.
      image: null,
      colors: ['#3b1d6e', '#b0408f', '#f29e4c'],
      decor: ['✨', '🎭', '🎶', '🌙', '🍷', '⭐'],
    },
    // TODO(Colby): placeholder until Grandma's gift is decided.
    gift: {
      emoji: '🎭',
      title: 'A Special Night Out',
      tagline: 'Dress up. I\'m driving.',
      details: ['Date: you pick!', 'Details to come'],
      confetti: ['🎭', '✨', '🧩', '💜', '🌙'],
    },
  },
  {
    id: 'mom',
    name: 'Mom',
    color: '#1f8a5b',
    game: 'embroider',
    gameOptions: {
      motif: 'dinner',            // see MOTIFS in games/embroider.js
      lines: ['Dinner', 'is on me!'], // the words that get embroidered (keep them short)
    },
    // TODO(Colby): placeholder until Mom's gift is decided.
    gift: {
      emoji: '🍽️',
      title: 'A Fancy Dinner Out',
      tagline: 'No cooking. No dishes. Just dessert.',
      details: ['Date: you pick!', 'Restaurant to be revealed'],
      confetti: ['🍽️', '🧵', '🥂', '🪡', '💚'],
    },
  },
  {
    id: 'dad',
    name: 'Dad',
    color: '#2b6fd9',
    game: 'tsa',
    gift: {
      emoji: '💆‍♂️',
      title: 'A Massage Voucher',
      tagline: 'You\'ve earned it. Shoes may stay ON.',
      details: ['One full, uninterrupted hour', 'Zero unruly passengers'],
      confetti: ['💆‍♂️', '✈️', '🧳', '😌', '💙'],
    },
  },
];
