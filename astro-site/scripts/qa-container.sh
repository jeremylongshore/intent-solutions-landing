#!/usr/bin/env bash
# Run a command inside the pinned Playwright container, from astro-site/.
#
# The image carries Chromium, Firefox and WebKit at exactly the version of
# @playwright/test in package.json, with one fixed font stack. Screenshots are
# only comparable when they come from it, on a laptop or in CI, so every
# browser check goes through here.
#
#   scripts/qa-container.sh <command> [args...]
#
# Runs as the calling user, so reports and snapshots are not left owned by
# root, and on the host network, so a preview started on either side is
# reachable from the other.
set -euo pipefail

cd "$(dirname "$0")/.."

version="$(node -p "require('./node_modules/@playwright/test/package.json').version")"
image="mcr.microsoft.com/playwright:v${version}-noble"

exec docker run --rm --init --ipc=host --network host \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI="${CI:-}" \
  -e BASE_URL="${BASE_URL:-}" \
  -e VISUAL_MATRIX="${VISUAL_MATRIX:-}" \
  -e VISUAL_STRICT="${VISUAL_STRICT:-}" \
  -e RECORD_FONTS="${RECORD_FONTS:-}" \
  -e PLAYWRIGHT_PORT="${PLAYWRIGHT_PORT:-4382}" \
  -v "$PWD/..":/repo \
  -w /repo/astro-site \
  "$image" \
  "$@"
