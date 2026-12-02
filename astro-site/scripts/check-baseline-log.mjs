#!/usr/bin/env node
// A pull request that changes a screenshot baseline must say who authorised the
// change and why, in tests/visual/BASELINE-LOG.md. Without that rule a failing
// screenshot is "fixed" by regenerating it, and the regression ships.
//
//   node scripts/check-baseline-log.mjs <base-ref>     (default origin/main)
import { execFileSync } from 'node:child_process';

const base = process.argv[2] || 'origin/main';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
let mergeBase;
try {
  mergeBase = git('merge-base', base, 'HEAD');
} catch {
  console.error(`check-baseline-log: cannot find a merge base with ${base}. Fetch it first (the check fails closed).`);
  process.exit(2);
}
const changed = git('diff', '--name-only', mergeBase, 'HEAD').split('\n').filter(Boolean);
const shots = changed.filter((file) => file.includes('tests/visual/__screenshots__/'));
const logged = changed.some((file) => file.endsWith('tests/visual/BASELINE-LOG.md'));
if (shots.length === 0) {
  console.log('check-baseline-log: no screenshot baseline changed.');
  process.exit(0);
}
if (!logged) {
  console.error(`check-baseline-log: ${shots.length} screenshot baseline(s) changed and tests/visual/BASELINE-LOG.md did not.`);
  console.error('Add an entry naming who authorised the change and why. First few:');
  for (const file of shots.slice(0, 10)) console.error(`  ${file}`);
  process.exit(1);
}
console.log(`check-baseline-log: ${shots.length} screenshot baseline(s) changed, with a log entry.`);
