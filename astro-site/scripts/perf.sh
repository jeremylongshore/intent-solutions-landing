#!/usr/bin/env bash
# Lighthouse CI against the built site: three runs per page, median asserted
# against lighthouserc.json. Runs in the same pinned container as the browser
# checks, with the container's Chromium, so the browser version is fixed.
#
# Lighthouse CI lives in tests/perf (its own package and lockfile) so the
# production build never installs it.
#
# Unlike the browser checks, Lighthouse loads the page as a visitor would: it
# makes the live requests to Google Fonts and the analytics host, so page
# weight and timings include their responses.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f dist/index.html ]; then
  echo "perf: dist/ is missing. Run: npm run build" >&2
  exit 2
fi
# Reinstall when the lockfile is newer than the last install, so a changed pin
# is never measured with the old tool.
if [ ! -x tests/perf/node_modules/.bin/lhci ] || [ tests/perf/package-lock.json -nt tests/perf/node_modules/.package-lock.json ]; then
  npm ci --prefix tests/perf --no-audit --no-fund
fi

exec scripts/qa-container.sh bash -c '
  export CHROME_PATH="$(node -e "console.log(require(\"@playwright/test\").chromium.executablePath())")"
  rm -rf .lighthouseci
  # A run whose reports could not be written is a failed run, not a quiet one.
  exec tests/perf/node_modules/.bin/lhci autorun --config=lighthouserc.json --failOnUploadFailure "$@"
' -- "$@"
