// Taro blinks every three to six seconds, now and then twice, as in the app.
const taro = document.querySelector('.taro');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function blink() {
  taro.classList.add('is-half');
  await wait(40);
  taro.classList.replace('is-half', 'is-shut');
  await wait(90);
  taro.classList.replace('is-shut', 'is-half');
  await wait(50);
  taro.classList.remove('is-half');
}

for (;;) {
  await wait(3000 + Math.random() * 3000);
  if (still.matches || document.hidden) continue;
  await blink();
  if (Math.random() < 0.25) {
    await wait(110);
    await blink();
  }
}
