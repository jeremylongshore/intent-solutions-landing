#!/usr/bin/env node
// What a change may do to the committed baselines, checked against the commit
// it is based on. The other gates compare the site with its baselines; this
// one guards the baselines themselves, because the cheap way to make a failing
// check pass is to edit what it is compared with.
//
//   node scripts/check-baselines.mjs <base-commit>
//
// Rules:
//  1. Screenshots. If any file under tests/visual/__screenshots__/ changed, or
//     the pinned @playwright/test version changed (new browsers render
//     differently even when the images happen to match), this change must
//     append a dated row to tests/visual/BASELINE-LOG.md naming who authorised
//     it and why.
//  2. Ratchets. A count in tests/baselines/*.json may fall freely. If any
//     count rises, or a key or file appears that the base did not have (new
//     debt being recorded), this change must append a dated row to
//     tests/baselines/RATCHET-LOG.md.
//  3. Both logs are append-only: a change may not remove or rewrite a row.
//
// The comparison is tree to tree (base against HEAD), so it needs the base
// commit to be present but no shared history. If the base cannot be found the
// check fails closed.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const base = process.argv[2];
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
const tryGit = (...args) => {
  try {
    return git(...args);
  } catch {
    return null;
  }
};

if (!base) {
  console.error('check-baselines: give the base commit, for example HEAD^1 or origin/main.');
  process.exit(2);
}
if (tryGit('rev-parse', '--verify', '--quiet', `${base}^{commit}`) === null) {
  console.error(`check-baselines: base commit ${base} is not present in this clone. Fetch it first (the check fails closed).`);
  process.exit(2);
}

const top = git('rev-parse', '--show-toplevel').trim();
const site = path.relative(top, path.join(import.meta.dirname, '..')).split(path.sep).join('/');
const SHOTS = `${site}/tests/visual/__screenshots__/`;
const SHOT_LOG = `${site}/tests/visual/BASELINE-LOG.md`;
const RATCHETS = `${site}/tests/baselines/`;
const RATCHET_LOG = `${site}/tests/baselines/RATCHET-LOG.md`;
const PACKAGE = `${site}/package.json`;

const changed = git('-C', top, 'diff', '--name-only', base, 'HEAD').split('\n').filter(Boolean);
const atBase = (file) => tryGit('-C', top, 'show', `${base}:${file}`);
const atHead = (file) => tryGit('-C', top, 'show', `HEAD:${file}`);

