#!/usr/bin/env bash
# Lighthouse CI against the built site: three runs per page, median asserted
# against lighthouserc.json. Runs in the same pinned container as the browser
# checks, with the container's Chromium, so the browser version is fixed.
#
# Lighthouse CI lives in tests/perf (its own package and lockfile) so the
# production build never installs it.
#
# Unlike the browser checks, Lighthouse loads the page as a visitor would: it
# makes the live request to the analytics host, so page weight and timings
# include its response. Fonts are served by the site itself.
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f dist/index.html ]; then
  echo "perf: dist/ is missing. Run: npm run build" >&2
  exit 2
fi
# Reinstall whenever the lockfile's content differs from the one last installed,
# so a changed pin is never measured with the old tool.
lock_hash="$(sha256sum tests/perf/package-lock.json | cut -d' ' -f1)"
if [ ! -x tests/perf/node_modules/.bin/lhci ] || [ "$(cat tests/perf/node_modules/.lock-hash 2>/dev/null)" != "$lock_hash" ]; then
  npm ci --prefix tests/perf --no-audit --no-fund
  echo "$lock_hash" > tests/perf/node_modules/.lock-hash
fi

exec scripts/qa-container.sh bash -c '
  export CHROME_PATH="$(node -e "console.log(require(\"@playwright/test\").chromium.executablePath())")"
  rm -rf .lighthouseci
  # A run whose reports could not be written is a failed run, not a quiet one.
  exec tests/perf/node_modules/.bin/lhci autorun --config=lighthouserc.json --failOnUploadFailure "$@"
' -- "$@"
