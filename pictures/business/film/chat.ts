/** A helper chat, as many shops have one: kind words, a ticket, and no cause. */
import { Track } from '../../kit/track.ts';
import { at, box, browser, moving, type Follow } from './parts.ts';

const BLUE = '#5b6bb0';
const SAYS = [['My order is stuck. Why?', 'owner'], ['I am so sorry about that!', ''], ['I have opened a ticket for you.', ''], ['Here are some help articles.', '']] as const;

/** `says` are the moments of its lines. */
export function chat(follow: Follow, says: readonly number[]): string {
  const lines = SAYS.map(([text, who], i) => {
    const wide = text.length * 8.600 + 30;
    const right = who === 'owner';
    return at(right ? 384 - wide : 16, 96 + i * 48, moving(follow(new Track({ o: 0, y: 14 }).to(says[i]!, 0.3, { o: 1, y: 0 }, 'out')), `${box(0, 0, wide, 38, right ? '#f3b7a9' : '#e4e8f8', 15)}<text class="told big" x="${wide / 2}" y="24.500">${text}</text>`));
  }).join('');
  return browser('help.example', '#fbfbff', `${box(0, 26, 400, 52, BLUE)}<circle cx="34" cy="52" r="15" fill="#fff"/><path d="M34 42l2.800 7.200L44 52l-7.200 2.800L34 62l-2.800 -7.200L24 52l7.200 -2.800Z" fill="${BLUE}"/><text class="told light serif small" x="60" y="58" style="text-anchor:start">Helper</text>${lines}`);
}
