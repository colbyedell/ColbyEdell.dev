// Runs one recipient's flow:  intro → their mini-game → gift reveal.
//
//   play.html?who=grandpa          normal
//   play.html?who=grandpa&skip=1   jump straight to the reveal (for testing)
//
// A game is a module in ../games/<name>.js (with optional <name>.css) that exports:
//   meta  = { title, howTo }
//   play(root, ctx) → Promise that resolves once the game (and its outro) is finished.
//     root: an empty 1280×720 element to build in
//     ctx:  { recipient, options }   (options = recipient.gameOptions from gifts.js)
import { recipients, FROM, YEAR } from '../gifts.js';
import { h, fitStage } from './dom.js';
import { giftbox, snow, sfx } from './fx.js';
import { reveal } from './reveal.js';

const stage = document.getElementById('stage');
fitStage(stage);

const params = new URLSearchParams(location.search);
const recipient = recipients.find((r) => r.id === params.get('who'));

function show(className) {
  const screen = h('div', { class: `screen ${className}` });
  stage.replaceChildren(screen);
  return screen;
}

function loadCss(href) {
  return new Promise((resolve) => {
    const link = h('link', { rel: 'stylesheet', href });
    link.onload = link.onerror = resolve; // a game without a stylesheet is fine
    document.head.append(link);
  });
}

async function main() {
  if (!recipient) return location.replace('./');

  document.title = `A gift for ${recipient.name} 🎁`;
  stage.style.setProperty('--accent', recipient.color);

  const [game] = await Promise.all([
    import(`../games/${recipient.game}.js`),
    loadCss(`games/${recipient.game}.css`),
  ]);

  if (!params.has('skip')) {
    await intro(game.meta);
    await game.play(show('game'), { recipient, options: recipient.gameOptions ?? {} });
  }

  localStorage.setItem(`xmas${YEAR}.opened.${recipient.id}`, '1');
  await reveal(show('reveal'), recipient, FROM);
}

function intro(meta) {
  return new Promise((resolve) => {
    const screen = show('intro');
    snow(screen);
    screen.append(
      h('a', { class: 'back-link', href: './', text: '← back to the tree' }),
      giftbox(recipient.color, 170),
      h('h1', {}, 'A gift for ', h('b', { text: recipient.name }), '!'),
      h('div', { class: 'prove', text: 'But first… prove it\'s really you.' }),
      h('div', { class: 'card' }, h('h2', { text: meta.title }), h('p', { text: meta.howTo })),
      h('button', { class: 'btn', text: 'I\'m ready!', onclick: () => { sfx.good(); resolve(); } }),
    );
  });
}

main();
