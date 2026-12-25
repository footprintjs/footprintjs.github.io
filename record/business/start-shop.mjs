import { runFailureScenario } from 'smallbusiness-footprint/testing';
import * as read from 'footprint-blueprint/diagnostics';

// a payment whose answer never came,
// played in memory: no bank, no account
const { record } = await runFailureScenario('payment-timeout-unknown');
const says = read.formatFailureExplanation(read.diagnoseFailureRecording(record));

for (const { title, text } of [says.problem, says.recordedCause, says.suggestedNextStep]) {
  console.log(`${title}: ${text}\n`);
}
