// Piece It Together — a 12-piece jigsaw. Drag pieces onto the board; they snap when close.
// The picture is either a photo (options.image) or a poster painted from the gift details.
import { h, wait, rand, shuffle, stagePoint, clamp, STAGE_W, STAGE_H } from '../core/dom.js';
import { sfx, confetti } from '../core/fx.js';

export const meta = {
  title: 'Puzzle',
  howTo: 'Drag each piece onto the board. Get it close and it snaps into place.',
};

const COLS = 4, ROWS = 3;
const PW = 160, PH = 140;            // piece size
const PAD = 44;                      // room around each piece for its tabs
const BOARD = { x: 320, y: 180, w: COLS * PW, h: ROWS * PH };
const SNAP = 48;                     // how close (px) counts as "close enough"
const HD = 2;                        // draw canvases at 2× so they stay sharp on a TV

// Where the loose pieces start: two columns on each side of the board.
const HOME_X = [14, 156, 968, 1110];
const HOME_Y = [170, 335, 500];

export async function play(root, { recipient, options }) {
  root.classList.add('puzzle');
  const hint = h('div', { class: 'hint', text: 'Drag the pieces onto the board.' });
  const picture = await makePicture(options, recipient);

  const ghost = h('canvas', { class: 'ghost', width: BOARD.w * HD, height: BOARD.h * HD,
    style: { left: `${BOARD.x}px`, top: `${BOARD.y}px`, width: `${BOARD.w}px`, height: `${BOARD.h}px` } });
  ghost.getContext('2d').drawImage(picture, 0, 0);
  root.append(hint, h('div', { class: 'board', style: { left: `${BOARD.x - 14}px`, top: `${BOARD.y - 14}px`, width: `${BOARD.w + 28}px`, height: `${BOARD.h + 28}px` } }), ghost);

  // Random tab directions for every interior edge (+1 / -1).
  const sign = () => (Math.random() < 0.5 ? 1 : -1);
  const hEdge = Array.from({ length: ROWS + 1 }, (_, r) => Array.from({ length: COLS }, () => (r === 0 || r === ROWS ? 0 : sign())));
  const vEdge = Array.from({ length: ROWS }, () => Array.from({ length: COLS + 1 }, (_, c) => (c === 0 || c === COLS ? 0 : sign())));

  const homes = shuffle(HOME_X.flatMap((x) => HOME_Y.map((y) => ({ x, y }))));
  const pieces = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const edges = { top: -hEdge[r][c], right: vEdge[r][c + 1], bottom: hEdge[r + 1][c], left: -vEdge[r][c] };
      const path = piecePath(edges);
      const canvas = h('canvas', { class: 'piece', width: (PW + PAD * 2) * HD, height: (PH + PAD * 2) * HD });
      const ctx = canvas.getContext('2d');
      ctx.scale(HD, HD);
      ctx.save();
      ctx.clip(path);
      ctx.drawImage(picture, PAD - c * PW, PAD - r * PH, BOARD.w, BOARD.h);
      ctx.restore();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.stroke(path);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(0,0,0,.45)';
      ctx.stroke(path);

      const home = homes.pop();
      const piece = {
        canvas, path, placed: false,
        x: home.x + rand(-8, 8), y: home.y + rand(-10, 10),
        tx: BOARD.x + c * PW, ty: BOARD.y + r * PH,
      };
      place(piece);
      canvas.style.rotate = `${rand(-5, 5)}deg`;
      pieces.push(piece);
      root.append(canvas);
    }
  }

  function place(piece) {
    piece.canvas.style.left = `${piece.x - PAD}px`;
    piece.canvas.style.top = `${piece.y - PAD}px`;
  }

  // ── Dragging ──
  const probe = document.createElement('canvas').getContext('2d');
  let z = 10;
  let drag = null;

  await new Promise((finished) => {
    const onDown = (e) => {
      const p = stagePoint(e);
      // Topmost loose piece whose actual shape (not its transparent padding) is under the pointer.
      const hit = pieces
        .filter((pc) => !pc.placed && probe.isPointInPath(pc.path, p.x - pc.x + PAD, p.y - pc.y + PAD))
        .sort((a, b) => b.canvas.style.zIndex - a.canvas.style.zIndex)[0];
      if (!hit) return;
      e.preventDefault();
      drag = { piece: hit, dx: p.x - hit.x, dy: p.y - hit.y };
      hit.canvas.style.zIndex = ++z;
      hit.canvas.style.rotate = '0deg';
      hit.canvas.classList.add('held');
      sfx.pop();
    };
    const onMove = (e) => {
      if (!drag) return;
      const p = stagePoint(e);
      drag.piece.x = clamp(p.x - drag.dx, -40, STAGE_W - PW + 40);
      drag.piece.y = clamp(p.y - drag.dy, 40, STAGE_H - PH + 40);
      place(drag.piece);
    };
    const onUp = () => {
      if (!drag) return;
      const { piece } = drag;
      drag = null;
      piece.canvas.classList.remove('held');
      if (Math.hypot(piece.x - piece.tx, piece.y - piece.ty) > SNAP) return;

      piece.x = piece.tx;
      piece.y = piece.ty;
      piece.placed = true;
      piece.canvas.classList.add('placed');
      piece.canvas.style.zIndex = 1;
      place(piece);
      sfx.ding();
      const left = pieces.filter((pc) => !pc.placed).length;
      hint.textContent = left > 1 ? `${left} pieces to go!` : left === 1 ? 'One more!' : 'Done!';
      if (left === 0) {
        root.removeEventListener('pointerdown', onDown);
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerup', onUp);
        finished();
      }
    };
    root.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
  });

  // ── Outro: the seams melt away and the finished picture shines ──
  ghost.classList.add('complete');
  root.append(h('div', { class: 'shine', style: { left: `${BOARD.x}px`, top: `${BOARD.y}px`, width: `${BOARD.w}px`, height: `${BOARD.h}px` } }));
  sfx.fanfare();
  confetti(root, ['🧩', '✨', '💜', '⭐'], 50);
  await wait(3200);
}

