/* A moving picture as it stands in a page: the drawing, a bar and a few words for each part of its story, and the numbers for the player. */
import { colours } from '../pictures/kit/frames.ts';
import { Track } from '../pictures/kit/track.ts';
import { esc } from './facts.mjs';

export const drawnAs = (inner, picture, seen) => {
  const box = `0 0 ${picture.size.join(' ')}`;
  return `<div class="view"><svg class="ground" viewBox="${box}" aria-hidden="true">${picture.ground}</svg><svg viewBox="${box}" role="img" aria-label="${esc(seen)}">${inner}</svg></div>`;
};
export const frames = (sheet) => `<script type="application/json" data-frames>${sheet.data}</script>`;

/** The parts of the story: when each begins, and what it says. */
export const wordsOf = (sheet, seconds, turns, words) => words.map(([title, text], i) => {
  const from = turns[i];
  const to = turns[i + 1] ?? seconds - 0.8;
  const bar = sheet.add(new Track({ sx: 0 }).to(from, to - from, { sx: 1 }, 'even').to(seconds - 0.3, 0.3, { o: 0 }));
  // on a phone only the words of this moment stand under the picture; home.css has the rule
  const say = new Track({ o: i ? 0 : 1 });
  if (i) say.to(from, 0.3, { o: 1 });
  if (turns[i + 1]) say.to(to - 0.05, 0.25, { o: 0 });
  const said = sheet.add(say);
  return `<li><i data-m="${bar['data-m']}" style="${bar.style}" aria-hidden="true"></i><div class="say" data-m="${said['data-m']}" style="${said.style}"><b>${esc(title)}</b><span>${esc(text)}</span></div></li>`;
}).join('');

/** The large picture at the top of a page. `more` is what can be opened below it. */
export const figure = ({ sheet, picture, drawn, turns, words, seen, more }) => {
  const list = wordsOf(sheet, picture.seconds, turns, words);
  return `<figure class="run" data-picture style="${colours(picture)}">
            <div class="picture">${drawnAs(drawn, picture, seen)}</div>
            <button type="button" class="play" data-play-pictures hidden><i aria-hidden="true"></i><span>Pause the pictures</span></button>
            <ol class="turns" style="--parts:${words.length}">${list}</ol>
            ${more}
            ${frames(sheet)}
          </figure>`;
};
