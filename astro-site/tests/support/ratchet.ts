import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';

// A ratchet records how much of a known defect exists today and lets the count
// only fall. A check with existing debt joins CI as a ratchet, never as a
// warning: new debt fails at once, and old debt is visible in a committed file.
//
// Baselines: tests/baselines/<name>.json, one integer per key, missing key = 0.
// Each test also writes what it measured to tests/reports/ratchet/, and
// scripts/ratchet.mjs compares the two after the run: it fails when a baseline
// is looser than reality and, with --update, lowers baselines (never raises).

const here = path.dirname(fileURLToPath(import.meta.url));
const BASELINES = path.join(here, '..', 'baselines');
const MEASURED = path.join(here, '..', 'reports', 'ratchet');

export function ratchet(name: string, cell: string, measured: Record<string, number>, detail: string[] = []) {
  const file = path.join(BASELINES, `${name}.json`);
  const baseline: Record<string, number> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  fs.mkdirSync(path.join(MEASURED, name), { recursive: true });
  fs.writeFileSync(
    path.join(MEASURED, name, `${cell.replace(/[^a-z0-9@._-]+/gi, '_')}.json`),
    JSON.stringify({ cell, measured, detail }, null, 2) + '\n',
  );
  const over = Object.entries(measured)
    .filter(([key, value]) => value > (baseline[key] ?? 0))
    .map(([key, value]) => `${key}: measured ${value}, baseline ${baseline[key] ?? 0}`);
  expect(over, `${name} ratchet exceeded.\n${detail.join('\n')}`).toEqual([]);
}
