#!/usr/bin/env bash
# engineering/CHG31: the one place that runs a package's planned check. Usage: planned-check.sh <package-dir> <changes|releases>
# It runs the package's own `test:changes` or `test:releases` (JUnit reporter) when the package declares it and its folder holds Case files, reconciles the report with the runner's totals, groups the Cases by Change or release,
# and writes ONE result JSON (to $GITHUB_OUTPUT as `result=`) and ONE summary (to $GITHUB_STEP_SUMMARY) from one value.
# A planned row is never a gate (standard.md, item 8): PASS, FAIL and UNKNOWN exit 0; only ERROR (an incomplete or unreconciled report, exit 2, an unexplained exit) exits non-zero.
# The caller has installed and built the package as its own row does; this script only runs and judges.
set -euo pipefail
dir="${1:?usage: planned-check.sh <package-dir> <changes|releases>}"
kind="${2:?usage: planned-check.sh <package-dir> <changes|releases>}"
case "$kind" in changes | releases) ;; *) echo "planned-check.sh: kind must be changes or releases, not $kind" >&2; exit 2 ;; esac
: "${RUNNER_TEMP:=${TMPDIR:-/tmp}}"
: "${GITHUB_OUTPUT:=/dev/null}"
: "${GITHUB_STEP_SUMMARY:=/dev/null}"
package="$(basename "$dir")"
cd "$dir"
has_script=$(node -p "Boolean((require('./package.json').scripts || {})['test:$kind'])")
rc=0
# An absent scope folder is an established empty scope; a folder that exists and cannot be searched is not: the discovery is then failed, and the row is ERROR (never a manufactured PASS).
# The scope is a whole folder of the layout, never sorted by gaps or blocks. Change Cases and solution Cases are distinct: a solution Case never lives inside it.
scope_files=0; discovery=ok
if [ "$kind" = changes ]; then
  if [ -d 02-changes ] && [ -d 03-changes ]; then scope_files=$(find 02-changes 03-changes -type f -name '*.test.*' | wc -l) || discovery=failed
  else for f in 02-changes 03-changes; do [ -d "$f" ] || continue; n=$(find "$f" -type f -name '*.test.*' | wc -l) || discovery=failed; scope_files=$((scope_files + ${n:-0})); done; fi
else
  if [ -d 02-releases ]; then scope_files=$(find 02-releases -type f -name '*.test.*' | wc -l) || discovery=failed; fi
fi
planned_xml="$RUNNER_TEMP/planned.xml"
if [ "$discovery" = ok ] && [ "$has_script" = true ] && [ "$scope_files" -gt 0 ]; then npm run "test:$kind" -- --test-reporter=junit > "$planned_xml" 2> "$RUNNER_TEMP/planned.err" || rc=$?; cat "$RUNNER_TEMP/planned.err" "$planned_xml"; fi
# planned-check-begin
# The row name comes from the package: planned <package without kaal-> <kind>.
row="planned ${package#kaal-} $kind"
# The report must reconcile with the runner's own totals; anything malformed, incomplete or unexplained is ERROR, never PASS.
outcome=PASS; reason=""; rows="[]"; xml="$RUNNER_TEMP/planned.xml"
tot() { sed -n "s/^[[:space:]]*<!-- $1 \([0-9][0-9]*\) -->\$/\1/p" "$xml" | tail -n 1; }
if [ "$discovery" = failed ]; then
  outcome=ERROR; reason="the $kind scope exists but could not be searched, so its Case files are not established"
elif [ "$has_script" != true ]; then
  outcome=UNKNOWN; reason="the package declares no test:$kind, so its $kind are not reported"
elif [ "$scope_files" -eq 0 ]; then
  # The workflow itself found no Case file in this scope (no script marker is asked of a package): an established empty scope is not an error. A scope that holds files but yields no report is ERROR below.
  outcome=PASS; reason="no Case file lives in the $kind scope, so nothing ran"
elif ! grep -q '</testsuites>' "$xml" 2>/dev/null || [ -z "$(tot tests)" ] || [ -z "$(tot pass)" ] || [ -z "$(tot fail)" ] || [ -z "$(tot cancelled)" ] || [ -z "$(tot skipped)" ] || [ -z "$(tot todo)" ]; then
  outcome=ERROR; reason="the $kind run did not report completely (no closed JUnit report with every total, exit code ${rc})"
