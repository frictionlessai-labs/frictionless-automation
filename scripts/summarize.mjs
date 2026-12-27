import { readFile } from 'node:fs/promises';
const r = JSON.parse(await readFile('artifacts/results.json','utf8'));
const s = r.stats;
console.log('## Frictionless AI — automation run');
console.log('| Outcome | Test executions |\n|---|---:|');
for (const [label,value] of Object.entries({Passed:s.expected,Failed:s.unexpected,Flaky:s.flaky,Skipped:s.skipped})) {
  console.log(`| ${label} | ${value} |`);
}
console.log(`\nRun duration: ${(s.duration/1000).toFixed(1)} seconds. Counts include separate browser projects.\n`);
console.log('Automated accessibility checks are limited to covered states and rules; passing does not establish WCAG conformance.');
