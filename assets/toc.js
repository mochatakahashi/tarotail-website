// "On this page" menu: folded on phones, and marks the section being read.
const toc = document.querySelector('.toc');
if (matchMedia('(max-width: 820px)').matches) toc.open = false;

const links = [...toc.querySelectorAll('a')];
const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
let waiting = false;

function mark() {
  waiting = false;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  let now = atEnd ? heads.length - 1 : -1;
  if (!atEnd) heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) now = i; });
  links.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(mark); } }, { passive: true });
mark();
