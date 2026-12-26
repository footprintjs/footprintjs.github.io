/* One function of the desk has a plan: how much a voucher is worth. Here the code picks each next step (the flowchart pattern). */
import { decide, flowChart, FlowChartExecutor } from 'footprintjs';
import { controlDepRecorder } from 'footprintjs/trace';

const POINTS = { 'A-17': 120, 'B-20': 40 };
export const plan = flowChart('Count points', (scope) => { scope.points = POINTS[scope.$getArgs().order]; }, 'points')
  .addDeciderFunction('Enough?', (scope) => decide(scope, [{ when: { points: { gte: 100 } }, then: 'ten', label: '100 points or more' }], 'five'), 'rule')
  .addFunctionBranch('ten', '10 euros', (scope) => { scope.voucher = '10 euros'; })
  .addFunctionBranch('five', '5 euros', (scope) => { scope.voucher = '5 euros'; })
  .end()
  .build();

/** Somebody may tell what started a run. The run carries that name, and it joins the record of the run to another one. */
let starter = () => undefined;
export const startedBy = (tells) => { starter = tells; };

export const runs = [];
export async function worth(order, start = starter()) {
  const executor = new FlowChartExecutor(plan);
  const decisions = controlDepRecorder();
  const rules = [];
  executor.attachCombinedRecorder(decisions);
  executor.attachFlowRecorder({ id: 'rules', onDecision: ({ evidence }) => { rules.push(...evidence.rules.filter(({ matched }) => matched).map(({ label }) => label)); } });
  await executor.run({ input: { order }, ...(start && { env: { traceId: 'desk', operationId: start } }) });
  const snapshot = executor.getSnapshot();
  runs.push({ start, snapshot, decisions, rules });
  return snapshot.sharedState.voucher;
}
