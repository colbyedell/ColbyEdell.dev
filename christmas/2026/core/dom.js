// Tiny DOM + utility helpers shared by every screen and game.

export const STAGE_W = 1280;
export const STAGE_H = 720;

/** Create an element: h('div', { class: 'x', text: 'hi', onclick: fn }, child, child) */
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'style' && typeof v === 'object') {
      // setProperty handles CSS custom properties ('--box'); plain assignment handles camelCase.
      for (const [prop, val] of Object.entries(v)) {
        if (prop.startsWith('--')) e.style.setProperty(prop, val);
        else e.style[prop] = val;
      }
    }
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((k) => k != null));
  return e;
}

/** Same idea for SVG elements. */
export function s(tag, attrs = {}, ...kids) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') e.textContent = v;
    else if (v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter((k) => k != null));
  return e;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Scale the fixed 1280×720 stage to fill the window (so it looks the same on any laptop/TV). */
export function fitStage(stage) {
  const fit = () => {
    const k = Math.min(innerWidth / STAGE_W, innerHeight / STAGE_H);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
  };
  addEventListener('resize', fit);
  fit();
}

/** Convert a pointer event to stage coordinates (undoes the scaling above). */
export function stagePoint(e) {
  const r = document.getElementById('stage').getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * STAGE_W,
    y: ((e.clientY - r.top) / r.height) * STAGE_H,
  };
}

/** Run fn(progress 0→1) every frame for `ms`; resolves when done. */
export function tween(ms, fn) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / ms, 0, 1);
      fn(p);
      if (p < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}
