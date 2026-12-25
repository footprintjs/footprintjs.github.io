/* The page works without this file. It plays the pictures, switches light and dark, and copies the note for an agent. */
import { playPictures } from './assets/pictures/play.js';

playPictures();

const page = document.documentElement;
/* The story in 3D. Its file is large, so it comes after everything that can be read. If it cannot play here, the drawn picture stays. */
const story = document.getElementById('story');
if (story && page.classList.contains('flies')) {
  const bar = document.querySelector('.top');
  new ResizeObserver(() => page.style.setProperty('--bar', `${bar.offsetHeight}px`)).observe(bar);
  import('./assets/film/film.js').then(({ play }) => play(story)).catch((error) => {
    // the drawn picture is shorter. A reader who asked for a part of the page gets there, and one who is already below the story stays where they are
    const asked = document.getElementById(location.hash.slice(1));
    const below = document.getElementById('pattern');
    const before = below.getBoundingClientRect().top;
    page.style.overflowAnchor = 'none'; // some browsers would move the page too
    page.classList.remove('flies');
    const goes = asked && asked !== story ? () => asked.scrollIntoView({ behavior: 'instant' }) : before < innerHeight ? () => scrollBy({ top: below.getBoundingClientRect().top - before, behavior: 'instant' }) : () => {};
    goes();
    // and once more when the page has its new height
    requestAnimationFrame(() => requestAnimationFrame(() => { goes(); page.style.overflowAnchor = ''; }));
    console.warn('The story cannot play in 3D here.', error);
  });
}
// a reader who asked for less motion keeps all the words of the first picture
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) page.classList.add('moves');
// and so does one who stops the pictures
for (const button of document.querySelectorAll('[data-play-pictures]')) button.addEventListener('click', () => page.classList.toggle('moves', button.dataset.state === 'playing'));
// the pen draws a heading or a drawing when a reader comes to it
const drawn = document.querySelectorAll('[data-draws]');
if ('IntersectionObserver' in window) {
  const eye = new IntersectionObserver((seen) => { for (const { isIntersecting, target } of seen) if (isIntersecting) { target.classList.add('drawn'); eye.unobserve(target); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const one of drawn) eye.observe(one);
} else for (const one of drawn) one.classList.add('drawn');
document.getElementById('theme').addEventListener('click', () => {
  const dark = page.dataset.theme ? page.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  page.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', page.dataset.theme); } catch { /* the choice lasts for this visit */ }
});

/* What is copied says what the libraries are and where to read more. It gives the agent no orders. */
const NOTE = [
  'footprintjs is a family of open-source TypeScript libraries for execution provenance.',
  'They keep a record of the steps, data and decisions behind a result, so people and coding agents can walk back from it.',
  'A record is evidence to look into. By itself it does not prove that a result is correct, or what caused something outside the app.',
  '',
  'List of the libraries, written for coding agents: https://footprintjs.github.io/llms.txt',
  'Quick start: https://footprintjs.github.io/footPrint/getting-started/quick-start/',
  'Source: https://github.com/footprintjs',
].join('\n');
const share = document.getElementById('share-agent');
// the page of one library has its own note
const own = document.getElementById('note');
const text = own ? JSON.parse(own.textContent) : NOTE;
if (navigator.clipboard) share.addEventListener('click', (event) => {
  event.preventDefault();
  navigator.clipboard.writeText(text).then(() => {
    const before = share.textContent;
    share.textContent = 'Copied. Paste it to your agent';
    setTimeout(() => { share.textContent = before; }, 2600);
  }, () => { location.href = share.href; });
});