else
  # One line per Case (a testcase of the JUnit report), grouped by the folder of the Change or release in the file path the runner gives it.
  rows=$(awk '
    function tally() { t[c]++; n[c, st]++; open = 0 }
    /<testcase / {
      file = ""; if (match($0, /file="[^"]*"/)) file = substr($0, RSTART + 6, RLENGTH - 7)
      c = "other"
      if (match(file, /0[23]-changes\/[^\/]+/)) { c = substr(file, RSTART, RLENGTH); sub(/^0[23]-changes\//, "", c) }
      else if (match(file, /02-releases\/.+\//)) { c = substr(file, RSTART, RLENGTH); sub(/^02-releases\//, "", c); sub(/\/[^\/]*$/, "", c); sub(/\/(blocks|gaps)$/, "", c) }
      st = "p"; if ($0 ~ / failure="/ || $0 ~ /<failure/) st = "f"
      if ($0 ~ /<skipped type="todo"/) st = "d"; else if ($0 ~ /<skipped/) st = "s"
    if ($0 ~ /\/>[ \t]*$/ || $0 ~ /<\/testcase>/) tally(); else open = 1
      next }
    /<failure|<error/ { st = "f"; next }
    /<skipped type="todo"/ { st = "d"; next }
    /<skipped/ { st = "s"; next }
    /<\/testcase>/ { tally() }
    END { for (k in t) print k, t[k], n[k, "p"] + 0, n[k, "f"] + 0, n[k, "s"] + 0, n[k, "d"] + 0 }' "$xml" \
    | sort -V | jq -R -s -c --arg key "$([ "$kind" = releases ] && echo release || echo change)" 'split("\n") | map(select(length > 0) | split(" ") | {($key): .[0], tests: (.[1] | tonumber), pass: (.[2] | tonumber), fail: (.[3] | tonumber), skipped: (.[4] | tonumber), todo: (.[5] | tonumber)})')
  sum() { echo "$rows" | jq "map(.$1) | add // 0"; }
  if [ "$(sum tests)" != "$(tot tests)" ] || [ "$(sum pass)" != "$(tot pass)" ] || [ "$(sum fail)" != "$(( $(tot fail) + $(tot cancelled) ))" ] || [ "$(sum skipped)" != "$(tot skipped)" ] || [ "$(sum todo)" != "$(tot todo)" ]; then
    outcome=ERROR; reason="the Cases counted per entry (tests $(sum tests), pass $(sum pass), fail $(sum fail), skipped $(sum skipped), todo $(sum todo)) do not add up to the runner totals (tests $(tot tests), pass $(tot pass), fail $(tot fail) + cancelled $(tot cancelled), skipped $(tot skipped), todo $(tot todo))"
  elif [ "$rc" -eq 2 ]; then outcome=ERROR; reason="test:$kind could not tell (exit 2: discovery incomplete)"
  elif [ "$(sum fail)" -gt 0 ] && [ "$rc" -ne 1 ]; then outcome=ERROR; reason="a Case failed but the runner exited with $rc, not 1"
  elif [ "$(sum fail)" -eq 0 ] && [ "$rc" -ne 0 ]; then outcome=ERROR; reason="the runner exited with $rc although no Case failed (an unexplained exit is not a pass)"
  elif [ "$(sum fail)" -gt 0 ]; then outcome=FAIL; reason="a Case is RED (expected while it is planned)"
  elif [ "$(( $(sum skipped) + $(sum todo) ))" -gt 0 ]; then outcome=UNKNOWN; reason="a Case is skipped or TODO"
  fi
fi
# One value for both readers.
result=$(jq -nc --arg row "$row" --arg key "$kind" --arg outcome "$outcome" --arg reason "$reason" --arg head "${GITHUB_SHA_HEAD:-}" --argjson rows "$rows" \
  '{row: $row, outcome: $outcome, reason: $reason, counts: {tests: ($rows | map(.tests) | add // 0), pass: ($rows | map(.pass) | add // 0), fail: ($rows | map(.fail) | add // 0), skipped: ($rows | map(.skipped) | add // 0), todo: ($rows | map(.todo) | add // 0)}, failed: [$rows[] | select(.fail > 0) | (.change // .release)], os: "Linux", artifact: $head} + {($key): $rows}')
echo "result=$result" >> "$GITHUB_OUTPUT"
{
  echo "### $row: $outcome (Linux, head ${GITHUB_SHA_HEAD:-})"
  [ -z "$reason" ] || echo "$reason"
  if [ "$(echo "$rows" | jq length)" -gt 0 ]; then
    echo; echo "| ${kind%s} | Cases | pass | fail | skipped | TODO |"; echo "|---|---|---|---|---|---|"
    echo "$rows" | jq -r '.[] | "| " + (.change // .release) + " | " + (.tests | tostring) + " | " + (.pass | tostring) + " | " + (.fail | tostring) + " | " + (.skipped | tostring) + " | " + (.todo | tostring) + " |"'
  else echo; echo "No Case ran."; fi
} >> "$GITHUB_STEP_SUMMARY"
[ "$outcome" != ERROR ] || { echo "$outcome: $reason"; exit 1; }
# planned-check-end
