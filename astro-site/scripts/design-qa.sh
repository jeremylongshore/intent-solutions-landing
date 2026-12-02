#!/usr/bin/env bash
# Run the browser checks (journeys, console errors, overflow, tap targets,
# focus, axe, screenshots) inside the pinned Playwright container.
#
#   scripts/design-qa.sh                      whole suite
#   scripts/design-qa.sh tests/visual         one folder
#   scripts/design-qa.sh tests/visual --update-snapshots=all
#       regenerate baselines. Needs a BASELINE-LOG.md entry; see tests/TESTING.md.
#
# Requires a built site (npm run build) and Docker.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f dist/index.html ]; then
  echo "design-qa: dist/ is missing. Run: npm run build" >&2
  exit 2
fi

exec scripts/qa-container.sh npx playwright test "$@"
