// A constellation that joins up as the page scrolls: from phone to phone on the home page, where it ends as a cat,
// and from card to card on the team page. With reduced motion it is simply there.
import { burst } from './magic.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.querySelector('main');
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** Where an element sits inside <main>, ignoring anything that is mid-animation. */
function box(el) {
  let top = 0;
  let left = 0;
  for (let at = el; at && at !== main; at = at.offsetParent) { top += at.offsetTop; left += at.offsetLeft; }
  const right = left + el.offsetWidth;
  const bottom = top + el.offsetHeight;
  return { top, left, right, bottom, x: (left + right) / 2, y: (top + bottom) / 2, high: bottom - top };
}
const all = (query) => [...main.querySelectorAll(query)].map(box);
const one = (query) => all(query)[0];

// The cat, from ear to ear and back, on a square that runs from -1 to 1. She has four eyes, like Taro.
const FACE = [[0.82, -0.98], [0.36, -0.48], [-0.36, -0.48], [-0.82, -0.98], [-0.95, 0.12], [-0.5, 0.72], [0, 0.9], [0.5, 0.72], [0.95, 0.12], [0.82, -0.98]];
const EYES = [[-0.42, 0.22, 1.25], [0.42, 0.22, 1.25], [-0.2, -0.12, 0.75], [0.2, -0.12, 0.75]];

/** The stars, in the order they are joined: [x, y, size]. */
function home(w) {
  const narrow = w <= 820;
  const edge = narrow ? 10 : Math.max(48, (w - 1160) / 2 - 30);
  const [L, R] = [edge, w - edge];
  const deck = one('.deck');
  const phones = all('.phone');
  const words = all('.row > div:not(.phone)');
  const art = one('.meet img');
  const say = one('.meet .wrap > div');
  const face = one('.shape');
  const start = one('.hero').bottom;
  const points = [];

  if (narrow) {
    points.push([w * 0.78, start + 14, 1], [R, one('.draw h2').top - 6, 0.8], [R, deck.top + 10, 1.1], [L, deck.bottom - 10, 1]);
    phones.forEach((phone, i) => {
      const [from, to] = i % 2 ? [R, L] : [L, R];
      points.push([from, words[i].top - 14, 0.9], [from, words[i].bottom + 14, 0.8], [from, phone.top + phone.high * 0.24, 1.1], [to, phone.top + phone.high * 0.58, 1.2], [to, phone.bottom + 12, 0.8]);
    });
    points.push([R, art.top + art.high * 0.3, 1], [L, art.bottom - 20, 1.1], [L, say.bottom + 16, 0.9]);
  } else {
    points.push([w * 0.8, start + 34, 1], [Math.min(R, deck.right + w * 0.16), deck.top - 40, 1.2], [deck.right + w * 0.05, deck.y - deck.high * 0.2, 0.8], [deck.left - w * 0.05, deck.y + deck.high * 0.14, 1], [deck.left - w * 0.13, deck.bottom + 20, 1.2], [w * 0.42, phones[0].top - 70, 0.8]);
    phones.forEach((phone, i) => {
      // Over the top, round the far side, behind the phone, and out through the space beside the words.
      const out = i % 2 ? -1 : 1;
      const far = out > 0 ? phone.right : phone.left;
      const gap = out > 0 ? (words[i].right + phone.left) / 2 : (phone.right + words[i].left) / 2;
      points.push([phone.x - out * 40, phone.top - 34, 0.9], [far + out * 52, phone.top + phone.high * 0.26, 1.2], [gap, phone.top + phone.high * 0.62, 1.3], [gap - out * 26, phone.bottom - phone.high * 0.06, 0.8]);
    });
    points.push([w * 0.6, art.top - 24, 0.9], [R, say.top - 30, 1.2], [R + 12, say.bottom - 30, 0.9], [w * 0.74, Math.max(art.bottom, say.bottom) + 60, 1.1]);
  }
  const half = (face.right - face.left) / 2;
  const place = ([x, y]) => [face.x + x * half, face.y + y * half];
  FACE.forEach((point, i) => points.push([...place(point), i % 3 ? 0.8 : 1.1]));
  return { points, eyes: EYES.map((eye) => [...place(eye), eye[2]]) };
}

