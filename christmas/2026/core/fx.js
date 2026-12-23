// Shared effects: sound, confetti, snow, floating text, gift boxes.
import { h, rand, pick, STAGE_W } from './dom.js';

// ── Sound (synthesised, no audio files) ──────────────────────
let ac = null;

function audio() {
  ac ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, dur = 0.15, { type = 'sine', gain = 0.14, delay = 0, slideTo = null } = {}) {
  try {
    const a = audio();
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* sound is a bonus; never break a game over it */ }
}

function noise(dur = 0.3, { gain = 0.12, delay = 0, freq = 3000 } = {}) {
  try {
    const a = audio();
    const t = a.currentTime + delay;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const filter = a.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = a.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(a.destination);
    src.start(t);
  } catch { /* ignore */ }
}

export const sfx = {
  pop: () => tone(520, 0.09, { type: 'triangle', slideTo: 880 }),
  ding: () => { tone(1047, 0.25); tone(1568, 0.35, { delay: 0.08 }); },
  good: () => { tone(660, 0.12); tone(880, 0.12, { delay: 0.1 }); tone(1320, 0.25, { delay: 0.2 }); },
  bad: () => tone(160, 0.25, { type: 'sawtooth', gain: 0.1, slideTo: 110 }),
  click: () => tone(300, 0.05, { type: 'square', gain: 0.08 }),
  beep: (freq = 660, dur = 0.25) => tone(freq, dur, { type: 'square', gain: 0.1 }),
  sizzle: () => noise(0.5, { freq: 5200, gain: 0.1 }),
  whoosh: () => noise(0.9, { freq: 900, gain: 0.25 }),
  stitch: () => noise(0.04, { freq: 2200, gain: 0.07 }),
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { type: 'triangle', delay: i * 0.13, gain: 0.16 }));
    tone(1319, 0.7, { type: 'triangle', delay: 0.55, gain: 0.16 });
    tone(1047, 0.7, { delay: 0.55, gain: 0.1 });
  },
};

// ── Visuals ──────────────────────────────────────────────────

/** Rain emoji from the top of `root`. */
export function confetti(root, emojis = ['🎉', '✨', '🎄', '⭐'], count = 50) {
  for (let i = 0; i < count; i++) {
    const el = h('span', { class: 'confetti', text: pick(emojis) });
    el.style.left = `${rand(0, STAGE_W - 40)}px`;
    el.style.fontSize = `${rand(22, 48)}px`;
    root.append(el);
    el.animate(
      [
        { transform: 'translateY(-70px) rotate(0deg)' },
        { transform: `translateY(820px) rotate(${rand(-540, 540)}deg)` },
      ],
      { duration: rand(1800, 3600), delay: rand(0, 900), easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'backwards' },
    ).onfinish = () => el.remove();
  }
}

/** Gentle looping snowfall behind everything in `root`. */
export function snow(root, count = 40) {
  const layer = h('div', { class: 'snow' });
  for (let i = 0; i < count; i++) {
    const flake = h('i');
    const size = rand(3, 9);
    Object.assign(flake.style, {
      left: `${rand(0, 100)}%`,
      width: `${size}px`,
      height: `${size}px`,
      opacity: rand(0.3, 0.95),
      animationDuration: `${rand(6, 16)}s`,
      animationDelay: `${-rand(0, 16)}s`,
    });
    layer.append(flake);
  }
  root.append(layer);
  return layer;
}

/** A little message that floats up from (x, y) and fades. */
export function floatText(root, x, y, text, color = '#fff') {
  const el = h('div', { class: 'float-text', text, style: { left: `${x}px`, top: `${y}px`, color } });
  root.append(el);
  el.animate(
    [
      { transform: 'translate(-50%, 0) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%, -30px) scale(1.1)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-50%, -90px) scale(1)', opacity: 0 },
    ],
    { duration: 1300, easing: 'ease-out' },
  ).onfinish = () => el.remove();
}

/** A CSS gift box (see .giftbox in base.css). */
export function giftbox(color, size = 150) {
  return h('div', { class: 'giftbox', style: { '--box': color, '--size': `${size}px` } },
    h('div', { class: 'body' }),
    h('div', { class: 'lid' }, h('span', { class: 'bow', text: '🎀' })),
  );
}
