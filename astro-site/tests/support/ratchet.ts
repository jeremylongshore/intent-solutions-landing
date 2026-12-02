import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from '@playwright/test';

// A ratchet records how much of a known defect exists today and lets the count
// only fall. A check with existing debt joins CI as a ratchet, never as a
// warning: new debt fails at once, and old debt is visible in a committed file.
//
// Baselines: tests/baselines/<name>.json, one whole number per key, missing
// key = 0. Each test also writes what it measured to tests/reports/ratchet/,
// and scripts/ratchet.mjs checks the run afterwards: every expected cell was
// measured, no baseline is looser than reality, and, with --update, baselines
// are lowered (never raised).

const here = path.dirname(fileURLToPath(import.meta.url));
const BASELINES = path.join(here, '..', 'baselines');
const MEASURED = path.join(here, '..', 'reports', 'ratchet');

/**
 * @param examined how many things the check looked at (elements, tap targets,
 *   tab stops, pixels, rules). A check that looked at nothing has not found
 *   "no defects"; it has not run, and the run is rejected.
 */
export function ratchet(name: string, cell: string, measured: Record<string, number>, detail: string[], examined: number) {
  const file = path.join(BASELINES, `${name}.json`);
  const baseline: Record<string, number> = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  // A baseline or measurement that is not a whole, non-negative number would
  // make every comparison below false, and the test would pass on nonsense.
  const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0;
  expect(baseline !== null && typeof baseline === 'object' && !Array.isArray(baseline), `${name}: the baseline file is not a JSON object`).toBe(true);
  expect(Number.isInteger(examined) && examined > 0, `${name} ${cell}: the check examined ${examined} things, so it did not run`).toBe(true);
  for (const [key, value] of [...Object.entries(baseline), ...Object.entries(measured)]) {
    expect(isCount(value), `${name}: ${key} is ${JSON.stringify(value)}, not a count`).toBe(true);
  }
  for (const key of Object.keys(measured)) {
    expect(key.startsWith(`${cell}::`), `${name}: key ${key} does not belong to cell ${cell}`).toBe(true);
  }
  fs.mkdirSync(path.join(MEASURED, name), { recursive: true });
  fs.writeFileSync(
    path.join(MEASURED, name, `${cell.replace(/[^a-z0-9@._-]+/gi, '_')}.json`),
    JSON.stringify({ cell, examined, measured, detail }, null, 2) + '\n',
  );
  const over = Object.entries(measured)
    .filter(([key, value]) => value > (baseline[key] ?? 0))
    .map(([key, value]) => `${key}: measured ${value}, baseline ${baseline[key] ?? 0}`);
  expect(over, `${name} ratchet exceeded.\n${detail.join('\n')}`).toEqual([]);
}
