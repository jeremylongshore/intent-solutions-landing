#!/usr/bin/env bash
# Planted cases for scripts/check-baselines.mjs. Builds a throwaway repository,
# makes one change at a time, and requires the exit code each change deserves.
# Runs in the static gate, so the guard on the baselines is itself guarded.
set -euo pipefail

script="$(cd "$(dirname "$0")" && pwd)/check-baselines.mjs"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cd "$work"

git init -q -b main .
git config user.email selftest@example.invalid
git config user.name selftest
site=astro-site
mkdir -p $site/tests/visual/__screenshots__/ci/chromium $site/tests/baselines $site/scripts
cp "$script" $site/scripts/
echo a > $site/tests/visual/__screenshots__/ci/chromium/home-375.png
printf '# log\n\n| Date | PR | What | Who | Why |\n|---|---|---|---|---|\n| 2026-12-02 | #1 | first | Owner | because |\n' > $site/tests/visual/BASELINE-LOG.md
cp $site/tests/visual/BASELINE-LOG.md $site/tests/baselines/RATCHET-LOG.md
echo '{"home@375::color-contrast": 3}' > $site/tests/baselines/axe.json
echo '{"devDependencies":{"@playwright/test":"1.0.0"}}' > $site/package.json
git add -A && git commit -qm base

shot=$site/tests/visual/__screenshots__/ci/chromium/home-375.png
shotlog=$site/tests/visual/BASELINE-LOG.md
ratchet=$site/tests/baselines/axe.json
ratchetlog=$site/tests/baselines/RATCHET-LOG.md
failures=0

# expect <code> <description>: commit the working tree, run the check, undo.
expect() {
  local want="$1" what="$2" got=0
  git add -A && git commit -qm "$what"
  node $site/scripts/check-baselines.mjs HEAD^1 >/dev/null 2>&1 || got=$?
  git reset -q --hard HEAD^1
  if [ "$got" -eq "$want" ]; then
    echo "  ok   exit $got  $what"
  else
    echo "  FAIL exit $got, wanted $want  $what"
    failures=$((failures + 1))
  fi
}

echo y > README;                                                    expect 0 "an unrelated change passes"
echo b > $shot;                                                     expect 1 "a screenshot changed with no log row"
echo b > $shot; echo "some prose" >> $shotlog;                      expect 1 "a screenshot changed and the log was edited without a row"
echo b > $shot; git rm -q $shotlog;                                 expect 1 "a screenshot changed and the log was deleted"
echo b > $shot; echo "| 2026-12-03 | #2 | new hero | Owner | redesign |" >> $shotlog;  expect 0 "a screenshot changed with a dated row"
echo b > $shot; echo "| 2026-12-03 | #2 | new hero |  | redesign |" >> $shotlog;       expect 1 "a row with an empty authoriser does not count"
sed -i.bak 's/first/rewritten/' $shotlog && rm -f $shotlog.bak;     expect 1 "an existing log row was rewritten"
echo b > $shot; sed -i.bak 's/^| 2026-12-02 /| 2026-12-01 | #0 | slipped in | Owner | above the history |\n&/' $shotlog && rm -f $shotlog.bak; expect 1 "a new row inserted above the history does not authorise"
echo b > $shot; printf '\n```\n| 2026-12-03 | #2 | new hero | Owner | redesign |\n```\n' >> $shotlog; expect 1 "a row inside a code block does not authorise"
echo '{"devDependencies":{"@playwright/test":"1.1.0"}}' > $site/package.json;          expect 1 "the browser version changed with no log row"
echo '{"home@375::color-contrast": 2}' > $ratchet;                  expect 0 "a ratchet count fell"
echo '{"home@375::color-contrast": 4}' > $ratchet;                  expect 1 "a ratchet count rose with no log row"
echo '{"home@375::color-contrast": 3, "about@375::link-name": 1}' > $ratchet;          expect 1 "a new ratchet key appeared with no log row"
echo '{"home@375::color-contrast": 4}' > $ratchet; echo "| 2026-12-03 | #2 | contrast +1 | Owner | accepted for now |" >> $ratchetlog; expect 0 "a ratchet count rose with a dated row"
echo '{"home@375::color-contrast": "unknown"}' > $ratchet;          expect 1 "a ratchet value that is not a count"
git rm -q $ratchet;                                                 expect 1 "a ratchet file was deleted"

got=0
node $site/scripts/check-baselines.mjs 0000000000000000000000000000000000000000 >/dev/null 2>&1 || got=$?
if [ "$got" -eq 2 ]; then echo "  ok   exit 2  an unknown base fails closed"; else echo "  FAIL exit $got, wanted 2  an unknown base fails closed"; failures=$((failures + 1)); fi

if [ "$failures" -gt 0 ]; then
  echo "selftest-check-baselines: $failures case(s) wrong"
  exit 1
fi
echo "selftest-check-baselines: 17 cases behaved as required"
