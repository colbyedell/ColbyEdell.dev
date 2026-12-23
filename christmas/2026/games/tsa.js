// Security Checkpoint: spot the item that isn't allowed in three X-rayed bags,
// then check one last passenger's passport. Wrong clicks cost nothing.
// Outro: told to put the passport face down, the passenger puts their own face on the scanner.
// The officer facepalms.
import { h, wait, shuffle } from '../core/dom.js';
import { sfx, floatText } from '../core/fx.js';

export const meta = {
  title: 'Security Checkpoint',
  howTo: 'Click the item that isn\'t allowed in each bag.',
};

const BAGS = [
  { ok: ['👕', '🧦', '📚', '🪥'], bad: '🧴', quip: 'That bottle is too big.' },
  { ok: ['👟', '🎧', '💻', '🕶️'], bad: '🔨', quip: 'Tools go in a checked bag.' },
  { ok: ['🎁', '🧣', '📷', '🧤'], bad: '✂️', quip: 'Scissors aren\'t allowed.' },
];

// Where the five items sit inside the bag outline (px within the 480×270 bag).
const SLOTS = [[40, 40], [190, 28], [340, 46], [100, 150], [270, 152]];

export async function play(root, { recipient, options }) {
  root.classList.add('tsa');
  const hint = h('div', { class: 'hint' });
  const screen = h('div', { class: 'xray' });
  const monitor = h('div', { class: 'monitor' }, screen, h('div', { class: 'scanline' }));
  const quip = h('div', { class: 'quip' });
  const officerFace = h('div', { class: 'face', text: options.officer ?? '👮‍♂️' });
  const officer = h('div', { class: 'officer' }, officerFace, h('div', { class: 'nameplate', text: options.officerName ?? `Officer ${recipient.name}` }));
  const suitcase = h('div', { class: 'suitcase', text: '🧳' });

  root.append(
    hint,
    monitor,
    h('div', { class: 'belt' }),
    suitcase,
    officer,
    quip,
  );

  // ── 1. Three bags ──
  for (let i = 0; i < BAGS.length; i++) {
    hint.textContent = `Bag ${i + 1} of ${BAGS.length}: click the item that isn't allowed.`;
    quip.textContent = '';
    suitcase.classList.remove('roll');
    void suitcase.offsetWidth;
    suitcase.classList.add('roll');
    sfx.beep(440, 0.12);
    await scanBag(root, screen, BAGS[i], quip);
    await wait(2600);
  }

  // ── 2. The passenger ──
  monitor.classList.add('away');
  suitcase.remove();
  quip.remove();
  hint.textContent = 'One more passenger.';
  await wait(700);

  const bubble = h('div', { class: 'bubble' });
  const passenger = h('div', { class: 'passenger', text: options.passenger ?? '🧑' });
  const passport = h('div', { class: 'passport', text: 'PASSPORT' });
  const scanner = h('div', { class: 'scanner' });
  const replies = h('div', { class: 'replies' });
  root.append(scanner, passenger, passport, bubble, replies);
  await wait(900);

  const say = (text) => {
    bubble.replaceChildren(h('p', { text }));
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    sfx.pop();
  };

  say('Hi. Here\'s my passport.');
  await new Promise((resolve) => {
    replies.replaceChildren(h('button', { class: 'btn', text: 'Place your passport face down on the scanner.', onclick: resolve }));
  });
  sfx.click();
  replies.remove();
  await wait(300);
  say('Face down. Okay.');
  await wait(1700);

  // The passenger leans over and puts their own face on the scanner.
  bubble.remove();
  passenger.classList.add('lean');
  passport.classList.add('up'); // still holding the passport in the air
  await wait(1100);
  scanner.classList.add('error');
  sfx.bad();
  await wait(1900);

  // ── 3. Outro: facepalm ──
  officerFace.textContent = options.facepalm ?? '🤦‍♂️';
  officer.classList.add('facepalm');
  sfx.whoosh();
  await wait(2400);
  hint.textContent = 'Time for a break.';
  await wait(2200);
}

/** Show one bag on the monitor; resolves once the bad item is clicked. */
function scanBag(root, screen, bag, quip) {
  return new Promise((resolve) => {
    const slots = shuffle(SLOTS);
    const items = shuffle([...bag.ok.map((e) => ({ e, bad: false })), { e: bag.bad, bad: true }]);
    const bagEl = h('div', { class: 'bag' });
    let solved = false;

    items.forEach((item, i) => {
      const el = h('button', { class: 'item', text: item.e, style: { left: `${slots[i][0]}px`, top: `${slots[i][1]}px` } });
      el.addEventListener('click', () => {
        if (solved) return;
        if (!item.bad) {
          sfx.bad();
          el.classList.remove('shake');
          void el.offsetWidth;
          el.classList.add('shake');
          floatText(root, 460, 250, 'That one\'s fine. Try another.', '#ffe9a8');
          return;
        }
        solved = true;
        sfx.good();
        el.classList.add('caught');
        bagEl.append(h('div', { class: 'stamp', text: 'CONFISCATED' }));
        quip.textContent = bag.quip;
        resolve();
      });
      bagEl.append(el);
    });
    screen.replaceChildren(bagEl);
  });
}
