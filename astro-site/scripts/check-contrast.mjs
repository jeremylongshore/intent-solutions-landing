#!/usr/bin/env node
// Contrast matrix: every text-on-surface pair the design allows, computed from
// the token files with the WCAG 2 relative-luminance formula.
//
// tests/contrast/pairs.json lists the pairs. Each pair names the surface it is
// on: "default" (what a page gets with no surface declared) or a data-surface
// name. A token is resolved in that surface's block, then in :root, as the
// cascade would. A pair below its minimum fails. A foreground/background
// combination that is not in the matrix is not an approved pairing: add it
// there, with its use, before using it.
//
// This checks the palette, not the pages. axe checks rendered text; neither
// replaces looking at the page.
import fs from 'node:fs';
import { readTokens, resolve, reach, parseColour } from './lib/css-tokens.mjs';

const root = new URL('../', import.meta.url);
const spec = JSON.parse(fs.readFileSync(new URL('tests/contrast/pairs.json', root), 'utf8'));

if (!Array.isArray(spec.pairs) || spec.pairs.length === 0) {
  console.error('contrast matrix: tests/contrast/pairs.json lists no pairs. An empty matrix proves nothing.');
  process.exit(2);
}

const { scopes, conflicts, unmodelled } = readTokens(spec.sources, { root });
const scopeOf = (pair) => (pair.surface && pair.surface !== 'default' ? pair.surface : ':root');

// One value per token per surface. If a token is declared twice in the same
// scope with different values, or under a selector or condition this script
// does not model (a class, a media query), which one a page gets depends on a
// cascade it does not evaluate, and a ratio computed here would be for a
// colour the visitor may never see. For any token a pair reaches, that is an
// error, not a guess.
const used = new Set();
for (const pair of spec.pairs) {
  if (scopeOf(pair) !== ':root' && !scopes[scopeOf(pair)]) {
    console.error(`contrast matrix: pair "${pair.use}" names surface "${pair.surface}", which no token file defines.`);
    process.exit(2);
  }
  for (const end of [pair.fg, pair.bg]) for (const key of reach(scopes, end, scopeOf(pair))) used.add(key.split(' ')[1]);
}
const blocking = conflicts.filter((conflict) => used.has(conflict.name));
if (blocking.length) {
  console.error('contrast matrix: a token in the matrix is declared more than once with different values:');
  for (const conflict of blocking) console.error(`  ${conflict.detail}`);
  process.exit(2);
}
const elsewhere = unmodelled.filter((entry) => used.has(entry.name));
if (elsewhere.length) {
  console.error('contrast matrix: a token in the matrix is also declared where this script cannot tell which value a page gets:');
  for (const entry of elsewhere) console.error(`  ${entry.name} under ${entry.where}`);
  process.exit(2);
}

const luminance = ([r, g, b]) => {
  const channel = (value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const over = (top, bottom) => top.rgb.map((value, i) => Math.round(value * top.alpha + bottom.rgb[i] * (1 - top.alpha)));
const colour = (name, scope) => {
  const literal = resolve(scopes, name, scope);
  if (literal === undefined) throw new Error(`token ${name} is not defined in ${spec.sources.join(', ')}`);
  const parsed = parseColour(literal);
  if (!parsed) throw new Error(`cannot read a colour from ${name}: ${literal}`);
  return parsed;
};

let failed = false;
const rows = [];
for (const pair of spec.pairs) {
  const scope = scopeOf(pair);
  const background = colour(pair.bg, scope);
  if (background.alpha !== 1) throw new Error(`${pair.bg}: a surface must be opaque`);
  const foreground = over(colour(pair.fg, scope), background);
  const [light, dark] = [luminance(foreground), luminance(background.rgb)].sort((a, b) => b - a);
  const ratio = (light + 0.05) / (dark + 0.05);
  // Truncate, never round up: 4.495 is not 4.5.
  const shown = Math.floor(ratio * 100) / 100;
  const ok = ratio >= pair.min;
  if (!ok) failed = true;
  rows.push(`${ok ? 'ok  ' : 'FAIL'} ${shown.toFixed(2).padStart(5)} (min ${pair.min})  [${pair.surface ?? 'default'}] ${pair.fg} on ${pair.bg}  - ${pair.use}`);
}
console.log(`contrast matrix: ${spec.pairs.length} pairs from ${spec.sources.join(', ')}`);
console.log(rows.join('\n'));
if (unmodelled.length) console.log(`note: ${unmodelled.length} custom propert${unmodelled.length === 1 ? 'y is' : 'ies are'} declared outside :root and the surfaces (${[...new Set(unmodelled.map((entry) => entry.name))].join(', ')}); no pair reaches ${unmodelled.length === 1 ? 'it' : 'them'}.`);
process.exit(failed ? 1 : 0);
