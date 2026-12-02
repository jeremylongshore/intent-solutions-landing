import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expectedRun } from '../routes';

// Before every run: throw away the last run's measurements and write down what
// this run must produce. scripts/ratchet.mjs compares the two afterwards, so a
// measurement left over from an earlier run cannot stand in for a check that
// was skipped, and a check that silently stops running is noticed.

export default function globalSetup() {
  const reports = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'reports');
  fs.rmSync(path.join(reports, 'ratchet'), { recursive: true, force: true });
  fs.mkdirSync(path.join(reports, 'ratchet'), { recursive: true });
  fs.writeFileSync(path.join(reports, 'expected.json'), JSON.stringify(expectedRun(), null, 2) + '\n');
}
