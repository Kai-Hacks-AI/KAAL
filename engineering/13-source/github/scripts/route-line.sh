#!/usr/bin/env bash
# One line from the RELEASES route command (CHG41). Owned by Engineering, beside pick-line.sh.
#   route-line.sh [--sync] <main-checkout> <from-branch> <into-branch> <changed-paths-file>
#   --no-change (CHG56): with --sync, the caller computed the changed paths from Git successfully and found the head tree equal to the base tree; the row is then SKIPPED with that reason, never PASS, and RELEASES is not asked. An empty list alone is never skipped.
#   A branch under kaal/ must be exactly kaal/<capability>/<name> (CHG56, a prototype of CHG54 BLK3; retired when RELEASES owns exact segment matching): anything else FAILs before RELEASES is asked.
#   --sync (CHG49): the caller established from Git that the head is a SYNC, main reconciled into its target (sync-fact.sh: identity only; a resolution is reported by the caller and judged when the collector is promoted); it is passed on to the command, which owns the verdict.
# Runs `kaal-releases route` from the main checkout, never from the delivery, and prints one line, verdict first:
#   route: PASS (<n> paths, <m> governed)                      exit 0
#   route: FAIL (<path>: <reason>; ...) → skill kaal-releases   exit 1
#   route: UNKNOWN (<why>)                                      exit 1
#   route: ERROR (<why>)                                        exit 1
# The verdict is the package's; this script only states it. UNKNOWN stays distinct from FAIL and is never PASS. The Skill pointer guides and authorizes no remediation.
set -u
# One value for both readers (CHG26 items 6 and 7): the line goes to the job summary, the same verdict goes to the job output `result` as JSON.
emit() { # <outcome> <line> <reason> <paths> <governed> <failed-json>
  local result
  result=$(jq -nc --arg outcome "$1" --arg reason "$3" --argjson paths "${4:-0}" --argjson governed "${5:-0}" --argjson failed "${6:-[]}" --argjson routes "${route_groups:-[]}" --argjson ungov "${ungov_n:-0}" --arg head "${GITHUB_SHA_HEAD:-${GITHUB_SHA:-}}" \
    '{row: "route", outcome: $outcome, reason: $reason, counts: {paths: $paths, governed: $governed}, failed: $failed, routes: $routes, ungoverned: $ungov, os: "Linux", artifact: $head}')
  echo "$2"
  [ -z "${GITHUB_OUTPUT:-}" ] || echo "result=$result" >> "$GITHUB_OUTPUT"
  [ -z "${GITHUB_STEP_SUMMARY:-}" ] || { echo "### $2"; [ -z "${summary_md:-}" ] || printf '\n%s\n' "$summary_md"; } >> "$GITHUB_STEP_SUMMARY"
}
# explain <result-json> (CHG55): states the routes, the split and where to start governing. It explains and never decides: the verdict and the exit stay the package's.
explain() {
  local out="$1" route n steps folder k nr
  printf '%s' "$out" | jq -r '(.detail.paths // [])[] | "\(.path) | \(if .config == null then "ungoverned" else (.route | map(join(" -> ")) | join(" | ")) end) | \(.verdict)"' >&2 2>/dev/null
  route_groups=$(printf '%s' "$out" | jq -c '(.detail.routes // []) as $stated | [(.detail.paths // [])[] | select(.config != null)] | map(. + {key: (.route | map(join(" -> ")) | unique)}) | group_by(.key) | map({route: ((.[0].key | join(" | ")) as $own | ([$stated[] | select((split(" | ") | unique) == ($own | split(" | ") | unique))] | first) // $own), steps: ([.[0].route[] | .[1:-1][]] | unique), paths: length})')
  ungov_n=$(printf '%s' "$out" | jq '[(.detail.paths // [])[] | select(.config == null)] | length')
  summary_md="| route | paths |"$'\n'"|---|---|"
  while IFS=$'\t' read -r route n; do summary_md+=$'\n'"| ${route//|/\\|} | $n |"; done < <(printf '%s' "$route_groups" | jq -r '.[] | [.route, .paths] | @tsv')
  [ "$ungov_n" = 0 ] || summary_md+=$'\n'"| ungoverned | $ungov_n |"
  if [ "$(printf '%s' "$out" | jq -r '.outcome')" = FAIL ]; then
    nr=$(printf '%s' "$route_groups" | jq 'length')
    if [ "$nr" -ge 2 ]; then
      summary_md+=$'\n\n'"Split this delivery: one pull request per route."
      while IFS=$'\t' read -r route n steps; do summary_md+=$'\n'"- $route: $n path$([ "$n" = 1 ] || echo s), branch \`$steps\`"; done < <(printf '%s' "$route_groups" | jq -r '.[] | [.route, .paths, (.steps | join(", "))] | @tsv')
    elif [ "$nr" = 1 ]; then
      steps=$(printf '%s' "$route_groups" | jq -r '.[0].steps | join(", ")')
      [ -z "$steps" ] || summary_md+=$'\n\n'"This delivery belongs on a branch matching \`$steps\`."
    fi
  fi
  if [ "$ungov_n" != 0 ]; then
    summary_md+=$'\n'
    while IFS=$'\t' read -r folder k; do
      summary_md+=$'\n'"start governing: add $([ "$folder" = . ] || echo "$folder/").kaal/config/release.conf ($k path$([ "$k" = 1 ] || echo s))"
    done < <(printf '%s' "$out" | jq -r '[(.detail.paths // [])[] | select(.config == null) | .path | (if contains("/") then split("/")[0] else "." end)] | group_by(.) | .[] | [.[0], length] | @tsv')
  fi
}
# say <line> <exit> [outcome] [reason] [paths] [governed] [failed-json]
say() {
  local outcome="${3:-}"
  [ -n "$outcome" ] || outcome=$(printf '%s' "$1" | sed -n 's/^route: \([A-Z]*\).*/\1/p')
  emit "${outcome:-ERROR}" "$1" "${4:-${1#route: }}" "${5:-0}" "${6:-0}" "${7:-[]}"
  [ "$2" = 0 ] && exit 0; exit 1
}
if [ "${1:-}" = "--stated" ]; then say "${2:-route: ERROR (no verdict was stated)}" 1; fi
sync=(); if [ "${1:-}" = "--sync" ]; then sync=(--sync); shift; fi
nochange=0; if [ "${1:-}" = "--no-change" ]; then nochange=1; shift; fi
root="${1:-}"; from="${2:-}"; into="${3:-}"; list="${4:-}"
[ -n "$root" ] && [ -n "$from" ] && [ -n "$into" ] && [ -n "$list" ] || say "route: ERROR (usage: route-line.sh [--sync] <main-checkout> <from> <into> <changed-paths-file>)" 1
# CHG60: the name rule is off unless the main checkout's switch file says `collector-names = exact`. No file, no key and `off` mean off; any other value, or a file that cannot be read, is an ERROR (nothing is applied silently).
names=off; switch="$root/.github/.kaal/config/collector-names.conf"
if [ -e "$switch" ]; then
  [ -f "$switch" ] && [ -r "$switch" ] || say "route: ERROR (collector-names: the switch file cannot be read) → skill kaal-releases" 1 ERROR "collector-names: the switch file cannot be read"
  line=$(sed -n 's/#.*//; s/^[[:space:]]*collector-names[[:space:]]*=[[:space:]]*\(.*[^[:space:]]\)[[:space:]]*$/\1/p; s/^[[:space:]]*collector-names[[:space:]]*=[[:space:]]*$/@EMPTY@/p' "$switch" | tail -1)
  case "$line" in ""|off) names=off ;; exact) names=exact ;; @EMPTY@) say "route: ERROR (collector-names:  is neither exact nor off) → skill kaal-releases" 1 ERROR "collector-names: an empty value is neither exact nor off" ;; *) say "route: ERROR (collector-names: $line is neither exact nor off) → skill kaal-releases" 1 ERROR "collector-names: $line is neither exact nor off" ;; esac
