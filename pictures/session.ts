/** The recorded session of the small screen (record/trail.mjs): nobody drew the order of its steps. A script presses the buttons, once as the person and once as the agent. One button starts a small flowchart. */
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../record/${path}`, import.meta.url), 'utf8');
export type Who = 'user' | 'agent';
export const SESSION = JSON.parse(read('trail.json')) as {
  readonly buttons: Readonly<Record<string, string>>;
  readonly early: { readonly button: string; readonly by: Who; readonly ok: boolean; readonly needs: readonly (readonly [key: string, value: string])[] };
  readonly presses: readonly { readonly button: string; readonly by: Who; readonly wrote: Readonly<Record<string, string | number>>; readonly allowedBy: readonly string[] }[];
  readonly behindTheVoucher: readonly string[];
  /** The plan inside one of the buttons, and its run that this press started. */
  readonly inside: {
    readonly button: string;
    readonly boxes: Readonly<Record<string, string>>;
    readonly ran: readonly string[];
    readonly state: { readonly points: number; readonly voucher: string };
    readonly rule: string;
    readonly behind: readonly string[];
  };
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
