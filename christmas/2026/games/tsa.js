// Checkpoint Charlie — spot the item that shouldn't fly in three X-rayed bags,
// then deal with one very unruly passenger. Wrong clicks cost nothing.
// Outro: the officer facepalms. He needs a break (→ massage voucher).
import { h, wait, shuffle } from '../core/dom.js';
import { sfx, floatText } from '../core/fx.js';

export const meta = {
  title: 'Security Checkpoint',
  howTo: 'Three bags are coming through the X-ray. In each one, click the item that isn\'t allowed. Then check the last passenger.',
};

const BAGS = [
  { ok: ['👕', '🧦', '📚', '🪥'], bad: '🧴', quip: 'Shampoo. Way over 3.4 ounces.' },
  { ok: ['👟', '🎧', '💻', '🕶️'], bad: '🔮', quip: 'A snow globe. Too much liquid.' },
  { ok: ['🎁', '🧣', '📷', '🧤'], bad: '🦌', quip: 'That is a reindeer.' },
];

// Where the five items sit inside the bag outline (px within the 480×270 bag).
const SLOTS = [[40, 40], [190, 28], [340, 46], [100, 150], [270, 152]];

const SANTA_LINES = [
  { santa: 'Ho ho ho! Me and my nine reindeer are flying today.', reply: 'ID, please.' },
  { santa: 'Here you go.', card: true, reply: 'Sir, this is a Christmas card.' },
  { santa: 'And I\'m not taking my boots off.', reply: 'Sir, please step aside.' },
  { santa: 'Do you know who I am? You\'re on the naughty list!', angry: true },
];

export async function play(root, { recipient, options }) {
  root.classList.add('tsa');
  const hint = h('div', { class: 'hint' });
  const screen = h('div', { class: 'xray' });
  const monitor = h('div', { class: 'monitor' }, screen, h('div', { class: 'scanline' }));
  const quip = h('div', { class: 'quip' });
  const officerFace = h('div', { class: 'face', text: options.officer ?? '👮‍♂️' });
  const officer = h('div', { class: 'officer' }, officerFace, h('div', { class: 'nameplate', text: `Officer ${recipient.name}` }));
  const suitcase = h('div', { class: 'suitcase', text: '🧳' });

  root.append(
    hint,
    h('div', { class: 'wall-sign', text: 'SECURITY CHECKPOINT · LANE 1' }),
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
  const santa = h('div', { class: 'santa', text: '🎅' });
  const replies = h('div', { class: 'replies' });
  root.append(santa, bubble, replies);
  await wait(900);

  for (const line of SANTA_LINES) {
    bubble.replaceChildren(h('p', { text: line.santa }));
    if (line.card) {
      bubble.append(h('div', { class: 'id-card' },
        h('span', { class: 'photo', text: '🎅' }),
        h('span', { text: 'NAME: S. Claus\nADDRESS: North Pole' })));
    }
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
    sfx.pop();
    if (line.angry) { santa.classList.add('angry'); break; }
    await new Promise((resolve) => {
      replies.replaceChildren(h('button', { class: 'btn', text: line.reply, onclick: resolve }));
    });
    sfx.click();
    replies.replaceChildren();
    await wait(250);
  }

  // ── 3. Outro: facepalm ──
  sfx.bad();
  root.classList.add('alarm');
  await wait(1900);
  bubble.remove();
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
