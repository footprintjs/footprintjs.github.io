/** The recorded session of the small desk (record/desk/): nobody drew the order of its steps. A script presses its buttons in a browser, as a person and as an agent. One button starts a small flowchart. */
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../record/${path}`, import.meta.url), 'utf8');
export type Who = 'user' | 'agent';
export const SESSION = JSON.parse(read('trail.json')) as {
  readonly buttons: Readonly<Record<string, string>>;
  /** The agent came too early once: which buttons the screen offered it instead. */
  readonly early: { readonly button: string; readonly by: Who; readonly ok: boolean; readonly offered: readonly string[]; readonly needs: readonly (readonly [key: string, value: string])[] };
  readonly presses: readonly { readonly button: string; readonly by: Who; readonly wrote: Readonly<Record<string, string | number>>; readonly allowedBy: readonly string[] }[];
  readonly state: Readonly<Record<string, string | number>>;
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
  /** The same button, clicked by a person and asked for by an agent, and how often its function ran. */
  readonly twoWays: { readonly button: string; readonly by: readonly Who[]; readonly ran: number };
};

const [app, added] = [read('desk/app.js'), read('desk/trail.js')];
/** The line of the recorded code that names each button. `when` is what has to be true before an agent may press it. */
export const NAMED = Object.entries(SESSION.buttons).map(([id, name]) => {
  const line = added.match(new RegExp(`('${id}': \\{ does: ')${name}'(, when: \\{.*?\\} \\})?, binding: on\\('${name}'\\), writes`));
  if (!line) throw new Error(`The recorded code has no button "${name}".`);
  return { id, before: line[1]!, name, when: line[2] ?? '' };
});
/** The press of the agent that was refused, because the record had not yet what it needs. */
export const NEEDS = { button: SESSION.early.button, key: SESSION.early.needs[0]![0], value: SESSION.early.needs[0]![1] };

/** A line of code that ran. Where less of it is shown, there is a "…". */
export function ran(code: string, shown: string): string {
  const parts = shown.split('…').map((part) => part.trim());
  const has = (line: string) => { let from = 0; return parts.every((part) => { const at = line.indexOf(part, from); from = at + part.length; return at >= 0; }); };
  if (!code.split('\n').some(has)) throw new Error(`The recorded code has no line "${shown}".`);
  return shown;
}
/** One button from near: the lines of the app as it was, and the lines that come beside it. */
export const BESIDE = {
  button: 'write-note', runs: 'writeNote',
  was: [
    ['model', ran(app, "desk = { …, note: '', … }")],
    ['controller', ran(app, 'writeNote = () => change({ … })')],
    ['view', ran(app, "button('Write note', writeNote)")],
  ],
  added: [ran(added, "'write-note': { does: 'Write note', … }"), ran(added, "'write-note': writeNote"), ran(added, 'watchPage(session, …)')],
} as const;
/** The same lines for a reader of the page, and what each of them is for. The names that belong together are marked. */
export const LINES = {
  was: [
    { what: 'model: what the app knows', lines: [ran(app, "const desk = { …, note: '', … };")], mark: 'note' },
    { what: 'controller: what the button does', lines: [ran(app, "const writeNote = () => change({ note: 'Good customer' });")], mark: BESIDE.runs },
    { what: 'view: a click calls that function', lines: [ran(app, "button('Write note', writeNote);")], mark: BESIDE.runs },
  ],
  added: [
    { what: '1. a name for the button', lines: [BESIDE.added[0]], mark: BESIDE.button },
    { what: '2. your function under that name', lines: [ran(added, `session.registerActions('desk', { handlers: { …, ${BESIDE.added[1]}, … } });`)], mark: BESIDE.runs },
    { what: '3. listeners that take notes', lines: [`${BESIDE.added[2]};`, ran(added, 'onChange((what) => session.updateState(what));')], mark: '' },
  ],
} as const;