// A log row: | 2026-12-02 | where | what | who | why |, every cell filled.
const ROW = /^\|\s*\d{4}-\d{2}-\d{2}\s*\|(?:\s*[^|\s][^|]*\|){4}\s*$/;
const DATED = /^\|\s*\d{4}-\d{2}-\d{2}\s*\|/;
// The dated rows of a log, in order, ignoring anything inside a fenced code
// block (a row quoted as an example authorises nothing).
function rows(text) {
  const out = [];
  let fenced = false;
  for (const line of (text ?? '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    else if (!fenced && DATED.test(line)) out.push(line.trimEnd());
  }
  return out;
}
// Append-only, at the end: the rows the base had must still be there, unchanged
// and in the same order, before anything new. That rules out removing a row,
// rewriting one, and slipping a new one in above the history.
function logDelta(file) {
  const before = rows(atBase(file));
  const head = atHead(file);
  const after = rows(head);
  const intact = before.every((row, index) => after[index] === row);
  const added = intact ? after.slice(before.length) : [];
  return {
    exists: head !== null,
    intact,
    added: added.filter((row) => ROW.test(row)).length,
    malformed: added.filter((row) => !ROW.test(row)).length,
  };
}

const problems = [];
const notes = [];

// 1. Screenshots and the browser version that renders them.
const shots = changed.filter((file) => file.startsWith(SHOTS));
const version = (text) => {
  try {
    return JSON.parse(text).devDependencies?.['@playwright/test'] ?? null;
  } catch {
    return null;
  }
};
const [versionBase, versionHead] = [version(atBase(PACKAGE) ?? ''), version(atHead(PACKAGE) ?? '')];
const browsersChanged = versionBase !== versionHead;
const shotLog = logDelta(SHOT_LOG);
if (!shotLog.intact) problems.push(`${SHOT_LOG} is append-only: an existing row was removed, rewritten or pushed down by a row inserted above it. New rows go at the end.`);
if (shotLog.malformed) problems.push(`${SHOT_LOG}: ${shotLog.malformed} new row(s) do not have all five cells filled (date, pull request, what, who, why).`);
if (shots.length || browsersChanged) {
  const reason = [
    shots.length ? `${shots.length} screenshot baseline(s) changed` : null,
    browsersChanged ? `@playwright/test changed from ${versionBase ?? 'absent'} to ${versionHead ?? 'absent'}` : null,
  ].filter(Boolean).join(' and ');
  if (!shotLog.exists) problems.push(`${reason}, and ${SHOT_LOG} does not exist.`);
  else if (shotLog.added === 0) problems.push(`${reason}, and ${SHOT_LOG} has no new dated row saying who authorised it and why.`);
  else notes.push(`${reason}, with ${shotLog.added} new log row(s).`);
  for (const file of shots.slice(0, 8)) notes.push(`  ${file}`);
} else {
  notes.push('no screenshot baseline changed; browser version unchanged.');
}

// 2. Ratchets.
const ratchetFiles = changed.filter((file) => file.startsWith(RATCHETS) && file.endsWith('.json'));
const raised = [];
for (const file of ratchetFiles) {
  const headText = atHead(file);
  if (headText === null) {
    raised.push(`${file}: deleted (a ratchet may not be removed without a log entry)`);
    continue;
  }
  let head, was;
  try {
    head = JSON.parse(headText);
    was = atBase(file) === null ? null : JSON.parse(atBase(file));
    const isMap = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
    if (!isMap(head) || (was !== null && !isMap(was))) throw new Error('not a JSON object of counts');
  } catch (error) {
    problems.push(`${file} is not valid JSON: ${error.message}`);
    continue;
  }
  for (const [key, value] of Object.entries(head)) {
    if (!Number.isInteger(value) || value < 0) problems.push(`${file}: ${key} is ${JSON.stringify(value)}, not a count`);
  }
  if (was === null) {
    raised.push(`${file}: new ratchet recording ${Object.keys(head).length} key(s)`);
    continue;
  }
  for (const [key, value] of Object.entries(head)) {
    if (!(key in was)) raised.push(`${file}: ${key} is new, at ${value}`);
    else if (value > was[key]) raised.push(`${file}: ${key} rose from ${was[key]} to ${value}`);
  }
}
const ratchetLog = logDelta(RATCHET_LOG);
if (!ratchetLog.intact) problems.push(`${RATCHET_LOG} is append-only: an existing row was removed, rewritten or pushed down by a row inserted above it. New rows go at the end.`);
if (ratchetLog.malformed) problems.push(`${RATCHET_LOG}: ${ratchetLog.malformed} new row(s) do not have all five cells filled (date, pull request, what, who, why).`);
if (raised.length) {
  if (!ratchetLog.exists) problems.push(`debt was recorded or raised, and ${RATCHET_LOG} does not exist.`);
  else if (ratchetLog.added === 0) problems.push(`debt was recorded or raised, and ${RATCHET_LOG} has no new dated row saying who authorised it and why.`);
  else notes.push(`${raised.length} ratchet value(s) recorded or raised, with ${ratchetLog.added} new log row(s).`);
  for (const line of raised.slice(0, 12)) (ratchetLog.added ? notes : problems).push(`  ${line}`);
  if (raised.length > 12) notes.push(`  ... and ${raised.length - 12} more`);
} else if (ratchetFiles.length) {
  notes.push(`${ratchetFiles.length} ratchet file(s) changed; every count fell or stayed.`);
} else {
  notes.push('no ratchet baseline changed.');
}

console.log(`check-baselines: ${base} -> HEAD`);
for (const note of notes) console.log(`  ${note}`);
if (problems.length) {
  console.error('check-baselines: FAILED');
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
