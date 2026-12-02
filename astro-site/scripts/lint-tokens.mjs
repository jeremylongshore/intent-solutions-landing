#!/usr/bin/env node
// Colour-token discipline for the site source.
//
//  1. Raw colour literals (#hex, and rgb() or hsl() with literal channels) are
//     counted per file and may only fall (tests/baselines/raw-colours.json).
//     rgb(var(--token)) is token usage, not a literal, and is not counted. In
//     a token file only the custom-property declarations may hold a literal;
//     an ordinary rule there is counted like any other file. Ported from the
//     marketplace's lint-design-tokens.mjs, with a per-file baseline so debt
//     cannot move between files unnoticed.
//  2. Every var(--token) that is read must be defined somewhere. An undefined
//     token renders as the property's initial value, which is how a colour
//     silently becomes black or transparent.
//
//   node scripts/lint-tokens.mjs            gate
//   node scripts/lint-tokens.mjs --report   per-file counts
//   node scripts/lint-tokens.mjs --update   lower baselines (never raises)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const baselineFile = path.join(root, 'tests', 'baselines', 'raw-colours.json');

// The files whose custom-property declarations may hold literal colour values.
const TOKEN_FILES = new Set(['src/styles/global.css', 'src/styles/tokens.css']);
// Token files of other owners, read only to learn which tokens exist.
const EXTRA_DEFINITIONS = ['../estate-bar/estate-bar.css'];
const SCAN = [
  { dir: 'src', extensions: new Set(['.astro', '.css', '.tsx', '.ts', '.mjs']) },
  { dir: 'scripts', extensions: new Set(['.mjs']), only: /^build-/ },
];
// Generated output is checked at its generator, not here.
const SKIP = [/^src\/generated\//, /^src\/content\//];

// A colour function counts unless it is built from a token: rgb(21 21 19) and
// hsl(-120 100% 50%) count; rgb(var(--color-text-primary)) and
// rgb(from var(--x) r g b) do not.
const LITERAL = /(?<![&\w])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*(?!var\(|from\s)/g;
// A custom-property declaration, value included: the one place a token file may hold a literal.
const DECLARATION = /--[a-zA-Z0-9_-]+\s*:[^;{}]*;/g;

function walk(dir, extensions, only, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, extensions, undefined, out);
    else if (extensions.has(path.extname(name)) && (!only || only.test(name))) out.push(full);
  }
  return out;
}

// Drop comments, so an issue number or a note about a retired colour is not counted.
function strip(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    // In-page anchors and URL fragments are not colours.
    .replace(/(?:href|to|next|id|url)\s*[:=]\s*["'`][^"'`]*["'`]/g, '');
}

const files = SCAN.flatMap(({ dir, extensions, only }) => walk(path.join(root, dir), extensions, only))
  .map((file) => path.relative(root, file))
  .filter((file) => !SKIP.some((pattern) => pattern.test(file)))
  .sort();

const counts = {};
const defined = new Set();
const used = new Map();
for (const file of files) {
  const text = strip(fs.readFileSync(path.join(root, file), 'utf8'));
  for (const match of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) defined.add(match[1]);
  for (const match of text.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*([,)])/g)) {
    // A reference with a fallback is safe by construction.
    if (match[2] === ',') continue;
    if (!used.has(match[1])) used.set(match[1], new Set());
    used.get(match[1]).add(file);
  }
  // JSX and scripts define a custom property as a style-object key or with
  // setProperty. A quoted name anywhere else (getPropertyValue, a lookup
  // table) is a read, and a read must not count as its own definition.
  for (const match of text.matchAll(/['"`](--[a-zA-Z0-9_-]+)['"`]\s*:/g)) defined.add(match[1]);
  for (const match of text.matchAll(/setProperty\(\s*['"`](--[a-zA-Z0-9_-]+)['"`]/g)) defined.add(match[1]);
  const countable = TOKEN_FILES.has(file) ? text.replace(DECLARATION, '') : text;
  const n = (countable.match(LITERAL) ?? []).length;
  if (n) counts[file] = n;
}
for (const extra of EXTRA_DEFINITIONS) {
  const full = path.join(root, extra);
  if (!fs.existsSync(full)) continue;
  for (const match of fs.readFileSync(full, 'utf8').matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) defined.add(match[1]);
}

const baseline = fs.existsSync(baselineFile) ? JSON.parse(fs.readFileSync(baselineFile, 'utf8')) : null;
// A value that is not a whole, non-negative number would make every comparison false.
if (baseline !== null && (typeof baseline !== 'object' || Array.isArray(baseline))) {
  console.error('tests/baselines/raw-colours.json is not a JSON object of counts');
  process.exit(2);
}
for (const [file, value] of Object.entries(baseline ?? {})) {
  if (!Number.isInteger(value) || value < 0) {
    console.error(`tests/baselines/raw-colours.json: ${file} is ${JSON.stringify(value)}, not a count`);
    process.exit(2);
  }
}
const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
const args = new Set(process.argv.slice(2));

console.log(`lint-tokens: ${total} raw colour literals in ${Object.keys(counts).length} files (${files.length} scanned)`);
if (args.has('--report')) {
  for (const [file, count] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${String(count).padStart(4)}  ${file}`);
}

let failed = false;
const undefinedTokens = [...used.entries()].filter(([token]) => !defined.has(token));
if (undefinedTokens.length) {
  failed = true;
  console.error('undefined tokens (read with var() and no fallback, defined nowhere):');
  for (const [token, where] of undefinedTokens) console.error(`  ${token}  in ${[...where].join(', ')}`);
}
if (args.has('--update')) {
  if (failed) {
    console.error('not updated: fix the undefined tokens first.');
    process.exit(1);
  }
  if (baseline) {
    const raised = Object.entries(counts).filter(([file, count]) => !(count <= (baseline[file] ?? 0)));
    if (raised.length) {
      console.error(`refusing to raise the baseline:\n  ${raised.map(([file, count]) => `${file}: ${baseline[file] ?? 0} -> ${count}`).join('\n  ')}`);
      process.exit(1);
    }
  }
  fs.mkdirSync(path.dirname(baselineFile), { recursive: true });
  fs.writeFileSync(baselineFile, JSON.stringify(Object.fromEntries(Object.entries(counts).sort()), null, 2) + '\n');
  console.log(`  ${baseline ? 'lowered' : 'recorded'} tests/baselines/raw-colours.json`);
  process.exit(0);
}

if (!baseline) {
  console.error('no baseline recorded. Run: node scripts/lint-tokens.mjs --update');
  process.exit(1);
}
const over = Object.entries(counts).filter(([file, count]) => count > (baseline[file] ?? 0));
const loose = Object.entries(baseline).filter(([file, count]) => (counts[file] ?? 0) < count);
if (over.length) {
  failed = true;
  console.error('raw colour literals added (use a token from the token file):');
  for (const [file, count] of over) console.error(`  ${file}: ${baseline[file] ?? 0} -> ${count}`);
}
if (loose.length) {
  failed = true;
  console.error('baseline looser than reality (run: node scripts/lint-tokens.mjs --update, and commit):');
  for (const [file, count] of loose) console.error(`  ${file}: ${count} -> ${counts[file] ?? 0}`);
}
process.exit(failed ? 1 : 0);
