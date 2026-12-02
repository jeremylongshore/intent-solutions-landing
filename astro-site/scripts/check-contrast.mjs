#!/usr/bin/env node
// Contrast matrix: every text-on-surface pair the design allows, computed from
// the token file with the WCAG 2 relative-luminance formula.
//
// tests/contrast/pairs.json lists the pairs. A pair below its minimum fails.
// A foreground/background combination that is not in the matrix is not an
// approved pairing: add it there, with its use, before using it.
//
// This checks the palette, not the pages. axe checks rendered text; neither
// replaces looking at the page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'tests', 'contrast', 'pairs.json'), 'utf8'));

if (!Array.isArray(spec.pairs) || spec.pairs.length === 0) {
  console.error('contrast matrix: tests/contrast/pairs.json lists no pairs. An empty matrix proves nothing.');
  process.exit(2);
}

// One value per token. If a token is declared twice with different values
// (a second :root block, a media query, a surface override), which one a page
// gets depends on the cascade, and this script would be computing a ratio for
// a colour the visitor may never see. That is an error here, not a guess. A
// token that legitimately varies by surface is listed in the matrix under a
// surface-qualified name instead (see "surfaces" in pairs.json).
const tokens = {};
const conflicts = [];
for (const source of spec.sources) {
  const text = fs.readFileSync(path.join(root, source), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  // A declaration ends at a semicolon or, when it is the last in its block, at the brace.
  for (const match of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) {
    const value = match[2].trim();
    if (match[1] in tokens && tokens[match[1]] !== value) conflicts.push(`${match[1]}: "${tokens[match[1]]}" and "${value}" in ${source}`);
    else tokens[match[1]] = value;
  }
}
// Every token a pair reaches, directly or through var() aliases.
const used = new Set();
const reach = (name) => {
  if (!name.startsWith('--') || used.has(name)) return;
  used.add(name);
  for (const match of (tokens[name] ?? '').matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)/g)) reach(match[1]);
};
for (const pair of spec.pairs) {
  reach(pair.fg);
  reach(pair.bg);
}
const blocking = conflicts.filter((line) => used.has(line.split(':')[0]));
if (blocking.length) {
  console.error('contrast matrix: a token in the matrix is declared more than once with different values:');
  for (const line of blocking) console.error(`  ${line}`);
  process.exit(2);
}

function resolve(name, depth = 0) {
  if (depth > 8) throw new Error(`token cycle at ${name}`);
  const raw = name.startsWith('--') ? tokens[name] : name;
  if (raw === undefined) throw new Error(`token ${name} is not defined in ${spec.sources.join(', ')}`);
  const reference = raw.match(/^var\(\s*(--[a-zA-Z0-9_-]+)\s*\)$/);
  if (reference) return resolve(reference[1], depth + 1);
  const hex = raw.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return { rgb: [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)), alpha: 1 };
  }
  const rgb = raw.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
    return { rgb: [1, 2, 3].map((i) => parseInt(rgb[i], 10)), alpha };
  }
  throw new Error(`cannot read a colour from ${name}: ${raw}`);
}

const luminance = ([r, g, b]) => {
  const channel = (value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const over = (top, bottom) => top.rgb.map((value, i) => Math.round(value * top.alpha + bottom.rgb[i] * (1 - top.alpha)));

let failed = false;
const rows = [];
for (const pair of spec.pairs) {
  const background = resolve(pair.bg);
  if (background.alpha !== 1) throw new Error(`${pair.bg}: a surface must be opaque`);
  const foreground = over(resolve(pair.fg), background);
  const [light, dark] = [luminance(foreground), luminance(background.rgb)].sort((a, b) => b - a);
  const ratio = (light + 0.05) / (dark + 0.05);
  // Truncate, never round up: 4.495 is not 4.5.
  const shown = Math.floor(ratio * 100) / 100;
  const ok = ratio >= pair.min;
  if (!ok) failed = true;
  rows.push(`${ok ? 'ok  ' : 'FAIL'} ${shown.toFixed(2).padStart(5)} (min ${pair.min})  ${pair.fg} on ${pair.bg}  - ${pair.use}`);
}
console.log(`contrast matrix: ${spec.pairs.length} pairs from ${spec.sources.join(', ')}`);
console.log(rows.join('\n'));
process.exit(failed ? 1 : 0);
