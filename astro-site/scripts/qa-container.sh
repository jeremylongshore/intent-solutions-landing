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

# The image is pinned twice: by the tag, which must equal the installed
# @playwright/test version, and by digest, so the tag cannot be re-pointed at
# different browsers. Upgrading Playwright means changing both lines below and
# package.json together, and it is a screenshot baseline change (TESTING.md).
pinned_version="1.65.1"
pinned_digest="sha256:1507cbfc550a63a6b7396791ca4f00df17beb56342d2447b3f106c306f525579"

# Read from package.json, where the version is pinned exactly, so this also
# works before node_modules exists (scripts/qa-container.sh npm ci).
version="$(node -p "require('./package.json').devDependencies['@playwright/test']")"
if [ "$version" != "$pinned_version" ]; then
  echo "qa-container: package.json pins @playwright/test at $version but the pinned image is for $pinned_version." >&2
  echo "Update pinned_version and pinned_digest in scripts/qa-container.sh with the upgrade." >&2
  exit 2
fi
image="mcr.microsoft.com/playwright:v${pinned_version}-noble@${pinned_digest}"

# linux/amd64 only: baselines rendered on another architecture are not
# comparable, and node_modules installed on macOS or Windows holds native
# packages this container cannot run. On those hosts, install inside it first:
#   scripts/qa-container.sh npm ci
exec docker run --rm --init --ipc=host --network host --platform linux/amd64 \
  --user "$(id -u):$(id -g)" \
  -e HOME=/tmp \
  -e CI="${CI:-}" \
  -e BASE_URL="${BASE_URL:-}" \
  -e VISUAL_MATRIX="${VISUAL_MATRIX:-}" \
  -e VISUAL_STRICT="${VISUAL_STRICT:-}" \
  -e A11Y_RELEASE="${A11Y_RELEASE:-}" \
  -e RECORD_FONTS="${RECORD_FONTS:-}" \
  -e PLAYWRIGHT_PORT="${PLAYWRIGHT_PORT:-4382}" \
  -v "$PWD/..":/repo \
  -w /repo/astro-site \
  "$image" \
  "$@"
