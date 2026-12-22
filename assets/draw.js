import { burst } from './magic.js';

// The "draw a card" sampler. Card names, keywords and questions come from the app's own deck data.
// Nothing is saved or sent anywhere.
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

const line = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
};

async function pick(button) {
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

  const again = line('button', 'btn quiet', 'Draw again');
  again.type = 'button';
  again.addEventListener('click', reset);
  result.replaceChildren(line('h3', '', name), line('p', 'words', words), line('p', 'ask', question), again);
  again.focus({ preventScroll: true });
}

function reset() {
  deck.classList.remove('done');
  cards.forEach((card) => { card.classList.remove('picked'); card.disabled = false; });
  result.replaceChildren();
  cards[1].focus({ preventScroll: true });
}

cards.forEach((card) => card.addEventListener('click', () => pick(card)));
