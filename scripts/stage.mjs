/* A story that is told in one place: the moving picture, beside it the words of this moment, and a card for each thing that
   the library really answered. Without motion all words and all cards stand there. page/library/stage.css has the looks. */
import { colours } from '../pictures/kit/frames.ts';
import { Track } from '../pictures/kit/track.ts';
import { esc } from './facts.mjs';
import { drawnAs, frames } from './figure.mjs';

const attributes = (moving) => `data-m="${moving['data-m']}" style="${moving.style}"`;

/** The parts of the story: a bar for each, and the words, which change in their place. */
function acts(sheet, turns, words) {
  const { seconds } = sheet.picture;
  if (turns.length !== words.length) throw new Error(`${turns.length} parts, and words for ${words.length}.`);
  return words.map(([title, text], i) => {
    const [from, to] = [turns[i], turns[i + 1] ?? seconds - 0.8];
    const bar = sheet.add(new Track({ sx: 0 }).to(from, to - from, { sx: 1 }, 'even').to(seconds - 0.3, 0.3, { o: 0 }));
    const say = new Track({ o: i ? 0 : 1, y: i ? 10 : 0 });
    if (i) say.to(from, 0.35, { o: 1, y: 0 }, 'out');
    if (turns[i + 1]) say.to(to - 0.15, 0.15, { o: 0 });
    return `<li><i ${attributes(bar)} aria-hidden="true"></i><div class="act" ${attributes(sheet.add(say))}><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`;
  }).join('');
}

/** A card comes when its answer comes. On a narrow page it goes again when the next one comes, so there are two things that move. */
function dealt(sheet, cards) {
  const { seconds } = sheet.picture;
  return cards.map(({ at, kind, who, what, more = '', ends, word }, i) => {
    const comes = new Track({ o: 0, x: 26 }).to(at, 0.45, { o: 1, x: 0 }, 'out').to(seconds - 0.3, 0.3, { o: 0 });
    const goes = new Track({ o: 1 });
    if (cards[i + 1]) goes.to(cards[i + 1].at, 0.15, { o: 0 });
    return `            <li class="${kind}" ${attributes(sheet.add(goes))}><div class="card" ${attributes(sheet.add(comes))}><span class="who">${esc(who)}</span><span class="what">${esc(what)}${more ? ` <i>${esc(more)}</i>` : ''}</span><span class="ends">${esc(ends)}</span><code>${esc(word)}</code></div></li>`;
  }).join('\n');
}

/** `head` are the words that stay. `cards` are what was recorded, each with the moment `at` which it is answered. */
export function stage({ sheet, picture, still, turns, words, head, seen, cards, sum, more }) {
  const list = acts(sheet, turns, words);
  const all = dealt(sheet, cards);
  const last = sheet.add(new Track({ o: 0 }).to(cards.at(-1).at + 0.8, 0.4, { o: 1 }).to(picture.seconds - 0.3, 0.3, { o: 0 }));
  return `<div class="stage" data-picture style="${colours(picture)};--acts:${words.length}">
          <div class="hero-words">
${head}
          </div>
          <div class="picture">${drawnAs(picture.at(still), picture, seen)}</div>
          <div class="tells">
            <ol class="acts">${list}</ol>
            <ol class="deal">
${all}
            </ol>
            <p class="sum" ${attributes(last)}><b>${esc(sum)}</b></p>
            <button type="button" class="play" data-play-pictures hidden><i aria-hidden="true"></i><span>Pause the pictures</span></button>
            ${more}
          </div>
          ${frames(sheet)}
        </div>`;
}