/** One jigsaw piece outline, in canvas coordinates (offset by PAD). edges: +1 tab, -1 socket, 0 flat. */
function piecePath({ top, right, bottom, left }) {
  const path = new Path2D();
  const corners = [[PAD, PAD], [PAD + PW, PAD], [PAD + PW, PAD + PH], [PAD, PAD + PH]];
  path.moveTo(...corners[0]);
  [top, right, bottom, left].forEach((dir, i) => edge(path, corners[i], corners[(i + 1) % 4], dir));
  path.closePath();
  return path;
}

/** Draw one side from a→b (clockwise), bulging outward if dir=+1, inward if -1. */
function edge(path, [ax, ay], [bx, by], dir) {
  const len = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / len, uy = (by - ay) / len;   // along the edge
  const nx = uy, ny = -ux;                             // outward normal
  const tab = Math.min(PW, PH);                        // keep tab size the same on long and short sides
  const mid = len / 2;
  // (distance along edge from the middle, distance outward) — both in units of `tab`
  const pt = (t, n) => [ax + ux * (mid + t * tab) + nx * n * tab * dir, ay + uy * (mid + t * tab) + ny * n * tab * dir];
  if (dir === 0) return path.lineTo(bx, by);
  path.lineTo(...pt(-0.10, 0));
  path.bezierCurveTo(...pt(-0.06, 0.06), ...pt(-0.16, 0.08), ...pt(-0.16, 0.15));
  path.bezierCurveTo(...pt(-0.16, 0.27), ...pt(0.16, 0.27), ...pt(0.16, 0.15));
  path.bezierCurveTo(...pt(0.16, 0.08), ...pt(0.06, 0.06), ...pt(0.10, 0));
  path.lineTo(bx, by);
}

/** The picture the puzzle is cut from, as a canvas at HD resolution. */
async function makePicture(options, recipient) {
  const cv = document.createElement('canvas');
  cv.width = BOARD.w * HD;
  cv.height = BOARD.h * HD;
  const ctx = cv.getContext('2d');
  ctx.scale(HD, HD);
  const { w, h: ht } = BOARD;

  if (options.image) {
    try {
      const img = new Image();
      img.src = options.image;
      await img.decode();
      const k = Math.max(w / img.width, ht / img.height); // cover-fit
      ctx.drawImage(img, (w - img.width * k) / 2, (ht - img.height * k) / 2, img.width * k, img.height * k);
      return cv;
    } catch { /* fall through to the painted poster */ }
  }

  const { gift } = recipient;
  const colors = options.colors ?? ['#3b1d6e', '#b0408f', '#f29e4c'];
  const bg = ctx.createLinearGradient(0, 0, w, ht);
  colors.forEach((c, i) => bg.addColorStop(i / (colors.length - 1), c));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, ht);

  // Scattered decorations make every piece look different (which makes the puzzle easier).
  const decor = options.decor ?? ['✨', '⭐', '🎄', '❄️'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let n = 0;
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 6; gx++) {
      ctx.font = `${rand(26, 46)}px "Segoe UI Emoji", sans-serif`;
      ctx.globalAlpha = 0.85;
      ctx.fillText(decor[n++ % decor.length], (gx + 0.5) * (w / 6) + rand(-22, 22), (gy + 0.5) * (ht / 4) + rand(-18, 18));
    }
  }
  ctx.globalAlpha = 1;

  // Centre medallion with the gift.
  ctx.fillStyle = 'rgba(255,247,230,.94)';
  ctx.beginPath();
  ctx.roundRect(70, 60, w - 140, ht - 120, 28);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#f4c14f';
  ctx.stroke();
  ctx.font = '104px "Segoe UI Emoji", sans-serif';
  ctx.fillText(gift.emoji, w / 2, 138);
  ctx.fillStyle = '#1b2440';
  // Shrink the title until it fits on two lines.
  for (const size of [46, 40, 35, 30]) {
    ctx.font = `900 ${size}px "Segoe UI", sans-serif`;
    if (wrapLines(ctx, gift.title, w - 200).length <= 2 || size === 30) {
      wrapText(ctx, gift.title, w / 2, 236, w - 200, size * 1.13);
      break;
    }
  }
  ctx.font = 'italic 24px "Segoe UI", sans-serif';
  ctx.fillStyle = colors[1] ?? '#b0408f';
  ctx.fillText(`For ${recipient.name}`, w / 2, ht - 92);
  return cv;
}

function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  lines.push(line);
  return lines;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapLines(ctx, text, maxWidth);
  const top = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((l, i) => ctx.fillText(l, x, top + i * lineHeight));
}