fi
for b in "$from" "$into"; do
  [ "$names" = exact ] || break
  case "$b" in kaal/*) [[ "$b" =~ ^kaal/[^/]+/[^/]+$ ]] || say "route: FAIL ($b: a collector is named exactly kaal/<capability>/<name>) → skill kaal-releases" 1 FAIL "$b: a collector is named exactly kaal/<capability>/<name>" ;; esac
done
tool="$root/packages/kaal-releases/13-source/skills/kaal-releases/scripts/kaal-releases.ts"
[ -f "$tool" ] || say "route: UNKNOWN (the RELEASES command is not in the main checkout $root)" 1
[ -f "$list" ] || say "route: UNKNOWN (no list of changed paths)" 1
paths=(); while IFS= read -r p; do [ -n "$p" ] && paths+=("$p"); done < "$list"
if [ "$nochange" = 1 ]; then
  [ "${#sync[@]}" -gt 0 ] && [ "${#paths[@]}" -eq 0 ] || say "route: ERROR (--no-change needs --sync and an empty list of changed paths)" 1
  say "route: SKIPPED (a proven SYNC that changes nothing: the head tree equals the base tree, so there is nothing to route)" 0 SKIPPED
fi
out=$(node --experimental-strip-types "$tool" route --root "$root" --from "$from" --into "$into" "${sync[@]+"${sync[@]}"}" "${paths[@]+"${paths[@]}"}" 2>/dev/null) && code=0 || code=$?
outcome=$(printf '%s' "$out" | jq -r 'if type == "object" and (.outcome | type) == "string" then .outcome else empty end' 2>/dev/null) || outcome=""
[ -n "$outcome" ] || say "route: UNKNOWN (no readable result, the command exited $code)" 1
why=$(printf '%s' "$out" | jq -r '[(.diagnostics // [])[] | .message] | join("; ")')
case "$outcome" in
  PASS)
    [ "$code" = 0 ] || say "route: UNKNOWN (the command exited $code on a PASS)" 1
    explain "$out"
    n=$(printf '%s' "$out" | jq '(.detail.paths // []) | length'); m=$(printf '%s' "$out" | jq '[(.detail.paths // [])[] | select(.verdict == "fits")] | length')
    say "route: PASS ($n path$([ "$n" = 1 ] || echo s), $m governed)" 0 PASS "" "$n" "$m" ;;
  FAIL)
    explain "$out"
    bad=$(printf '%s' "$out" | jq -c '[(.detail.paths // [])[] | select(.verdict == "refused") | .path] | map(select(type == "string"))' 2>/dev/null) || bad="[]"
    say "route: FAIL (${why:-no reason given}) → skill kaal-releases" 1 FAIL "${why:-no reason given}" 0 0 "$bad" ;;
  UNKNOWN) say "route: UNKNOWN (${why:-no reason given})" 1 ;;
  *) say "route: ERROR (${why:-the command reported $outcome})" 1 ;;
esac
