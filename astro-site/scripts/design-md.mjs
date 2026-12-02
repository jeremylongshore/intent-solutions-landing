#!/usr/bin/env node
// The token table in DESIGN.md is generated from src/styles/tokens.css, so the
// document cannot describe tokens the code does not have.
//
//   node scripts/design-md.mjs           check: fail if the table has drifted
//   node scripts/design-md.mjs --write   regenerate the table in place
//
// Everything between <!-- tokens:start --> and <!-- tokens:end --> is owned by
// this script. Tier 2 is a token the surface blocks redefine; Tier 1 is every
// other token in :root. Values are shown resolved to a literal. The Role
// column is the comment on the token's own line in tokens.css.
import fs from 'node:fs';
import { readTokens, resolve } from './lib/css-tokens.mjs';

const root = new URL('../', import.meta.url);
const designFile = new URL('../DESIGN.md', root);
const { scopes } = readTokens(['src/styles/tokens.css'], { root });
const surfaces = Object.keys(scopes).filter((scope) => scope !== ':root').sort();

const cell = (text) => (text === undefined || text === '' ? '' : `\`${text}\``);
const rows = [];
for (const [name, { value, comment }] of Object.entries(scopes[':root'])) {
  // Tier 2 is exactly the set the surfaces redefine; everything else in :root is a primitive.
  const tier = surfaces.some((surface) => scopes[surface][name]) ? 2 : 1;
  const onSurface = surfaces.map((surface) => (scopes[surface][name] ? cell(resolve(scopes, name, surface)) : ''));
  rows.push(`| \`${name}\` | ${tier} | ${cell(resolve(scopes, name))} | ${onSurface.join(' | ')} | ${comment} |`);
}
// A token declared only on a surface would be invisible above; that is an error.
for (const surface of surfaces) {
  for (const name of Object.keys(scopes[surface])) {
    if (!scopes[':root'][name]) {
      console.error(`design-md: ${name} is declared on the ${surface} surface but has no default in :root.`);
      process.exit(1);
    }
  }
}
const table = [
  `| Token | Tier | Default | ${surfaces.map((surface) => `On ${surface}`).join(' | ')} | Role |`,
  `|---|---|---|${surfaces.map(() => '---|').join('')}---|`,
  ...rows,
].join('\n');

const START = '<!-- tokens:start -->';
const END = '<!-- tokens:end -->';
const current = fs.readFileSync(designFile, 'utf8');
const a = current.indexOf(START);
const b = current.indexOf(END);
if (a === -1 || b === -1 || b < a) {
  console.error(`design-md: DESIGN.md needs the markers ${START} and ${END}.`);
  process.exit(2);
}
const next = `${current.slice(0, a + START.length)}\n${table}\n${current.slice(b)}`;
if (process.argv.includes('--write')) {
  fs.writeFileSync(designFile, next);
  console.log(`design-md: wrote ${rows.length} tokens to DESIGN.md`);
} else if (next !== current) {
  console.error('design-md: the token table in DESIGN.md does not match src/styles/tokens.css. Run: npm run design:table -- --write');
  process.exit(1);
} else {
  console.log(`design-md: DESIGN.md token table matches tokens.css (${rows.length} tokens)`);
}
