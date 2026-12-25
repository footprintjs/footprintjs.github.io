/* Where the two patterns meet: a press on a screen, that nobody planned, starts a run that has a plan. It runs for real, and the page shows only what the records hold.
   Run it with `npm install && npm run record` in this folder. It writes both.json. */
import { writeFileSync } from 'node:fs';
import { decide, flowChart, FlowChartExecutor } from 'footprintjs';
import { controlDepRecorder } from 'footprintjs/trace';
import { defineJourneyMap } from 'hcifootprint';
import { flattenCausalDAG, keysReadFromExecutionTree, sliceForKey } from 'foottrace';

// the plan: how much a voucher is worth. The code picks each next step
const POINTS = { 'A-17': 120, 'B-20': 40 };
const plan = flowChart('Count points', (scope) => { scope.points = POINTS[scope.$getArgs().order]; }, 'points')
  .addDeciderFunction('Enough?', (scope) => decide(scope, [{ when: { points: { gte: 100 } }, then: 'ten', label: '100 points or more' }], 'five'), 'rule')
  .addFunctionBranch('ten', '10 euros', (scope) => { scope.voucher = '10 euros'; })
  .addFunctionBranch('five', '5 euros', (scope) => { scope.voucher = '5 euros'; })
  .end()
  .build();
const runs = new Map(); // the name of each run → its record
async function worth(order) {
  const executor = new FlowChartExecutor(plan);
  const decisions = controlDepRecorder();
  let name, rule;
  executor.attachCombinedRecorder(decisions);
  executor.attachFlowRecorder({
    id: 'name',
    onRunStart: ({ traversalContext }) => { name = traversalContext.runId; },
    onDecision: ({ evidence }) => { rule = evidence.rules.find(({ matched }) => matched)?.label; },
  });
  await executor.run({ input: { order } });
  const snapshot = executor.getSnapshot();
  runs.set(name, { snapshot, decisions, rule });
  return { voucher: snapshot.sharedState.voucher, run: name };
}

// the screen: what can be done, and when. A person or an agent picks what comes next
const BUTTONS = {
  'open-order': { does: 'Open order', writes: ['order', 'answer'] },
  'send-voucher': { does: 'Send voucher', when: { answer: { eq: 'No refund' } }, writes: ['voucher', 'run'] },
};
const session = defineJourneyMap('desk', { pages: { desk: { actions: BUTTONS } } }).createSession({ node: 'desk', state: { order: '', answer: '', voucher: '', run: '' } });
session.registerActions('desk', {
  handlers: {
    'open-order': () => session.updateState({ order: 'A-17', answer: 'No refund' }),
    // the app keeps the name of the run beside the press. That joins the two records
    'send-voucher': async () => session.updateState(await worth(session.state().order)),
  },
});
await worth('B-20'); // another run is there too, so the name has to lead to the right one
for (const [id, source] of [['open-order', 'user'], ['send-voucher', 'agent']]) {
  const answer = session.fire(`desk.${id}`, { source });
  if (!answer.ok) throw new Error(`The screen refused ${id}.`);
  await answer.whenSettled;
}

// walk back: from the voucher to the press, by the name of the run into the plan, and there to the first step
const log = session.commitLog();
const step = (id) => id.split('#')[0].replace('desk.', '');
const back = (commits, key, reads, more) => flattenCausalDAG(sliceForKey(commits, key, reads, more).root).map(({ runtimeStageId }) => runtimeStageId);
const read = new Map(log.map(({ runtimeStageId, trace }) => [runtimeStageId, [...new Set(trace.flatMap(({ readKeys }) => readKeys))]]));
const onScreen = back(log, 'voucher', (id) => read.get(id) ?? []);
const { run } = log.find(({ runtimeStageId }) => runtimeStageId === onScreen[0]).overwrite;
const { snapshot, decisions, rule } = runs.get(run);
const inRun = back(snapshot.commitLog, 'voucher', keysReadFromExecutionTree(snapshot.executionTree).lookup, { controlDeps: decisions.asLookup() });
const by = Object.fromEntries(session.transitions().map(({ id, cause }) => [id, cause.principal]));
const drawn = plan.toMermaid();
const record = {
  madeBy: 'record/both.mjs',
  buttons: Object.fromEntries(Object.entries(BUTTONS).map(([id, { does }]) => [id, does])),
  boxes: Object.fromEntries([...drawn.matchAll(/^(\w+)\["(.+)"\]$/gm)].map(([, id, name]) => [id, name])),
  presses: log.filter(({ trace }) => trace.length).map(({ runtimeStageId }) => ({ button: step(runtimeStageId), by: by[runtimeStageId] })),
  runs: runs.size,
  state: { order: session.state().order, answer: session.state().answer, voucher: session.state().voucher, points: snapshot.sharedState.points },
  rule,
  behind: { onTheScreen: onScreen.map(step), inTheRun: inRun.map(step) },
};
if (snapshot.sharedState.voucher !== record.state.voucher) throw new Error('The name of the run leads to another run.');
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./both.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
