import { burst } from './magic.js';

// The "draw a card" sampler. Card names, keywords and questions come from the app's own deck data.
// Only the number of draws today is kept, in this browser. Nothing is sent anywhere.
const DECK = [
  ['m00', 'The Fool', 'freedom, faith, innocence', 'What would I do if I felt free to take a leap?'],
  ['m01', 'The Magician', 'capability, empowerment, activity', 'How might my abilities come into play?'],
  ['m02', 'The High Priestess', 'intuition, reflection, initiation', 'What could be achieved by observing and reflecting?'],
  ['m03', 'The Empress', 'productivity, ripeness, nurturing', 'What can I do that would emphasize growth?'],
  ['m04', 'The Emperor', 'authority, direction, structure', 'What needs more control?'],
  ['m05', 'The Hierophant', 'guidance, knowledge, belief', 'How might an experienced guide impact this situation?'],
  ['m06', 'The Lovers', 'love, unity, choice', 'What guides my choices?'],
  ['m07', 'The Chariot', 'advancement, triumph, success', 'What would the criteria for real and meaningful success be?'],
  ['m08', 'Strength', 'discipline, boldness, vitality', 'How can I enhance my self-discipline?'],
  ['m09', 'The Hermit', 'solitude, experience, stillness', 'How can I get some perspective on the situation?'],
  ['m10', 'Wheel of Fortune', 'luck, cycles, fate', 'How does this challenge fit into a larger pattern?'],
  ['m11', 'Justice', 'balance, fairness, objectivity', 'What course of action would be fair to everyone concerned?'],
  ['m12', 'The Hanged Man', 'perspective, suspension, enlightenment', 'How can I help myself see the glass as half full?'],
  ['m14', 'Temperance', 'blending, combination, harmony', 'How might combining familiar things help me create something new?'],
  ['m17', 'The Star', 'hope, optimism, openness', 'How can I be less self-conscious and guarded?'],
  ['m18', 'The Moon', 'mystery, imagination, dreams', 'How can I deal with the unknown in healthy ways?'],
  ['m19', 'The Sun', 'joy, brilliance, energy', 'How can I take best advantage of the attention coming my way?'],
  ['m20', 'Judgement', 'revival, renewal, invitation', 'If I were to reinvent myself, what would I become?'],
  ['m21', 'The World', 'wholeness, integration, fullness', 'For me, what would having it all mean?'],
];

const deck = document.querySelector('.deck');
const result = document.querySelector('.result');
const cards = [...deck.querySelectorAll('.card')];
let last = null;

// Three draws a day. A new day starts at midnight on the visitor's own clock.
const LIMIT = 3;
const KEY = 'tarotail-draws';
let used = { day: '', count: 0 };

const today = () => new Date().toDateString();

/** How many draws are left today. If the browser refuses to save, the count lasts until the page closes. */
function left() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Number.isInteger(saved?.count)) used = saved;
  } catch { /* keep the count we have */ }
  if (used.day !== today()) used = { day: today(), count: 0 };
  return Math.max(0, LIMIT - used.count);
}

function spend() {
  used = { day: today(), count: used.count + 1 };
  try { localStorage.setItem(KEY, JSON.stringify(used)); } catch { /* the count stays on this page */ }
}

const line = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
};

/** What shows once the draws are used up. */
function resting() {
  const box = line('div', 'rest');
  const taro = line('span', 'nap');
  for (const [name, className] of [['face', ''], ['shut', 'lid']]) {
    const img = new Image();
    img.alt = '';
    img.className = className;
    img.src = `/assets/img/taro-${name}.webp`;
    taro.append(img);
  }
  const go = line('a', 'btn', 'Get notified');
  go.href = '/support/#launch';
  box.append(taro, line('h3', '', 'Taro is resting'), line('p', '', 'Come back tomorrow for new cards.'), line('p', 'soft', 'Or be the first to know when the app is out.'), go);
  return box;
}

function rest() {
  cards.forEach((card) => { card.disabled = true; });
  deck.classList.add('done');
  result.replaceChildren(resting());
}

// The card that was clicked is switched off, so the keyboard moves on to the button.
const focus = () => result.querySelector('.rest a').focus({ preventScroll: true });

async function pick(button) {
  if (!left()) { rest(); focus(); return; }
  spend();
  cards.forEach((card) => { card.disabled = true; });
  const choices = DECK.filter(([id]) => id !== last);
  const [id, name, words, question] = choices[Math.floor(Math.random() * choices.length)];
  last = id;

  const art = new Image();
  art.alt = '';
  art.src = `/assets/img/cards/${id}.webp`;
  await art.decode().catch(() => {});
  button.querySelector('.front').replaceChildren(art);
  button.classList.add('picked');
  deck.classList.add('done');
  setTimeout(burst, 350, button);

  const more = left();
  const reading = [line('h3', '', name), line('p', 'words', words), line('p', 'ask', question)];
  if (!more) { result.replaceChildren(...reading, resting()); focus(); return; }
  const again = line('button', 'btn quiet', 'Draw again');
  again.type = 'button';
  again.addEventListener('click', () => { reset(); cards[1].focus({ preventScroll: true }); });
  result.replaceChildren(...reading, again, line('p', 'soft', `${more} ${more === 1 ? 'draw' : 'draws'} left today`));
  again.focus({ preventScroll: true });
}

function reset() {
  deck.classList.remove('done');
  cards.forEach((card) => { card.classList.remove('picked'); card.disabled = false; });
  result.replaceChildren();
}

cards.forEach((card) => card.addEventListener('click', () => pick(card)));

if (!left()) rest();
// A page left open overnight wakes up with new cards.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && result.querySelector('.rest') && left()) reset();
});
