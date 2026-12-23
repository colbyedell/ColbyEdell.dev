// The shared "you won — here's your gift" screen.
import { h, wait } from './dom.js';
import { confetti, giftbox, sfx } from './fx.js';

export async function reveal(root, recipient, from) {
  const { gift } = recipient;
  root.classList.add('reveal');

  const box = giftbox(recipient.color, 260);
  const card = h('div', { class: 'gift-card' },
    h('div', { class: 'emoji', text: gift.emoji }),
    h('div', { class: 'merry', text: `Merry Christmas, ${recipient.name}!` }),
    h('h1', { text: gift.title }),
    gift.tagline && h('div', { class: 'tagline', text: gift.tagline }),
    h('ul', {}, (gift.details ?? []).map((d) => h('li', { text: d }))),
    h('div', { class: 'from', text: `With love, ${from} ❤️` }),
  );
  const actions = h('div', { class: 'actions' },
    h('a', { class: 'btn ghost', href: './', text: '🎄 Back to the tree', style: { textDecoration: 'none' } }),
    h('button', { class: 'btn ghost', text: '↻ Play again', onclick: () => location.reload() }),
  );
  root.append(h('div', { class: 'rays' }), box, card, actions);

  await wait(900);
  box.classList.add('rattle');
  for (let i = 0; i < 5; i++) { sfx.click(); await wait(160); }
  box.classList.remove('rattle');

  root.classList.add('open');
  sfx.fanfare();
  const emojis = gift.confetti ?? ['🎉', '✨', '🎄', '⭐'];
  confetti(root, emojis, 70);
  await wait(1400);
  confetti(root, emojis, 50);
  await wait(1800);
  confetti(root, ['✨', '⭐', '❄️', ...emojis], 40);
}
