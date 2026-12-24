// Sends a message from the contact form on /support/ to the team's inbox, through Resend. Nothing is saved here.
// Settings, in Vercel under Environment Variables:
//   RESEND_API_KEY  required, a secret: never put it in this repository
//   CONTACT_TO      optional, who receives the messages
//   CONTACT_FROM    optional, the sender. The default only reaches the address the Resend account was made with.
//                   To send to anyone else, verify tarotail.app in Resend and use an address on it.
import { createHash } from 'node:crypto';

const TO = 'tarotail.td@gmail.com';
const FROM = 'Tarotail website <onboarding@resend.dev>';
const MOST = 5; // messages one visitor can send in WINDOW
const WINDOW = 10 * 60 * 1000;
const MOST_PICTURE = 3e6; // characters of base64, about 2 MB. Vercel takes requests up to 4.5 MB.
const seen = new Map();
// The words in front of each subject, so the team can sort its inbox by them.
const TOPICS = { launch: 'Release news', bug: 'Bug report', feedback: 'Feedback', question: 'Question' };
const STORES = ['Android', 'iPhone', 'Both'];

const answer = (status, error) => Response.json(error ? { error } : { ok: true }, { status, headers: { 'cache-control': 'no-store' } });
const oneLine = (value) => String(value ?? '').replace(/[\s\p{Cc}]+/gu, ' ').trim();

/** A light brake on repeated sending. Each running copy of this function counts for itself. */
function tooMany(visitor, now) {
  for (const [key, times] of seen) if (now - times[times.length - 1] > WINDOW) seen.delete(key);
  const times = (seen.get(visitor) || []).filter((time) => now - time < WINDOW);
  if (times.length >= MOST) return true;
  seen.set(visitor, [...times, now]);
  return false;
}

/** The form sends pictures as JPEG in base64, and nothing else is passed on. */
function isJpeg(picture) {
  return typeof picture === 'string' && picture.length <= MOST_PICTURE && /^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(picture);
}

function fromThisSite(request) {
  try {
    return new URL(request.headers.get('origin')).host === (request.headers.get('x-forwarded-host') || request.headers.get('host'));
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!fromThisSite(request)) return answer(403, 'forbidden');
  if (!request.headers.get('content-type')?.startsWith('application/json')) return answer(415, 'type');

  let body;
  try {
    const text = await request.text();
    if (text.length > MOST_PICTURE + 20000) return answer(413, 'long');
    body = JSON.parse(text);
  } catch {
    return answer(400, 'format');
  }
  if (!body || typeof body !== 'object') return answer(400, 'format');

  // People never see this field, so only a bot fills it in. It is told that all went well.
  if (body.nickname) return answer(200);

  const topic = Object.hasOwn(TOPICS, body.topic) ? body.topic : '';
  if (!topic) return answer(400, 'topic');
  const launch = topic === 'launch';
  const name = oneLine(body.name);
  const email = oneLine(body.email);
  const message = String(body.message ?? '').replace(/\r\n?/g, '\n').trim();
  const device = topic === 'bug' ? oneLine(body.device).slice(0, 120) : '';
  if (!launch && (!name || name.length > 80)) return answer(400, 'name');
  if (email.length > 254 || !/^[^\s@<>(),;:"[\]\\]+@[^\s@<>(),;:"[\]\\]+\.[^\s@<>(),;:"[\]\\]{2,}$/.test(email)) return answer(400, 'email');
  if (!launch && (message.length < 10 || message.length > 3000)) return answer(400, 'message');
  if (launch && !STORES.includes(body.store)) return answer(400, 'store');

  const picture = topic === 'bug' && body.picture ? body.picture : '';
  if (picture && !isJpeg(picture)) return answer(400, 'picture');

  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (tooMany(visitor, Date.now())) return answer(429, 'many');

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('Contact form: RESEND_API_KEY is not set');
    return answer(503, 'setup');
  }

  const mail = JSON.stringify({
    from: process.env.CONTACT_FROM || FROM,
    to: [process.env.CONTACT_TO || TO],
    reply_to: email,
    subject: `[${TOPICS[topic]}] ${launch ? email : name}`,
    text: launch
      ? `${email} would like one email when Tarotail is released.\nPhone: ${body.store}\n\n--\nSent with the form on the Tarotail website.`
      : `${message}\n\n--\n${device ? `Phone: ${device}\n` : ''}From: ${name} <${email}>\nSent with the form on the Tarotail website. Reply to this email to answer them.`,
    ...(picture && { attachments: [{ filename: 'screenshot.jpg', content: picture }] }),
  });
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      // The same message sent twice, by a double click for example, arrives once.
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', 'idempotency-key': createHash('sha256').update(mail).digest('hex') },
      body: mail,
      signal: AbortSignal.timeout(8000),
    });
    if (sent.ok) return answer(200);
    // Resend's own reason, without the visitor's details.
    const reason = await sent.json().catch(() => ({}));
    console.error('Contact form: Resend answered', sent.status, reason.name || '');
  } catch (error) {
    console.error('Contact form: could not reach Resend', error.name);
  }
  return answer(502, 'send');
}
