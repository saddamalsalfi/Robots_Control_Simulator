'use strict';
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const suites = {
  core: ['test', 'nav-test', 'volume-test', 'field-test', 'mission-test', 'fleet-test', 'teleop-test', 'geo-test', 'geo-watch-test', 'dc-test','dc-scenarios-test','dc-facility-test','dc-patrol-test','expedition-test','survey-test','survey-bridge-test','free-drive-test'],
  browser: ['browser-test', 'browser-3d-test', 'tower-browser-test', 'volume-browser-test', 'mission-browser-test', 'mission-live-test', 'field-browser-test', 'field-ab-test', 'fleet-browser-test', 'brand-browser-test', 'pilot-browser-test', 'pilot-handover-test', 'geo-browser-test', 'geo-google-contract-test', 'geo-watch-browser-test', 'dc-browser-test','dc-research-browser-test','dc-campus-browser-test','dc-patrol-browser-test','expedition-browser-test','survey-browser-test','survey-bridge-browser-test','free-drive-browser-test'],
  live: ['geo-live-test']
};
const suite = process.argv[2] || 'core';
if (!Object.hasOwn(suites, suite)) {console.error('Use: node scripts/test.cjs core|browser|live'); process.exit(2);}
let passed = 0;
for (const name of suites[suite]) {
  console.log('\n--- ' + name + ' ---');
  const r = spawnSync(process.execPath, [path.join('tests', name + '.js')], {cwd:root,stdio:'inherit', timeout:240000});
  if (r.error) console.error(r.error.message);
  if (r.status === 0) passed++; else console.error('FAILED: ' + name);
}
console.log(suite + ': ' + passed + '/' + suites[suite].length + ' passed');
process.exitCode = Number(passed !== suites[suite].length);
