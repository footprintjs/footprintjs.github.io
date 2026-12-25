/* The small flow of the front page. It runs for real, and the page shows only what the record holds.
   Run it with `npm install && npm run record` in this folder. It writes refund.json. */
import { writeFileSync } from 'node:fs';
import { decide, flowChart, FlowChartExecutor } from 'footprintjs';
import { controlDepRecorder } from 'footprintjs/trace';
import { flattenCausalDAG, formatSlice, keysReadFromExecutionTree, sliceForKey } from 'foottrace';

const DAY = 24 * 60 * 60 * 1000;
const ORDERS = { 'A-17': { bought: '2026-11-09', points: 120 } };

const chart = flowChart('Refund asked', (scope) => {
  const { asksFor } = scope.$getArgs();
  scope.order = asksFor;
}, 'asked')
  .addFunction('Find order', (scope) => {
    const { today } = scope.$getArgs();
    scope.daysAgo = Math.round((Date.parse(today) - Date.parse(ORDERS[scope.order].bought)) / DAY);
  }, 'find')
  .addFunction('Count points', (scope) => { scope.points = ORDERS[scope.order].points; }, 'points')
  .addDeciderFunction('In time?', (scope) => decide(scope, [
    { when: { daysAgo: { lte: 30 } }, then: 'pay', label: 'Within 30 days' },
  ], 'no'), 'rule')
  .addFunctionBranch('pay', 'Pay back', (scope) => { scope.answer = 'Refund sent'; })
  .addFunctionBranch('no', 'Say no', (scope) => { scope.answer = 'No refund'; })
  .end()
  .build();

const executor = new FlowChartExecutor(chart);
const decisions = controlDepRecorder();
executor.attachCombinedRecorder(decisions);
await executor.run({ input: { asksFor: 'A-17', today: '2026-12-24' } });

const snapshot = executor.getSnapshot();
const step = (id) => id.split('#')[0];
const reads = keysReadFromExecutionTree(snapshot.executionTree).lookup;
const why = sliceForKey(snapshot.commitLog, 'answer', reads, { controlDeps: decisions.asLookup() });
const { order, daysAgo, points, answer } = snapshot.sharedState;
// the chart as the library draws it from the code above: its boxes, and what leads where
const drawn = chart.toMermaid();
const record = {
  madeBy: 'record/refund.mjs',
  boxes: Object.fromEntries([...drawn.matchAll(/^(\w+)\["(.+)"\]$/gm)].map(([, id, name]) => [id, name])),
  ways: [...drawn.matchAll(/^(\w+) --> (\w+)$/gm)].map(([, from, to]) => [from, to]),
  ran: snapshot.commitLog.map((commit) => step(commit.runtimeStageId)),
  state: { order, daysAgo, points, answer },
  says: formatSlice(why),
  behindTheAnswer: flattenCausalDAG(why.root).map((node) => step(node.runtimeStageId)),
};
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./refund.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
