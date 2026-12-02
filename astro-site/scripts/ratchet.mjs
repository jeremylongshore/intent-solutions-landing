#!/usr/bin/env node
// Compare what the browser checks measured (tests/reports/ratchet/) with the
// committed baselines (tests/baselines/*.json).
//
//   node scripts/ratchet.mjs            fail if a baseline is looser than reality
//   node scripts/ratchet.mjs --update   lower baselines to what was measured
//
// A baseline is never raised by this script. The tests themselves already fail
// when a measurement exceeds its baseline; this closes the other side, so debt
// that has been paid cannot quietly come back.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const measuredRoot = path.join(root, 'tests', 'reports', 'ratchet');
const baselineRoot = path.join(root, 'tests', 'baselines');
const update = process.argv.includes('--update');
const names = fs.existsSync(measuredRoot)
  ? fs.readdirSync(measuredRoot).filter((name) => fs.statSync(path.join(measuredRoot, name)).isDirectory())
  : [];

if (names.length === 0) {
  console.error('ratchet: no measurements found. Run the browser checks first.');
  process.exit(2);
}

let failed = false;
for (const name of names.sort()) {
  const file = path.join(baselineRoot, `${name}.json`);
  const first = !fs.existsSync(file);
  const baseline = first ? {} : JSON.parse(fs.readFileSync(file, 'utf8'));
  const next = { ...baseline };
  const loose = [];
  const over = [];
  let cells = 0;
  for (const entry of fs.readdirSync(path.join(measuredRoot, name)).sort()) {
    const { cell, measured } = JSON.parse(fs.readFileSync(path.join(measuredRoot, name, entry), 'utf8'));
    cells += 1;
    // Every baseline key for a cell that ran counts as measured, at zero if absent.
    const keys = new Set([...Object.keys(measured), ...Object.keys(baseline).filter((key) => key.startsWith(`${cell}::`))]);
    for (const key of keys) {
      const now = measured[key] ?? 0;
      const was = baseline[key] ?? 0;
      if (!first && now > was) over.push(`${key}: measured ${now}, baseline ${was}`);
      if (now < was) loose.push(`${key}: measured ${now}, baseline ${was}`);
      // The first run of a new check records what exists. After that, only down.
      if (first || now <= was) {
        if (now === 0) delete next[key];
        else next[key] = now;
      }
    }
  }
  const total = Object.values(baseline).reduce((sum, value) => sum + value, 0);
  console.log(`ratchet ${name}: ${cells} cells measured, baseline total ${first ? '(none recorded)' : total}`);
  if (first && !update) {
    failed = true;
    console.error('  no baseline recorded (run: node scripts/ratchet.mjs --update, and commit)');
  }
  if (over.length) {
    failed = true;
    console.error(`  OVER baseline (a regression; fix it, the baseline is not raised here):\n    ${over.join('\n    ')}`);
  }
  if (loose.length && !update) {
    failed = true;
    console.error(`  baseline looser than reality (run: node scripts/ratchet.mjs --update, and commit):\n    ${loose.join('\n    ')}`);
  }
  if (update && !over.length && (first || loose.length)) {
    const sorted = Object.fromEntries(Object.entries(next).sort(([x], [y]) => x.localeCompare(y)));
    fs.mkdirSync(baselineRoot, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(sorted, null, 2) + '\n');
    console.log(`  ${first ? 'recorded' : 'lowered'} ${path.relative(root, file)}`);
  }
}
process.exit(failed ? 1 : 0);
