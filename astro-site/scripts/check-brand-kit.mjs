#!/usr/bin/env node
// The brand kit's colours reach this repository as a copy, never retyped.
//   1. src/styles/brand/colors.json must hash to the value recorded in
//      src/styles/brand/KIT-SOURCE.json (the line for colors.json in the kit's
//      own manifest.sha256, at the commit named there).
//   2. Every colour in that file must appear in src/styles/tokens.css as a
//      --kit-<name> primitive with exactly that value, and there must be no
//      --kit-* primitive the file does not have.
//   3. Every other kit file kept in this site (the marks, the icon tile, the
//      font licence) must hash to the kit's manifest line recorded under
//      "copies", and every file built from a kit file (the subset web font)
//      to the hash recorded under "derived". A file under public/images/brand
//      or public/fonts that is recorded nowhere fails too.
// So a value cannot drift from the kit, a new "kit" colour cannot be
// invented here, and a logo or font cannot be swapped or retouched in place.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { readTokens } from './lib/css-tokens.mjs';

const root = new URL('../', import.meta.url);
const kitFile = new URL('src/styles/brand/colors.json', root);
const source = JSON.parse(fs.readFileSync(new URL('src/styles/brand/KIT-SOURCE.json', root), 'utf8'));
const bytes = fs.readFileSync(kitFile);
const hash = crypto.createHash('sha256').update(bytes).digest('hex');
const problems = [];
if (hash !== source.files['colors.json']) {
  problems.push(`src/styles/brand/colors.json hashes to ${hash}, but KIT-SOURCE.json records ${source.files['colors.json']}. Re-copy it from the kit; do not edit it here.`);
}

const kit = JSON.parse(bytes);
const { scopes, conflicts, unmodelled } = readTokens(['src/styles/tokens.css', 'src/styles/global.css'], { root });
const tokens = scopes[':root'];
// A kit colour has one value, declared once, on :root. A second declaration
// anywhere (another :root block, a surface, a class, a media query) would be
// a different colour wearing the kit's name.
for (const conflict of conflicts.filter((entry) => entry.name.startsWith('--kit-'))) problems.push(`declared twice with different values: ${conflict.detail}`);
for (const [scope, declared] of Object.entries(scopes)) {
  if (scope === ':root') continue;
  for (const name of Object.keys(declared).filter((token) => token.startsWith('--kit-'))) problems.push(`${name} is redefined on the ${scope} surface.`);
}
for (const entry of unmodelled.filter((item) => item.name.startsWith('--kit-'))) problems.push(`${entry.name} is redefined under ${entry.where}.`);
const slug = (name) => `--kit-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
const wanted = new Map(kit.colors.map((colour) => [slug(colour.name), colour.hex.toUpperCase()]));
for (const [name, hex] of wanted) {
  const value = tokens[name]?.value?.toUpperCase();
  if (value === undefined) problems.push(`${name} is missing from tokens.css (kit colour ${hex}).`);
  else if (value !== hex) problems.push(`${name} is ${value} in tokens.css and ${hex} in the kit.`);
}
for (const name of Object.keys(tokens).filter((token) => token.startsWith('--kit-'))) {
  if (!wanted.has(name)) problems.push(`${name} is declared in tokens.css but is not a colour in the kit.`);
}

const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(new URL(file, root))).digest('hex');
const recorded = { ...(source.copies ?? {}), ...(source.derived ?? {}) };
if (!Object.keys(source.copies ?? {}).length) problems.push('KIT-SOURCE.json records no "copies"; the marks and the font licence must be listed.');
for (const [file, entry] of Object.entries(recorded)) {
  if (!fs.existsSync(new URL(file, root))) {
    problems.push(`${file} is recorded in KIT-SOURCE.json but is missing.`);
    continue;
  }
  const actual = sha(file);
  if (actual !== entry.sha256) problems.push(`${file} hashes to ${actual}, but KIT-SOURCE.json records ${entry.sha256}. Re-copy or rebuild it from the kit; do not edit it here.`);
}
for (const dir of ['public/images/brand', 'public/fonts']) {
  if (!fs.existsSync(new URL(dir, root))) {
    problems.push(`${dir} is missing.`);
    continue;
  }
  for (const name of fs.readdirSync(new URL(`${dir}/`, root))) {
    if (!(`${dir}/${name}` in recorded)) problems.push(`${dir}/${name} is not recorded in KIT-SOURCE.json; a brand file must be a recorded kit copy or a recorded derivative.`);
  }
}

console.log(`brand kit: ${kit.name}, ${kit.colors.length} colours, copied from ${source.source} at ${source.commit}`);
if (problems.length) {
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`  every kit colour is a --kit-* primitive with the kit value; colors.json and ${Object.keys(recorded).length} brand files match their recorded hashes.`);
