// Stitch It — pick three threads; each one embroiders part of the design in that colour
// (border → picture → words). Any colour is right, so there is nothing to get wrong.
import { h, s, wait, tween, clamp } from '../core/dom.js';
import { sfx, confetti } from '../core/fx.js';

export const meta = {
  title: 'Embroidery',
  howTo: 'Pick a thread color and it stitches part of the design. Three threads finish it.',
};

const THREADS = [
  { name: 'Red', color: '#c0263a' },
  { name: 'Green', color: '#1f8a5b' },
  { name: 'Orange', color: '#e8701a' },
  { name: 'Blue', color: '#2a3f93' },
  { name: 'Purple', color: '#7b3fa0' },
  { name: 'Pink', color: '#e2618f' },
];

// Line-art pictures, drawn in a 520×520 hoop. Each entry is a list of SVG path strings.
// Add your own here and set gameOptions.motif to its name.
export const MOTIFS = {
  dinner: [
    'M150 240 A110 110 0 0 1 370 240',                    // cloche dome
    'M250 118 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',      // knob
    'M128 240 L392 240',                                  // rim
    'M142 256 Q260 276 378 256',                          // plate
    'M192 208 A76 76 0 0 1 236 160',                      // shine
    'M104 160 L104 252 M92 160 L92 192 Q104 206 116 192 L116 160', // fork
    'M416 252 L416 160 Q436 180 428 216 L416 216',        // knife
  ],
  star: [
    'M260 105 L279 158 L336 160 L291 195 L307 250 L260 218 L213 250 L229 195 L184 160 L241 158 Z', // star
    'M104 160 L104 252 M92 160 L92 192 Q104 206 116 192 L116 160', // fork
    'M416 252 L416 160 Q436 180 428 216 L416 216',        // knife
  ],
  heart: [
    'M260 262 C210 190 130 210 150 160 C170 110 245 125 260 165 C275 125 350 110 370 160 C390 210 310 190 260 262',
  ],
  ship: [
    'M130 215 L390 215 L360 258 L160 258 Z',
    'M260 215 L260 110 M260 115 L340 200 L260 200 M260 130 L195 200 L260 200',
    'M120 272 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0',
  ],
};

const STEPS = [
  { key: 'border', ask: 'Thread 1 of 3: pick a color for the border' },
  { key: 'motif', ask: 'Thread 2 of 3: pick a color for the picture' },
  { key: 'words', ask: 'Thread 3 of 3: pick a color for the words' },
];

export async function play(root, { options }) {
  root.classList.add('embroider');
  const hint = h('div', { class: 'hint' });
  const needle = h('div', { class: 'needle', text: '🪡' });
  const lines = options.lines ?? ['Merry', 'Christmas'];
  const design = buildDesign(MOTIFS[options.motif] ?? MOTIFS.heart, lines);
  const hoop = h('div', { class: 'hoop' }, h('div', { class: 'clasp' }), h('div', { class: 'fabric' }, design.svg), needle);

  let choose = null; // set while we're waiting for a thread to be picked
  const spools = THREADS.map((t) => h('button', { class: 'spool', style: { '--thread': t.color }, onclick: () => choose?.(t) },
    h('span', { class: 'reel' }), h('span', { class: 'label', text: t.name })));
  const rack = h('div', { class: 'rack' }, spools);
  root.append(hint, hoop, rack);

  for (const step of STEPS) {
    hint.textContent = step.ask;
    rack.classList.add('ready');
    const thread = await new Promise((resolve) => { choose = resolve; });
    choose = null;
    rack.classList.remove('ready');
    sfx.pop();
    hint.textContent = `Stitching in ${thread.name}…`;
    needle.classList.add('sewing');
    await design.stitch(step.key, thread.color, needle);
    needle.classList.remove('sewing');
    sfx.ding();
  }

  // Outro
  hint.textContent = 'Done!';
  hoop.classList.add('finished');
  rack.classList.add('done');
  sfx.fanfare();
  confetti(root, ['🧵', '🪡', '✨', '💕'], 50);
  await wait(3400);
}

