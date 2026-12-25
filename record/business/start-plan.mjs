import * as blueprint from 'footprint-blueprint/features';

const visits = blueprint.defineModule({
  id: 'visits', name: 'Visits', domain: 'core',
  terminology: {
    visit: { default: 'Session', dance: 'Check-in', clinic: 'Visit' },
  },
});
const dance = blueprint.defineProfile({
  type: 'dance', displayName: 'Dance studio',
  modules: ['visits'], roles: ['Owner'],
});

const plan = blueprint.createModuleRegistry({
  modules: [visits], profileTypes: [dance],
});
const studio = blueprint.resolveProfileConfig(plan, 'dance');

console.log(studio.terminology.visit);
