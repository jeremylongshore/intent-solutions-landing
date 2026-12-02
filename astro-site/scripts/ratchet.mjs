#!/usr/bin/env node
// Compare what the browser checks measured (tests/reports/ratchet/) with the
// committed baselines (tests/baselines/*.json), and confirm the run was
// complete.
//
//   node scripts/ratchet.mjs                 after a full run: the gate
//   node scripts/ratchet.mjs --update        lower baselines to what was measured
//   node scripts/ratchet.mjs --only axe      after a partial run of one check
//
// The tests themselves fail when a measurement exceeds its baseline. This
// script closes the other three ways a ratchet goes soft:
//   - a baseline left looser than reality, so paid debt can quietly come back;
//   - a check that did not run at all (skipped, deleted, filtered out), which
//     would otherwise look the same as a check that found nothing;
//   - a baseline file holding something that is not a count.
// What a complete run must contain is written by tests/support/global-setup.ts
// to tests/reports/expected.json at the start of that run.
//
// A baseline is never raised by this script.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const reports = path.join(root, 'tests', 'reports');
const measuredRoot = path.join(reports, 'ratchet');
const baselineRoot = path.join(root, 'tests', 'baselines');
const args = process.argv.slice(2);
const update = args.includes('--update');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;

const fail = (message) => {
  console.error(`ratchet: ${message}`);
  process.exit(2);
};

const expectedFile = path.join(reports, 'expected.json');
if (!fs.existsSync(expectedFile)) fail('tests/reports/expected.json is missing. Run the browser checks first (npm test).');
const expected = JSON.parse(fs.readFileSync(expectedFile, 'utf8'));
if (only && !Object.hasOwn(expected.measured, only)) fail(`--only ${only}: not a ratchet. Known: ${Object.keys(expected.measured).join(', ')}`);

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const safeName = (cell) => cell.replace(/[^a-z0-9@._-]+/gi, '_');

let failed = false;
// Nothing is written until every ratchet and every screenshot has been checked:
// an update is all or nothing, so a failed run cannot leave some baselines
// already rewritten.
const writes = [];
for (const name of Object.keys(expected.measured).sort()) {
  if (only && name !== only) continue;
  const file = path.join(baselineRoot, `${name}.json`);
  const first = !fs.existsSync(file);
  const baseline = first ? {} : JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!isMap(baseline)) fail(`${path.relative(root, file)} is not a JSON object of counts`);
  const bad = Object.entries(baseline).filter(([, value]) => !isCount(value));
  if (bad.length) fail(`${path.relative(root, file)} holds values that are not whole, non-negative counts: ${bad.map(([key, value]) => `${key}=${JSON.stringify(value)}`).join(', ')}`);

  const dir = path.join(measuredRoot, name);
  const found = fs.existsSync(dir) ? fs.readdirSync(dir).filter((entry) => entry.endsWith('.json')) : [];
  const wanted = new Map(expected.measured[name].map((cell) => [`${safeName(cell)}.json`, cell]));
  const missing = [...wanted].filter(([entry]) => !found.includes(entry)).map(([, cell]) => cell);
  const extra = found.filter((entry) => !wanted.has(entry));

  const next = { ...baseline };
  const loose = [];
  const over = [];
  for (const [entry, cell] of wanted) {
    if (!found.includes(entry)) continue;
    const report = JSON.parse(fs.readFileSync(path.join(dir, entry), 'utf8'));
    if (report.cell !== cell) fail(`${name}/${entry} reports cell ${report.cell}, expected ${cell}`);
    if (!isMap(report.measured)) fail(`${name}/${entry} has no measurements object`);
    // A report that examined nothing is a check that did not run, whatever it counted.
    if (!(Number.isInteger(report.examined) && report.examined > 0)) fail(`${name}/${entry}: the check examined ${JSON.stringify(report.examined)} things; it did not run`);
    const wrong = Object.entries(report.measured).filter(([key, value]) => !isCount(value) || !key.startsWith(`${cell}::`));
    if (wrong.length) fail(`${name}/${entry} holds a measurement that is not a count for its own cell: ${JSON.stringify(wrong)}`);
    // Every baseline key for a cell that ran counts as measured, at zero if absent.
    const keys = new Set([...Object.keys(report.measured), ...Object.keys(baseline).filter((key) => key.startsWith(`${cell}::`))]);
    for (const key of keys) {
      const now = report.measured[key] ?? 0;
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
  // A baseline key for a cell no longer in the matrix is dead weight that hides
  // nothing but confuses the total; it has to be removed on purpose.
  const cellsNow = new Set(expected.measured[name]);
  const orphans = Object.keys(baseline).filter((key) => !cellsNow.has(key.split('::')[0]));

  const total = Object.values(baseline).reduce((sum, value) => sum + value, 0);
  console.log(`ratchet ${name}: ${wanted.size - missing.length} of ${wanted.size} cells measured, baseline total ${first ? '(none recorded)' : total}`);
  if (missing.length) {
    failed = true;
    console.error(`  INCOMPLETE: ${missing.length} cell(s) were not measured in this run: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ', ...' : ''}`);
  }
  if (extra.length) {
    failed = true;
    console.error(`  measurements for cells that are not in tests/routes.ts: ${extra.join(', ')}`);
  }
  if (orphans.length && !update) {
    failed = true;
    console.error(`  baseline keys for cells no longer in the matrix (remove them with --update): ${orphans.slice(0, 8).join(', ')}`);
  }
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
  if (update && (first || loose.length || orphans.length)) {
    for (const key of orphans) delete next[key];
    const sorted = Object.fromEntries(Object.entries(next).sort(([x], [y]) => x.localeCompare(y)));
    writes.push({ file, first, text: JSON.stringify(sorted, null, 2) + '\n' });
  }
}

// Screenshots: every cell each engine owns must have a passing test in this
// run. A screenshot test that was skipped is not a screenshot that matched.
if (!only) {
  const resultsFile = path.join(reports, 'results.json');
  if (!fs.existsSync(resultsFile)) fail('tests/reports/results.json is missing. Run the whole suite (npm test), or use --only <ratchet>.');
  const passed = {};
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) {
      const match = /^screenshot (\S+) @(\d+)$/.exec(spec.title);
      if (!match) continue;
      for (const test of spec.tests ?? []) {
        const last = test.results?.[test.results.length - 1];
        if (test.status === 'expected' && last?.status === 'passed') {
          (passed[test.projectName] ??= new Set()).add(`${match[1]}@${match[2]}`);
        }
      }
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of JSON.parse(fs.readFileSync(resultsFile, 'utf8')).suites ?? []) walk(suite);
  for (const [project, cells] of Object.entries(expected.screenshots)) {
    const missing = cells.filter((cell) => !passed[project]?.has(cell));
    console.log(`screenshots ${project} (${expected.matrix}): ${cells.length - missing.length} of ${cells.length} compared and matched`);
    if (missing.length) {
      failed = true;
      console.error(`  INCOMPLETE: no passing screenshot for ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ', ...' : ''}`);
    }
  }
}
if (update) {
  if (failed) {
    console.error('ratchet: nothing was written. A baseline is only updated from a complete run with nothing over it.');
  } else {
    fs.mkdirSync(baselineRoot, { recursive: true });
    for (const { file, first, text } of writes) {
      fs.writeFileSync(file, text);
      console.log(`${first ? 'recorded' : 'lowered'} ${path.relative(root, file)}`);
    }
    if (writes.length === 0) console.log('ratchet: every baseline already matches what was measured.');
  }
}
process.exit(failed ? 1 : 0);
