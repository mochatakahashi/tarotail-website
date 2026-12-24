// Shooting stars, sparkles, cursor and click effects, and Taro, who blinks and meows as in the app.

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const between = (low, high) => low + Math.random() * (high - low);
const COLOURS = ['#f5dca8', '#ffffff', '#e3b5f0'];

function sparkle(parent, x, y, dx, dy, { delay = 0, size = between(7, 15), life = 900 } = {}) {
  const el = document.createElement('span');
  el.className = 'spark';
  el.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;background:${COLOURS[Math.floor(Math.random() * 3)]}`;
  parent.append(el);
  el.animate([
    { opacity: 0, transform: 'scale(.2)' },
    { opacity: 1, transform: `translate(${dx * 0.5}px,${dy * 0.5}px) scale(1) rotate(45deg)`, offset: 0.25 },
    { opacity: 0, transform: `translate(${dx}px,${dy}px) scale(.2) rotate(120deg)` },
  ], { duration: life, delay, easing: 'ease-out', fill: 'both' }).finished.then(() => el.remove());
}

/** A ring of sparkles from the middle of an element. */
export function burst(el, count = 14) {
  if (calm.matches) return;
  const box = el.getBoundingClientRect();
  const x = box.left + scrollX + box.width / 2;
  const y = box.top + scrollY + box.height / 2;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + between(-0.2, 0.2);
    const reach = Math.max(box.width, box.height) * between(0.5, 0.75);
    sparkle(layer, x + Math.cos(angle) * box.width * 0.35, y + Math.sin(angle) * box.height * 0.35,
      Math.cos(angle) * reach * 0.5, Math.sin(angle) * reach * 0.5, { size: between(10, 22), life: between(800, 1300), delay: between(0, 150) });
  }
}
const layer = document.createElement('div');
layer.className = 'sparks';
layer.setAttribute('aria-hidden', 'true');
document.body.append(layer);

function shoot(sky) {
  const { width, height } = sky.getBoundingClientRect();
  const angle = between(147, 159);
  const turn = (angle * Math.PI) / 180;
  const length = Math.min(between(130, 240), width * 0.4);
  const travel = Math.min(between(420, 760), width * 1.1);
  const x = width * between(0.35, 0.8);
  const y = height * between(0, 0.28);
  const duration = between(1100, 1700);
  const el = document.createElement('span');
  el.className = Math.random() < 0.5 ? 'shoot gold' : 'shoot';
  el.style.width = `${length}px`;
  sky.append(el);
  const at = (d) => `translate(${x - length}px,${y}px) rotate(${angle}deg) translateX(${d}px)`;
  el.animate([
    { opacity: 0, transform: at(0) },
    { opacity: 1, offset: 0.12 },
    { opacity: 1, offset: 0.7 },
    { opacity: 0, transform: at(travel) },
  ], { duration, fill: 'both' }).finished.then(() => el.remove());
  for (let k = 0.15; k < 0.9; k += 0.11) {
    sparkle(sky, x + Math.cos(turn) * travel * k, y + Math.sin(turn) * travel * k, between(-8, 8), between(10, 26), { delay: duration * k, life: between(700, 1200) });
  }
}

for (const sky of document.querySelectorAll('.sky')) {
  let seen = false;
  let greeted = false;
  new IntersectionObserver(async ([entry]) => {
    seen = entry.isIntersecting;
    if (!seen || greeted || calm.matches) return;
    greeted = true;
    for (let i = 0; i < 3; i++) { await wait(380); shoot(sky); }
  }).observe(sky);
  (async () => {
    for (;;) {
      await wait(between(1800, 4200));
      if (seen && !document.hidden && !calm.matches) shoot(sky);
    }
  })();
}

// Stardust follows the mouse, except on the long pages people come to read.
let lastX = 0;
let lastY = 0;
if (!document.querySelector('.toc')) {
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || calm.matches) return;
    if (Math.hypot(event.pageX - lastX, event.pageY - lastY) < 24 || layer.childElementCount > 60) return;
    lastX = event.pageX;
    lastY = event.pageY;
    sparkle(layer, lastX + between(-5, 5), lastY + between(4, 14), between(-12, 12), between(14, 34), { size: between(6, 13), life: between(600, 1000) });
  }, { passive: true });
}

// A click or tap leaves Taro's paw print. Taro has a reaction of his own.
addEventListener('click', (event) => {
  if (calm.matches || !event.detail || event.target.closest('.taro') || !getSelection().isCollapsed) return;
  // Up and left of a mouse click, so the wand doesn't cover it.
  const shift = event.pointerType === 'mouse' ? 12 : 0;
  const x = event.pageX - shift;
  const y = event.pageY - shift;
  const turn = between(-24, 24);
  const paw = document.createElement('span');
  paw.className = 'paw';
  paw.style.left = `${x}px`;
  paw.style.top = `${y}px`;
  layer.append(paw);
  paw.animate([
    { opacity: 0, transform: `translate(-50%,-50%) rotate(${turn}deg) scale(1.5)` },
    { opacity: 1, transform: `translate(-50%,-50%) rotate(${turn}deg) scale(1)`, offset: 0.18 },
    { opacity: 1, transform: `translate(-50%,-50%) rotate(${turn}deg) scale(1)`, offset: 0.5 },
    { opacity: 0, transform: `translate(-50%,-80%) rotate(${turn}deg) scale(.9)` },
  ], { duration: 900, easing: 'ease-out', fill: 'both' }).finished.then(() => paw.remove());
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + between(-0.25, 0.25);
    const reach = between(26, 46);
    sparkle(layer, x + Math.cos(angle) * 16, y + Math.sin(angle) * 16, Math.cos(angle) * reach, Math.sin(angle) * reach, { size: between(7, 14), life: between(550, 850) });
  }
});

const taro = document.querySelector('.taro');

async function blink() {
  taro.classList.add('is-half');
  await wait(40);
  taro.classList.replace('is-half', 'is-shut');
  await wait(90);
  taro.classList.replace('is-shut', 'is-half');
  await wait(50);
  taro.classList.remove('is-half');
}

async function blinking() {
  for (;;) {
    await wait(between(3000, 6000));
    if (calm.matches || document.hidden) continue;
    await blink();
    if (Math.random() < 0.25) { await wait(110); await blink(); }
  }
}

let happy;
function meow() {
  clearTimeout(happy);
  taro.classList.add('is-happy');
  happy = setTimeout(() => taro.classList.remove('is-happy'), 1100);
  taro.querySelector('.meow').animate(calm.matches ? [{ opacity: 1 }, { opacity: 1 }] : [
    { opacity: 0, transform: 'translateY(8px) scale(.6)' },
    { opacity: 1, transform: 'translateY(4px) scale(1.08)', offset: 0.08 },
    { opacity: 1, transform: 'scale(1)', offset: 0.16 },
    { opacity: 1, offset: 0.72 },
    { opacity: 0, transform: 'translateY(-20px)' },
  ], { duration: 1400 });
  if (calm.matches) return;
  taro.querySelector('.cat').animate([
    { transform: 'none' },
    { transform: 'translateY(-11%) scale(.96,1.06)', offset: 0.25, easing: 'ease-in' },
    { transform: 'scale(1.05,.94)', offset: 0.55 },
    { transform: 'translateY(-2.5%) scale(.99,1.02)', offset: 0.75 },
    { transform: 'none' },
  ], { duration: 650, easing: 'ease-out' });
  burst(taro, 18);
}

if (taro) {
  taro.addEventListener('click', meow);
  blinking();
}