function buildDesign(motifPaths, lines) {
  const DASH = 9, GAP = 6;
  const longest = Math.max(...lines.map((l) => l.length));
  const size = clamp(350 / (longest * 0.5), 34, 72);
  const lineHeight = size * 1.12;
  const firstY = 352 - ((lines.length - 1) * lineHeight) / 2 + size * 0.2;

  const hatchBg = s('rect', { width: 5, height: 5 });
  const stitchPath = (d, width) => s('path', { d, fill: 'none', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '0 9999', visibility: 'hidden' });

  const border = [
    stitchPath('M260 34 A226 226 0 1 1 259.9 34', 5),
    stitchPath('M260 50 A210 210 0 1 0 260.1 50', 3),
  ];
  const motif = motifPaths.map((d) => stitchPath(d, 5));

  const clips = [];
  const words = lines.map((line, i) => {
    const rect = s('rect', { x: 0, y: 0, width: 0, height: 0 });
    clips.push(rect);
    return s('text', {
      x: 260, y: firstY + i * lineHeight, 'text-anchor': 'middle', 'font-size': size,
      fill: 'url(#hatch)', 'stroke-width': 1.6, 'stroke-dasharray': '5 3', 'clip-path': `url(#line${i})`, text: line,
    });
  });

  const groups = {
    border: s('g', {}, border),
    motif: s('g', {}, motif),
    words: s('g', { class: 'words' }, words),
  };
  const svg = s('svg', { viewBox: '0 0 520 520', width: 520, height: 520 },
    s('defs', {},
      s('pattern', { id: 'hatch', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' },
        hatchBg, s('line', { x1: 0, y1: 0, x2: 0, y2: 5, stroke: 'rgba(255,255,255,.4)', 'stroke-width': 2 })),
      clips.map((rect, i) => s('clipPath', { id: `line${i}` }, rect)),
    ),
    groups.border, groups.motif, groups.words,
  );

  // Reveal `shown` px of a dashed path: whole dashes up to that point, then one endless gap.
  function dashes(shown, total) {
    const parts = [];
    let x = 0;
    while (x + DASH + GAP <= shown) { parts.push(DASH, GAP); x += DASH + GAP; }
    parts.push(Math.max(0, Math.min(shown - x, DASH)), total + 20);
    return parts.join(' ');
  }

  const moveNeedle = (needle, x, y) => { needle.style.transform = `translate(${x}px, ${y}px)`; };

  async function stitchPaths(paths, needle) {
    for (const path of paths) {
      const total = path.getTotalLength();
      let lastTick = 0;
      path.removeAttribute('visibility');
      await tween(clamp(total * 2.6, 300, 2400), (p) => {
        const shown = p * total;
        path.setAttribute('stroke-dasharray', p === 1 ? `${DASH} ${GAP}` : dashes(shown, total));
        const pt = path.getPointAtLength(shown);
        moveNeedle(needle, pt.x, pt.y);
        if (shown - lastTick > 45) { lastTick = shown; sfx.stitch(); }
      });
    }
  }

  async function stitchWords(needle) {
    for (let i = 0; i < words.length; i++) {
      const box = words[i].getBBox();
      const rect = clips[i];
      rect.setAttribute('x', box.x - 6);
      rect.setAttribute('y', box.y - 6);
      rect.setAttribute('height', box.height + 12);
      let lastTick = 0;
      await tween(clamp(box.width * 6, 900, 2200), (p) => {
        const w = p * (box.width + 12);
        rect.setAttribute('width', w);
        moveNeedle(needle, box.x - 6 + w, box.y + box.height / 2 + Math.sin(p * 60) * 16);
        if (w - lastTick > 22) { lastTick = w; sfx.stitch(); }
      });
    }
  }

  return {
    svg,
    async stitch(key, color, needle) {
      groups[key].setAttribute('stroke', color);
      if (key === 'words') {
        hatchBg.setAttribute('fill', color);
        await stitchWords(needle);
      } else {
        await stitchPaths(key === 'border' ? border : motif, needle);
      }
    },
  };
}
