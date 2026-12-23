// Grill Master — pull the rope to open the lid, flip each item, plate it.
// Nothing can be failed: leave something too long and it just gets "extra crispy".
// Outro: the smoke clears onto a drag strip, the "Christmas tree" counts down, a car launches.
import { h, wait, rand, shuffle } from '../core/dom.js';
import { sfx, confetti, floatText } from '../core/fx.js';

export const meta = {
  title: '🔥 Grill Master',
  howTo: 'Pull the rope to open the grill. Click each one when it says FLIP, then again when it says DONE.',
};

const FOODS = ['🥩', '🌭', '🍗', '🍖', '🍔'];
const SLOT_X = [290, 440, 590, 740, 890]; // left edge of each food on the grate

export async function play(root, { recipient }) {
  root.classList.add('grill');
  const hint = h('div', { class: 'hint', text: 'Pull the rope to open the grill! 👉' });
  const lid = h('div', { class: 'lid' }, h('div', { class: 'lid-handle' }), h('div', { class: 'lid-gauge', text: '🌡️' }));
  const handle = h('button', { class: 'rope-handle', text: 'PULL' });
  const rope = h('div', { class: 'rope' }, handle);
  const platter = h('div', { class: 'platter' });

  root.append(
    hint,
    h('div', { class: 'fence' }),
    h('div', { class: 'cart' }),
    h('div', { class: 'bed' }),
    lid,
    rope,
    h('div', { class: 'sign', text: `${recipient.name}'s Patented Lid-Lifter™` }),
    platter,
  );

  const say = (text) => {
    hint.textContent = text;
    hint.classList.remove('pulse');
    void hint.offsetWidth; // restart the animation
    hint.classList.add('pulse');
  };

  // ── 1. The rope ──
  await new Promise((resolve) => handle.addEventListener('click', resolve, { once: true }));
  handle.disabled = true;
  rope.classList.add('pulled');
  sfx.whoosh();
  await wait(250);
  lid.classList.add('open');
  await wait(450);
  rope.classList.remove('pulled');
  rope.classList.add('used');
  sfx.sizzle();
  say('Click each one when it says FLIP!');

  // ── 2. The cooking ──
  await new Promise((allPlated) => {
    let plated = 0;
    const order = shuffle(FOODS.map((_, i) => i));

    const items = FOODS.map((food, i) => {
      const badge = h('span', { class: 'badge' });
      const fill = h('i');
      const el = h('button', { class: 'food raw', style: { left: `${SLOT_X[i]}px` } },
        h('span', { class: 'emoji', text: food }), badge, h('span', { class: 'bar' }, fill));
      const item = {
        el, badge, fill, food,
        state: 'side1',            // side1 → flip → side2 → done → (plated)
        t: -0.5 - order[i] * 0.7,  // staggered starts
        dur: rand(3.2, 4.6),
        waiting: 0,
      };
      el.addEventListener('click', () => onClick(item));
      root.append(el);
      return item;
    });

    function onClick(item) {
      const x = item.el.offsetLeft + 60;
      if (item.state === 'side1' || item.state === 'side2') {
        sfx.click();
        item.el.classList.remove('shake');
        void item.el.offsetWidth;
        item.el.classList.add('shake');
        floatText(root, x, 350, 'Not yet…', '#ffe9a8');
      } else if (item.state === 'flip') {
        sfx.sizzle();
        Object.assign(item, { state: 'side2', t: 0, waiting: 0, dur: rand(2.6, 3.6) });
        item.badge.textContent = '';
        item.el.className = 'food flipped';
        floatText(root, x, 350, 'Tssss!', '#fff');
      } else if (item.state === 'done') {
        item.state = 'plated';
        sfx.good();
        item.el.remove();
        platter.append(h('span', { class: 'plated', text: item.food }));
        floatText(root, x, 350, item.crispy ? 'Extra crispy! 😅' : 'Perfect! 👌', '#b8ff9f');
        plated++;
        if (plated === FOODS.length) { clearInterval(timer); allPlated(); }
        else if (plated === 1) say('Now plate them when they say DONE!');
      }
    }

    const timer = setInterval(() => {
      for (const item of items) {
        if (item.state === 'side1' || item.state === 'side2') {
          item.t += 0.1;
          item.fill.style.width = `${Math.max(0, Math.min(1, item.t / item.dur)) * 100}%`;
          if (item.t >= item.dur) {
            const next = item.state === 'side1' ? 'flip' : 'done';
            item.state = next;
            item.badge.textContent = next === 'flip' ? 'FLIP!' : 'DONE!';
            item.el.classList.add('ready', next);
            sfx.ding();
          }
        } else if (item.state === 'flip' || item.state === 'done') {
          item.waiting += 0.1;
          if (item.waiting > 6 && !item.crispy) {
            item.crispy = true;
            item.el.classList.add('crispy');
            floatText(root, item.el.offsetLeft + 60, 350, '🔥🔥🔥', '#fff');
          }
        }
      }
    }, 100);
  });

  // ── 3. Outro: order up → smoke → drag strip ──
  say(`Order up! ${recipient.name}'s still got it. 🔥`);
  confetti(root, ['🥩', '🔥', '🍔', '👨‍🍳'], 40);
  await wait(2200);
  await dragStrip(root);
}

async function dragStrip(root) {
  // Smoke rolls in…
  const smoke = h('div', { class: 'smoke' });
  for (let i = 0; i < 26; i++) {
    smoke.append(h('i', { style: {
      left: `${rand(-10, 95)}%`, top: `${rand(-10, 90)}%`, animationDelay: `${rand(0, 0.7)}s`,
    } }));
  }
  root.append(smoke);
  sfx.whoosh();
  await wait(1500);

  // …and clears on a drag strip.
  const lights = ['amber', 'amber', 'amber', 'green'].map((c) => h('i', { class: c }));
  const car = h('div', { class: 'car', text: '🏎️' });
  const caption = h('div', { class: 'hint', text: 'Speaking of Christmas trees…' });
  const strip = h('div', { class: 'strip' },
    h('div', { class: 'stands', text: '🎉🙌🎉🙌🎉🙌🎉🙌🎉🙌🎉🙌🎉🙌🎉🙌' }),
    h('div', { class: 'road' }),
    h('div', { class: 'tree-pole' }, lights),
    car,
  );
  root.replaceChildren(strip, caption, smoke);
  root.classList.remove('grill');
  smoke.classList.add('clear');
  await wait(1700);

  for (let i = 0; i < 3; i++) {
    lights[i].classList.add('on');
    sfx.beep(520, 0.2);
    await wait(520);
  }
  lights.slice(0, 3).forEach((l) => l.classList.remove('on'));
  lights[3].classList.add('on');
  sfx.beep(1040, 0.6);
  sfx.whoosh();
  caption.textContent = 'GO GO GO! 🏁';
  car.classList.add('launch');
  root.classList.add('shake');
  for (let i = 0; i < 8; i++) {
    strip.append(h('span', { class: 'puff', text: '💨', style: { right: `${60 + i * 40}px`, animationDelay: `${i * 0.04}s` } }));
  }
  await wait(1600);
  smoke.remove();
}
