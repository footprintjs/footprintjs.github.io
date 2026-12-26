/* Reads the two records of the desk, that of the screen and that of the plan, and walks back from the voucher. */
import { flattenCausalDAG, formatSlice, keysReadFromExecutionTree, sliceForKey } from 'foottrace';
import { desk } from './app.js';
import { BUTTONS, session } from './trail.js';
import { plan, runs } from './voucher.js';

const nameOf = (id) => id.split('#')[0].replace('desk.', '');
export const buttons = Object.fromEntries(Object.entries(BUTTONS).map(([id, { does }]) => [id, does]));

/** Each press that worked: which button, who it was, what it wrote, and what its rule needed. The first entry of the record only says that the screen is there. */
export function presses() {
  const by = Object.fromEntries(session.transitions().map(({ id, cause }) => [id, cause.principal]));
  return session.commitLog().filter(({ trace }) => trace.length).map(({ runtimeStageId: id, overwrite, trace }) => ({ id, button: nameOf(id), by: by[id], wrote: overwrite, allowedBy: [...new Set(trace.flatMap(({ readKeys }) => readKeys))] }));
}

/** The way back from the voucher: over the screen, and on into the plan. */
export function why() {
  const all = presses();
  const screen = sliceForKey(session.commitLog(), 'voucher', (id) => all.find((press) => press.id === id)?.allowedBy ?? []);
  const back = flattenCausalDAG(screen.root).map(({ runtimeStageId }) => runtimeStageId);
  if (session.why('voucher').split('\n').slice(1).join() !== formatSlice(screen).split('\n').slice(1).join()) throw new Error('The session gives another answer than the record.');

  // the run that carries the name of this press
  const mine = runs.filter(({ snapshot }) => snapshot.correlation.operationId === back[0]);
  if (mine.length !== 1) throw new Error(`${mine.length} runs carry the name ${back[0]}.`);
  const [{ snapshot, decisions, rules }] = mine;
  const { points, voucher } = snapshot.sharedState;
  const inside = sliceForKey(snapshot.commitLog, 'voucher', keysReadFromExecutionTree(snapshot.executionTree).lookup, { controlDeps: decisions.asLookup() });
  return {
    state: { ...desk },
    says: formatSlice(screen),
    behindTheVoucher: back.map(nameOf),
    inside: {
      button: nameOf(snapshot.correlation.operationId),
      boxes: Object.fromEntries([...plan.toMermaid().matchAll(/^(\w+)\["(.+)"\]$/gm)].map(([, id, box]) => [id, box])),
      ran: snapshot.commitLog.map(({ runtimeStageId }) => nameOf(runtimeStageId)),
      state: { points, voucher },
      rule: rules.join(),
      behind: flattenCausalDAG(inside.root).map(({ runtimeStageId }) => nameOf(runtimeStageId)),
      runs: runs.map((run) => ({ startedBy: run.snapshot.correlation.operationId, voucher: run.snapshot.sharedState.voucher })),
    },
  };
}
