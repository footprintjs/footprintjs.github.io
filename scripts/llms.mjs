/* llms.txt: the facts of the front page, for readers that take plain text. */
import { writeFileSync } from 'node:fs';
import { SITE, describe, descriptionOf, homeOf } from './facts.mjs';

const text = (data, page) => `# footprintjs

> ${descriptionOf(page)}

While an app or an AI agent runs, the record keeps which steps ran, what they read and wrote, and how they decided. From a result you can walk back to the steps behind it, and leave the rest aside. A new app or agent can be built as a flow, and then the record comes with it. A web app, charts, collectors or a trainer that are already there get connected in code.

What it does not promise: a record is evidence of what was observed. By itself it does not prove that a result is correct, that a rule was met, or what caused something outside the app. What was not recorded stays unknown. Gaps that the record can see are named; what a step used without the record noticing leaves no mark. What is captured, and the format, differ by library. No saving of tokens, time or money is claimed for keeping a record.

${data.family.map(({ title, ids }) => `## ${title}

${ids.map((id) => data.nodes.find((node) => node.id === id)).map((node) => `- [${node.name}](${homeOf(node).url})${node.status ? ` (${node.status})` : ''}: ${describe(node)}`).join('\n')}`).join('\n\n')}

## Start here

- [Quick start](${SITE}footPrint/getting-started/quick-start/): The first flow with footprintjs.
- [Instructions for coding agents](https://github.com/footprintjs/footPrint/tree/main/ai-instructions): How to build with footprintjs and read its record.
- [Evidence and limits](https://github.com/footprintjs/footPrint/blob/main/docs/provenance-governance-and-limits.md): What a record shows, and what it does not.

## Articles

- [Visible Reasoning](${SITE}blog/visible-reasoning/): Why a run should show its own work.
- [The Flowchart Pattern](${SITE}blog/the-flowchart-pattern/): The pattern behind footprintjs.
- [The Trail Pattern](${SITE}blog/the-trail-pattern/): The pattern behind VizFootprint.

## Questions

${data.faq.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}
`;

export const writeLlms = (data, page) => writeFileSync(new URL('../llms.txt', import.meta.url), text(data, page));
