// The landing page: a tree with one gift per recipient.
import { recipients, TITLE, YEAR } from '../gifts.js';
import { h, fitStage } from './dom.js';
import { giftbox, snow } from './fx.js';

const stage = document.getElementById('stage');
fitStage(stage);
document.title = `🎄 ${TITLE}`;

const key = (r) => `xmas${YEAR}.opened.${r.id}`;

const screen = h('div', { class: 'screen hub' });
snow(screen, 60);
screen.append(
  h('h1', { text: `🎄 ${TITLE} 🎄` }),
  h('div', { class: 'sub', text: 'Find your name. Claim your gift.' }),
  h('div', { class: 'ground' }),
  h('div', { class: 'tree', text: '🎄' }),
  h('div', { class: 'gifts' }, recipients.map((r) =>
    h('a', { class: `gift${localStorage.getItem(key(r)) ? ' opened' : ''}`, href: `play.html?who=${r.id}` },
      giftbox(r.color, 150),
      h('span', { class: 'tag', text: r.name }),
    ))),
  h('button', {
    class: 'reset',
    text: 'reset',
    title: 'Mark every gift as unopened',
    onclick: () => { recipients.forEach((r) => localStorage.removeItem(key(r))); location.reload(); },
  }),
);
stage.append(screen);
