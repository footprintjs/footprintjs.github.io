/** The recorded session of the small screen (record/trail.mjs): nobody drew its steps. A script presses the buttons, once as the person and once as the agent. */
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../record/${path}`, import.meta.url), 'utf8');
export type Who = 'user' | 'agent';
export const SESSION = JSON.parse(read('trail.json')) as {
  readonly buttons: Readonly<Record<string, string>>;
  readonly early: { readonly button: string; readonly by: Who; readonly ok: boolean; readonly needs: readonly (readonly [key: string, value: string])[] };
  readonly presses: readonly { readonly button: string; readonly by: Who; readonly wrote: Readonly<Record<string, string | number>>; readonly allowedBy: readonly string[] }[];
  readonly behindTheVoucher: readonly string[];
};

const code = read('trail.mjs');
/** The line of the recorded code that names each button. `when` is what has to be true before somebody can press it. */
export const NAMED = Object.entries(SESSION.buttons).map(([id, name]) => {
  const line = code.match(new RegExp(`('${id}': \\{ does: ')${name}'(, when: \\{.*?\\} \\})?, writes`));
  if (!line) throw new Error(`The recorded code has no button "${name}".`);
  return { id, before: line[1]!, name, when: line[2] ?? '' };
});
/** The press that the screen refused, because the record had not yet what it needs. */
export const NEEDS = { button: SESSION.early.button, key: SESSION.early.needs[0]![0], value: SESSION.early.needs[0]![1] };

/** Where both patterns meet (record/both.mjs): the agent presses a button of a screen, and the press starts a small flowchart. */
export const BOTH = JSON.parse(read('both.json')) as {
  readonly buttons: Readonly<Record<string, string>>;
  readonly boxes: Readonly<Record<string, string>>;
  readonly presses: readonly { readonly button: string; readonly by: Who }[];
  readonly state: { readonly answer: string; readonly voucher: string; readonly points: number };
  readonly rule: string;
  readonly behind: { readonly onTheScreen: readonly string[]; readonly inTheRun: readonly string[] };
};