function team(w) {
  const narrow = w <= 820;
  const points = [];
  const rows = [];
  for (const card of all('.portrait')) {
    const row = rows.find((other) => Math.abs(other[0].y - card.y) < 40);
    if (row) row.push(card); else rows.push([card]);
  }
  rows.forEach((row, i) => {
    const far = narrow ? 11 : 58;
    const first = [narrow ? far : row[0].left - far, row[0].top + row[0].high * 0.1, 1.2];
    const end = [narrow ? w - far : row[row.length - 1].right + far, row[0].bottom - row[0].high * 0.12, 1.2];
    const between = row.slice(1).map((card, n) => [(row[n].right + card.left) / 2, card.top + card.high * (n % 2 ? 0.7 : 0.34), 0.8]);
    if (i % 2) points.push([end[0], first[1], 1.2], ...between.reverse(), [first[0], end[1], 1.2]);
    else points.push(first, ...between, end);
  });
  return { points, eyes: [] };
}

const draw = (tag, parent, set = {}) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(set)) el.setAttribute(name, value);
  parent.append(el);
  return el;
};

const svg = draw('svg', main, { class: 'trail', 'aria-hidden': 'true' });
let lines = [];
let stars = [];
let eyes = [];
let head = null;
let when = [];
let points = [];
let now = 0;
let last = 0;
let running = false;
let whole = true;

function star(parent, [x, y, size]) {
  const at = draw('g', parent, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size})` });
  draw('circle', at, { r: 1.6 });
  draw('path', at, { d: 'M0-14Q0 0 14 0Q0 0 0 14Q0 0-14 0Q0 0 0-14Z' });
  return at;
}

function build() {
  const w = main.clientWidth;
  const plan = main.querySelector('.deck') ? home(w) : team(w);
  // Never closer to the side of the page than a star's width.
  points = plan.points.map(([x, y, size]) => [clamp(x, 10, w - 10), y, size]);
  pace();
  svg.replaceChildren();
  svg.setAttribute('width', w);
  svg.setAttribute('height', main.offsetHeight);
  lines = points.slice(1).map((_, i) => draw('line', svg, { x1: points[i][0], y1: points[i][1], x2: points[i][0], y2: points[i][1] }));
  stars = points.map((point) => star(svg, point));
  eyes = plan.eyes.map((point) => star(svg, point));
  eyes.forEach((eye) => eye.classList.add('eye'));
  head = main.querySelector('.shape');
  paint();
}

/** Works out how far down the page each star is reached. */
function pace() {
  // Each star waits for its own place on the page, and sideways lines still take a little scrolling.
  when = [];
  points.forEach(([x, y], i) => {
    const long = i ? Math.hypot(x - points[i - 1][0], y - points[i - 1][1]) : 0;
    when.push(i ? Math.max(when[i - 1] + Math.min(long * 0.3, 90), y) : y);
  });
  // Everything is joined by the time the page ends.
  const most = main.offsetHeight + main.offsetTop + (document.querySelector('footer')?.offsetHeight || 0) - innerHeight + ahead() - 30;
  const over = when[when.length - 1] - most;
  if (over > 0) {
    const from = when.findIndex((at) => at > most - over * 2 - 300);
    const base = when[Math.max(0, from - 1)];
    const fit = (most - base) / (when[when.length - 1] - base);
    when = when.map((at, i) => (i < from ? at : base + (at - base) * fit));
  }
}

// The line leads the way, a little below the middle of the screen.
const ahead = () => innerHeight * 0.74 - main.offsetTop;
const goal = () => (calm.matches ? 1e9 : scrollY + ahead());

function paint() {
  points.forEach((point, i) => {
    stars[i].classList.toggle('lit', now >= when[i]);
    if (!i) return;
    const [x0, y0] = points[i - 1];
    const part = clamp((now - when[i - 1]) / (when[i] - when[i - 1]), 0, 1);
    lines[i - 1].setAttribute('x2', x0 + (point[0] - x0) * part);
    lines[i - 1].setAttribute('y2', y0 + (point[1] - y0) * part);
    lines[i - 1].style.opacity = part ? '' : 0;
  });
  const done = now >= when[when.length - 1];
  eyes.forEach((eye) => eye.classList.toggle('lit', done));
  if (done && !whole && head) burst(head, 18);
  whole = done;
}

function step(time) {
  const gap = clamp((time - last) / 1000, 0.001, 0.05);
  last = time;
  const want = goal();
  now += (want - now) * (1 - Math.exp(-gap * 6));
  if (Math.abs(want - now) < 0.5) now = want;
  paint();
  running = now !== want;
  if (running) requestAnimationFrame(step);
}
function follow() {
  if (running) return;
  if (calm.matches) { now = goal(); paint(); return; }
  running = true;
  last = performance.now();
  requestAnimationFrame(step);
}

now = goal();
new ResizeObserver(build).observe(main);
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', () => { pace(); follow(); });
calm.addEventListener('change', follow);
