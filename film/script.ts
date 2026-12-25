/**
 * The film at the top of the page. It has no clock of its own: it goes on as far as a reader scrolls, so every moment is a number.
 * 0 is the top of the page, and each whole number is one part of the story. The words of the first part are the heading of the page.
 */

/** What is said at each part, from the first one on. Its last word says where the picture comes from. */
export const WORDS = [
  { title: 'Then it is cut into code.', text: 'Controllers, models, services, views. The steps go into different files, and the arrows get lost.', from: 'drawn' },
  { title: 'Then come logs and traces.', text: 'They say what ran, and in which order. Why is only there if somebody wrote it down.', from: 'drawn' },
  { title: 'Then an AI has to work it out.', text: 'It reads all the lines and draws the board again. Where the lines say nothing, it has to guess.', from: 'drawn' },
  { title: 'You had that drawing on day one.', text: 'So keep it. Each box becomes a step in the code, with the same name. You write it, or your AI does.', from: 'code' },
  { title: 'It runs, and keeps its own record.', text: 'Each step leaves what it wrote and what it decided. For this you write no log lines.', from: 'run' },
  { title: 'Ask why, and walk back.', text: 'Only the steps behind the answer light up. The points were counted too, but they played no part.', from: 'run' },
  { title: 'Two patterns. One family.', text: 'With a plan, each step of it leaves a print. Without one, each action does. Pick a library and look inside.', from: '' },
] as const;
export const FROM = { drawn: 'A drawn example of how it often goes', code: 'The code of a real run', run: 'From a real run, and its code' } as const;

/** When things happen. */
export const T = {
  cut: 0.5, lands: 1.12,
  logs: 1.62, ties: 2.3,
  reads: 2.72, guesses: 3.06, guessed: 3.5,
  back: 3.94, lies: 4.18, down: 4.42, builds: 4.42, built: 4.8,
  runs: 4.96, answered: 5.6,
  asks: 5.78, walks: 5.98, walked: 6.5,
  away: 6.66, there: 7.12,
  end: 7.42,
} as const;
/** When the words of each part are there. The first pair is the heading. */
export const SAYS: readonly (readonly [from: number, until: number])[] = [[-1, 0.42], [0.68, 1.52], [1.66, 2.56], [2.78, 3.66], [3.94, 4.84], [4.94, 5.66], [5.76, 6.58], [6.8, 9]];
/** Where the page goes to when somebody chooses a part. */
export const STOPS = [0, 1.25, 2.45, 3.58, 4.8, 5.62, 6.54, 7.4] as const;

export type Place = readonly [x: number, z: number, turn: number];
/** Where the four files stand. */
export const FILES_AT: readonly Place[] = [[11, 0.6, 0.36], [16.25, -0.8, 0.12], [21.65, -0.8, -0.12], [26.9, 0.6, -0.36]];
export const ROBOT_AT: Place = [37.2, 1.2, 0.35];
export const EASEL_AT: Place = [42.6, -0.9, -0.24];

/** What the page tells the film. All of it comes from the drawing, the code and the recorded run of the page. */
export interface Told {
  /** Every stroke on the whiteboard, and what it belongs to: a step, the ways between them, or the note. */
  readonly marks: readonly { readonly d: string; readonly kind: string; readonly of: string }[];
  readonly boxes: Readonly<Record<string, string>>;
  readonly places: Readonly<Record<string, readonly [number, number]>>;
  readonly ran: readonly string[];
  readonly behind: readonly string[];
  readonly state: { readonly order: string; readonly daysAgo: number; readonly points: number; readonly answer: string };
  readonly files: readonly { readonly name: string; readonly kind: string; readonly steps: readonly { readonly id: string; readonly name: string }[] }[];
  /** The lines of code that make the steps. */
  readonly calls: readonly { readonly before: string; readonly name: string }[];
}
