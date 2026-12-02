#!/usr/bin/env node
// CSS validity gate: Stylelint's recommended rules (things that are wrong, not
// matters of style) over the site's own source: every stylesheet under src/
// and every <style> block in an Astro file there. The shared estate bar's
// stylesheet and the generated diagram pages are not this repository's source
// and are not linted here. `stylelint-disable` comments are ignored, so a
// defect cannot be waved through from inside the file that has it. Findings that exist today are held in tests/baselines/css-lint.json,
// counted per file and rule; a count may fall but not rise.
//
//   node scripts/lint-css.mjs            gate
//   node scripts/lint-css.mjs --update   lower the baseline (never raises)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import stylelint from 'stylelint';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const baselineFile = path.join(root, 'tests', 'baselines', 'css-lint.json');
const { results, errored } = await stylelint.lint({ files: 'src/**/*.{css,astro}', cwd: root, ignoreDisables: true });
if (results.length === 0) {
  console.error('lint-css: no files were linted. The glob or the working directory is wrong.');
  process.exit(2);
}

const counts = {};
const lines = [];
let broken = false;
for (const result of results) {
  const file = path.relative(root, result.source);
  for (const error of result.parseErrors ?? []) {
    broken = true;
    lines.push(`${file}: cannot parse: ${error.text}`);
  }
  // A misconfigured rule reports nothing as a warning; it would look like a clean file.
  for (const problem of [...(result.invalidOptionWarnings ?? []), ...(result.deprecations ?? [])]) {
    broken = true;
    lines.push(`${file}: configuration problem: ${problem.text}`);
  }
  for (const warning of result.warnings) {
    if (warning.rule === 'CssSyntaxError') broken = true;
    const key = `${file}::${warning.rule}`;
    counts[key] = (counts[key] ?? 0) + 1;
    lines.push(`${file}:${warning.line} ${warning.text}`);
  }
}

const first = !fs.existsSync(baselineFile);
const baseline = first ? {} : JSON.parse(fs.readFileSync(baselineFile, 'utf8'));
if (baseline === null || typeof baseline !== 'object' || Array.isArray(baseline)) {
  console.error('tests/baselines/css-lint.json is not a JSON object of counts');
  process.exit(2);
}
for (const [key, value] of Object.entries(baseline)) {
  if (!Number.isInteger(value) || value < 0) {
    console.error(`tests/baselines/css-lint.json: ${key} is ${JSON.stringify(value)}, not a count`);
    process.exit(2);
  }
}
const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
console.log(`lint-css: ${total} findings in ${results.length} files (baseline ${first ? 'none' : Object.values(baseline).reduce((s, v) => s + v, 0)})`);
if (broken) {
  console.error(lines.join('\n'));
  console.error('a stylesheet does not parse, or the lint configuration is wrong. That is never baselined.');
  process.exit(1);
}

const over = Object.entries(counts).filter(([key, count]) => count > (baseline[key] ?? 0));
const loose = Object.entries(baseline).filter(([key, count]) => (counts[key] ?? 0) < count);

if (process.argv.includes('--update')) {
  if (!first && over.length) {
    console.error(`refusing to raise the baseline:\n  ${over.map(([key, count]) => `${key}: ${baseline[key] ?? 0} -> ${count}`).join('\n  ')}`);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(baselineFile), { recursive: true });
  fs.writeFileSync(baselineFile, JSON.stringify(Object.fromEntries(Object.entries(counts).sort()), null, 2) + '\n');
  console.log(`  ${first ? 'recorded' : 'lowered'} tests/baselines/css-lint.json`);
  process.exit(0);
}
if (first) {
  console.error('no baseline recorded. Run: node scripts/lint-css.mjs --update');
  process.exit(1);
}
let failed = false;
if (over.length) {
  failed = true;
  console.error('new CSS defects:');
  for (const [key, count] of over) console.error(`  ${key}: ${baseline[key] ?? 0} -> ${count}`);
  console.error(lines.join('\n'));
}
if (loose.length) {
  failed = true;
  console.error('baseline looser than reality (run: node scripts/lint-css.mjs --update, and commit):');
  for (const [key, count] of loose) console.error(`  ${key}: ${count} -> ${counts[key] ?? 0}`);
}
process.exit(failed ? 1 : 0);
