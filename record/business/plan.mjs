/* One plan, three kinds of customers. The page of Blueprint shows only what this run gives back.
   Run it with `npm install && npm run record` in this folder. It writes plan.json. */
import { writeFileSync } from 'node:fs';
import { createModuleRegistry, defineModule, defineProfile, resolveProfileConfig } from 'footprint-blueprint/features';
import { createActionRegistry, createMemoryProfileStore, createPlatform } from 'footprint-blueprint/platform';

// the plan: which parts there are, what each one needs, and what a thing is called where
const parts = ({ visitsNeed = ['people'], more = [] } = {}) => [
  defineModule({ id: 'people', name: 'People', domain: 'core' }),
  defineModule({ id: 'visits', name: 'Visits', domain: 'core', requires: visitsNeed, terminology: { visit: { default: 'Session', dance: 'Check-in', clinic: 'Visit' } } }),
  defineModule({ id: 'grades', name: 'Grades', domain: 'school', requires: ['people'] }),
  defineModule({ id: 'fees', name: 'Fees', domain: 'money', requires: ['people'] }),
  ...more,
];
const kinds = [
  defineProfile({ type: 'school', displayName: 'School', modules: ['visits', 'grades'], roles: ['Teacher'] }),
  defineProfile({ type: 'dance', displayName: 'Dance studio', modules: ['visits', 'fees'], roles: ['Owner'] }),
  defineProfile({ type: 'clinic', displayName: 'Clinic', modules: ['visits', 'fees'], roles: ['Doctor'] }),
];
const derive = (modules) => {
  const registry = createModuleRegistry({ modules, profileTypes: kinds });
  return kinds.map(({ type, displayName, modules: asked }) => {
    const { enabledModules, terminology } = resolveProfileConfig(registry, type);
    return { type, name: displayName, asked, gets: modules.map(({ id }) => id).filter((id) => enabledModules.has(id)), saysVisit: terminology.visit };
  });
};
const first = derive(parts());
// one line of the plan changes: a visit now needs reminders
const today = parts({ visitsNeed: ['people', 'reminders'], more: [defineModule({ id: 'reminders', name: 'Reminders', domain: 'core' })] });
const changed = derive(today);

// after that change: the same action, asked for in three ways and in two places
const written = [];
const platform = createPlatform({
  registry: createModuleRegistry({ modules: today, profileTypes: kinds }),
  profileStore: createMemoryProfileStore(kinds.map(({ type }) => ({ tenantId: type, unitId: type, revision: 1, profileType: type, createdAt: '2026-12-24T00:00:00Z' }))),
  actionRegistry: createActionRegistry({ actions: [{ id: 'write-grade', name: 'Write a grade', description: 'Writes one grade.', domain: 'school', category: 'crud', requiredModules: ['grades'], parameters: [{ name: 'grade', type: 'string', description: 'The grade', required: true }] }] }),
  authorizer: ({ context }) => context.userId === 'teacher',
  handlers: { 'write-grade': async (_id, { grade }, { unitId }) => { written.push(unitId); return { grade }; } },
});
const ask = async (unitId, userId, input) => {
  try {
    const { status, error, errorCode } = await platform.executeAction({ tenantId: unitId, unitId, userId }, 'write-grade', input);
    return { unitId, userId, input, status, ...(error ? { error, errorCode } : {}) };
  } catch (error) { return { unitId, userId, input, status: 'refused', error: error.message }; }
};
const asked = [
  await ask('school', 'teacher', { grade: 'A' }),
  await ask('school', 'visitor', { grade: 'A' }),
  await ask('school', 'teacher', { mark: 'A' }),
  await ask('clinic', 'teacher', { grade: 'A' }),
];

const record = { madeBy: 'record/business/plan.mjs', library: 'footprint-blueprint 4.0.0', first, changed, asked, written };
console.log(JSON.stringify(record, null, 2));
if (process.argv.includes('--write')) writeFileSync(new URL('./plan.json', import.meta.url), JSON.stringify(record, null, 2) + '\n');
