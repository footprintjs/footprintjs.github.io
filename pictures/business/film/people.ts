/** The people of the film "Your app explains itself". cast/from-film.mjs has made the drawings. */
import { readFileSync } from 'node:fs';
import { Track } from '../../kit/track.ts';
import { box, words, type Follow } from './parts.ts';

const { people } = JSON.parse(readFileSync(new URL('../cast/cast.json', import.meta.url), 'utf8')) as { readonly people: Readonly<Record<string, string>> };

export type Poses = readonly (readonly [at: number, pose: string])[];

/** Somebody of the film, who changes from one pose to the next. */
export function actor(follow: Follow, poses: Poses): string {
  // each pose is in the page once, however often somebody takes it
  return [...new Set(poses.map(([, pose]) => pose))].map((pose) => {
    if (!people[pose]) throw new Error(`Nobody in cast.json ${pose}.`);
    const seen = new Track({ o: poses[0]![1] === pose ? 1 : 0 });
    poses.forEach(([at, taken], i) => {
      if (taken !== pose) return;
      const next = poses[i + 1]?.[0];
      if (i) seen.to(at, 0.08, { o: 1 });
      if (next !== undefined) seen.to(next + 0.06, 0.08, { o: 0 });
    });
    return `<g ${follow(seen)}>${people[pose]}</g>`;
  }).join('');
}

/** A name on a small white plate. */
export const plate = (y: number, text: string) => { const wide = text.length * 7 + 18; return `${box(-wide / 2, y - 11, wide, 21, '#fff', 10.5)}${words(0, y + 4, text)}`; };
export const bubble = (text: string) => { const wide = text.length * 7.300 + 18; return `<g class="sign why"><path d="M0 0V-20"/><rect x="${-wide / 2}" y="-42" width="${wide}" height="23" rx="6"/><text y="-26.300">${text}</text></g>`; };
