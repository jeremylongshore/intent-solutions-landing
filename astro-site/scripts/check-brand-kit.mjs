#!/usr/bin/env node
// The brand kit's colours reach this repository as a copy, never retyped.
//   1. src/styles/brand/colors.json must hash to the value recorded in
//      src/styles/brand/KIT-SOURCE.json (the line for colors.json in the kit's
//      own manifest.sha256, at the commit named there).
//   2. Every colour in that file must appear in src/styles/tokens.css as a
//      --kit-<name> primitive with exactly that value, and there must be no
//      --kit-* primitive the file does not have.
// So a value cannot drift from the kit, and a new "kit" colour cannot be
// invented here.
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
const { scopes } = readTokens(['src/styles/tokens.css'], { root });
const tokens = scopes[':root'];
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

console.log(`brand kit: ${kit.name}, ${kit.colors.length} colours, copied from ${source.source} at ${source.commit}`);
if (problems.length) {
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log('  every kit colour is a --kit-* primitive with the kit value; the copy matches its recorded hash.');
