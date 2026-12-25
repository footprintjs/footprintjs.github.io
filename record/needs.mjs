/* Asks npm what each library of the family needs, and writes it down for the picture of the family (pictures/system.ts).
   VizFootprint is not on npm, so its needs come from the package file of its release.
   Run it when a library has a new version:   node record/needs.mjs > record/needs.json */
const NAMES = ['foottrace', 'footprintjs', 'agentfootprint', 'hcifootprint', 'vizfootprint', 'footprint-blueprint', 'smallbusiness-footprint', 'footprint-storyreel', 'footprint-storydeck'];
const VIZ = 'https://raw.githubusercontent.com/footprintjs/vizfootprint/v11.6.0/package.json';
// every package of the family counts, also one that the picture does not have
const OURS = /footprint|foottrace|agentthinkingui/;
const packages = {};
for (const name of NAMES) {
  const answer = await fetch(name === 'vizfootprint' ? VIZ : `https://registry.npmjs.org/${name}/latest`);
  if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
  const { version, dependencies = {}, peerDependencies = {} } = await answer.json();
  packages[name] = { version, needs: Object.keys({ ...dependencies, ...peerDependencies }).filter((each) => OURS.test(each)).sort() };
}
console.log(JSON.stringify({ asked: new Date().toISOString().slice(0, 10), packages }, null, 2));
