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
  { title: 'Ask why, and walk back.', text: 'Only the steps behind the answer light up. This is the flowchart pattern: your code picks each next step.', from: 'run' },
  { title: 'But some work has no plan.', text: 'Somebody picks each next step as they go: a person, an agent, then the person again. It passes like a baton.', from: 'drawn' },
  { title: 'Your app is already there.', text: 'In MVC, React or any other pattern, a button calls your function when somebody clicks it. That stays as it is.', from: 'code' },
  { title: 'So name the buttons, not the order.', text: 'What is yellow is new: a name for the button, your function under that name, and a listener that takes notes.', from: 'code' },
  { title: 'Two ways in, one function.', text: 'A person clicks the button, an agent asks for it by name. The same function does the work, and each press leaves a print.', from: 'screen' },
  { title: 'The prints draw the way.', text: 'Each press that works leaves one: who it was, and what it changed. This is the interaction trail pattern.', from: 'screen' },
  { title: 'Ask why here too.', text: 'The agent sent the voucher. It could, because you had opened the order, and the answer was no.', from: 'screen' },
  { title: 'And both fit together.', text: 'The agent’s press starts a small flowchart, and that decides how much. The way back goes through both.', from: 'screen' },
  { title: 'Two patterns. One family.', text: 'One is how your app works, the other is how it is used. Both leave a connected record, and foottrace can take you back through it.', from: '' },
] as const;
export const FROM = { drawn: 'A drawn example of how it often goes', code: 'The code of a real run', run: 'From a real run, and its code', screen: 'From a recorded run of a small screen' } as const;

/** When things happen. */
export const T = {
  cut: 0.5, lands: 1.12,
  logs: 1.62, ties: 2.3,
  reads: 2.72, guesses: 3.06, guessed: 3.5,
  back: 3.94, lies: 4.18, down: 4.42, builds: 4.42, built: 4.8,
  runs: 4.96, answered: 5.6,
  asks: 5.78, walks: 5.98, walked: 6.5,
  goes: 6.62, shows: 6.68, shown: 6.9,
  roams: 7.02, roamed: 7.84, clears: 8.02,
  // one button from near: your app, what comes beside it, and the two ways in
  nears: 8.14, clicks: 8.6, clicked: 8.8,
  adds: 9.08, names: 9.2, binds: 9.5, hears: 9.8, added: 10.08,
  both: 10.34, taps: 10.56, tapped: 10.86, calls: 10.98, called: 11.32,
  leaves: 11.44, wanders: 11.66, wandered: 12.18,
  joins: 12.3, joined: 12.7,
  wonders: 13, follows: 13.16, followed: 13.42,
  opens: 13.72, opened: 14, starts: 14.08, worked: 14.46, backs: 14.6, backed: 14.9,
  away: 15.32, there: 15.78,
  end: 16.08,
} as const;
/** When the words of each part are there. The first pair is the heading. */
export const SAYS: readonly (readonly [from: number, until: number])[] = [[-1, 0.42], [0.68, 1.52], [1.66, 2.56], [2.78, 3.66], [3.94, 4.84], [4.94, 5.66], [5.76, 6.58], [6.74, 7.96], [8.04, 8.98], [9.06, 10.26], [10.34, 11.48], [11.56, 12.88], [12.96, 13.62], [13.7, 15.26], [15.46, 18]];
/** Which part of the story a moment belongs to, and whether its words are there. Between the words of two parts it is still the first of the two. */
export function partOf(t: number): { readonly no: number; readonly says: boolean } {
  const no = SAYS.findLastIndex(([from]) => t >= from);
  return { no, says: t < SAYS[no]![1] };
}
/** Where the page goes to when somebody chooses a part. */
export const STOPS = [0, 1.25, 2.45, 3.58, 4.8, 5.62, 6.54, 7.88, 8.9, 10.2, 11.42, 12.8, 13.56, 15.16, 16.06] as const;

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
  /** The screen that nobody drew a plan for: its buttons, who pressed them and what that changed, what is behind the voucher, and what it needed. */
  readonly trail: {
    readonly buttons: Readonly<Record<string, string>>;
    /** One button from near: the function it runs, the lines of the app as it was and what each is, and the lines that come beside it. */
    readonly beside: { readonly button: string; readonly runs: string; readonly was: readonly (readonly [what: string, line: string])[]; readonly added: readonly string[] };
    /** Who pressed it, one after the other. */
    readonly twoWays: readonly ('user' | 'agent')[];
    readonly presses: readonly { readonly button: string; readonly by: 'user' | 'agent'; readonly wrote: Readonly<Record<string, string | number>> }[];
    readonly behind: readonly string[];
    readonly needs: { readonly button: string; readonly key: string; readonly value: string };
    /** The plan inside one of the buttons: its boxes, the steps that ran when it was pressed, what is behind its answer, and the values. */
    readonly inside: {
      readonly button: string;
      readonly boxes: Readonly<Record<string, string>>;
      readonly ran: readonly string[];
      readonly behind: readonly string[];
      readonly state: { readonly points: number; readonly voucher: string };
      readonly rule: string;
    };
  };
  /** The lines of code that make the steps. */
  readonly calls: readonly { readonly before: string; readonly name: string }[];
}
