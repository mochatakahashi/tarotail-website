// The form on /support/. It asks for what each topic needs, and sends it to /api/contact/, which emails the team.
// A link to /support/#bug, #feedback, #question or #launch opens the form on that topic.
import { burst } from './magic.js';

const form = document.querySelector('form.write');
const button = form.querySelector('button');
const status = form.querySelector('.status');
const sent = document.querySelector('.sent');

const REPLY = 'We use your details only to answer you.';
const THANKS = ['Your message is on its way.', 'Thank you for writing. We will reply to the email address you gave us.'];
const TOPICS = {
  launch: { button: 'Keep me updated', why: 'We will email you once, when Tarotail is released.', done: ['You’re on the list.', 'We will email you once, when Tarotail is released.'] },
  bug: { button: 'Send report', message: 'What happened?', why: REPLY, done: ['Your report is on its way.', 'Thank you for helping us fix it. We will write back if we need to know more.'] },
  feedback: { button: 'Send feedback', message: 'What do you think?', why: REPLY, done: ['Your feedback is on its way.', 'Thank you for helping us make Tarotail better.'] },
  question: { button: 'Send message', message: 'Your message', why: REPLY, done: THANKS },
};
const HINTS = {
  name: 'Please tell us your name.',
  email: 'Please check your email address, so we can reach you.',
  message: 'Please write a little more, at least 10 characters.',
};
const PROBLEMS = {
  many: 'You have sent a few messages already. Please wait 10 minutes and try again.',
  other: 'Sorry, that was not sent. Please try again, or email us at the address below.',
};
const topic = () => TOPICS[form.elements.topic.value];

function mark(field, hint = '') {
  form.elements[field].setAttribute('aria-invalid', String(Boolean(hint)));
  document.getElementById(`${field}-hint`).textContent = hint;
}

function check(field) {
  const input = form.elements[field];
  const value = input.value.trim();
  const fine = input.disabled || (field === 'message' ? value.length >= 10 : value && input.validity.valid);
  mark(field, fine ? '' : HINTS[field]);
  return fine;
}

/** Shows only the boxes this topic needs. What was typed in the others stays, in case the visitor comes back. */
function arrange() {
  for (const part of form.querySelectorAll('[data-for]')) {
    part.hidden = !part.dataset.for.split(' ').includes(form.elements.topic.value);
    for (const input of part.querySelectorAll('input,select,textarea')) input.disabled = part.hidden;
  }
  for (const field of Object.keys(HINTS)) mark(field);
  if (topic().message) form.querySelector('label[for=message]').textContent = topic().message;
  form.querySelector('.why').textContent = topic().why;
  button.textContent = topic().button;
  status.textContent = '';
}

function open() {
  const wanted = location.hash.slice(1);
  if (Object.hasOwn(TOPICS, wanted)) {
    form.elements.topic.value = wanted;
    form.scrollIntoView({ block: 'center' });
  }
  arrange();
}

for (const choice of form.elements.topic) choice.addEventListener('change', arrange);
for (const field of Object.keys(HINTS)) {
  form.elements[field].addEventListener('input', () => {
    if (form.elements[field].getAttribute('aria-invalid') === 'true') check(field);
  });
}
addEventListener('hashchange', open);
open();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (button.getAttribute('aria-disabled') === 'true') return;
  const wrong = Object.keys(HINTS).filter((field) => !check(field));
  if (wrong.length) { form.elements[wrong[0]].focus(); return; }

  const { button: label, done } = topic();
  const body = JSON.stringify(Object.fromEntries(new FormData(form)));
  button.setAttribute('aria-disabled', 'true');
  button.textContent = 'Sending…';
  status.textContent = '';
  let problem = 'other';
  try {
    const reply = await fetch('/api/contact/', { method: 'POST', headers: { 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(15000) });
    const result = await reply.json();
    if (reply.ok && result.ok) {
      [sent.querySelector('strong').textContent, sent.lastElementChild.textContent] = done;
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
      burst(sent);
      return;
    }
    problem = result.error;
  } catch {
    // No connection, or no answer in time: the message below covers both.
  } finally {
    button.removeAttribute('aria-disabled');
    button.textContent = label;
  }
  if (Object.hasOwn(HINTS, problem) && !form.elements[problem].disabled) { mark(problem, HINTS[problem]); form.elements[problem].focus(); }
  else status.textContent = PROBLEMS[problem] || PROBLEMS.other;
});
