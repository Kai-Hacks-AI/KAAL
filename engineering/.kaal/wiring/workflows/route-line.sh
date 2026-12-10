#!/usr/bin/env bash
# One line from the RELEASES route command (CHG41). Owned by Engineering, beside pick-line.sh.
#   route-line.sh <main-checkout> <from-branch> <into-branch> <changed-paths-file>
# Runs `kaal-releases route` from the main checkout, never from the delivery, and prints one line, verdict first:
#   route: PASS (<n> paths, <m> governed)                      exit 0
#   route: FAIL (<path>: <reason>; ...) → skill kaal-releases   exit 1
#   route: UNKNOWN (<why>)                                      exit 1
#   route: ERROR (<why>)                                        exit 1
# The verdict is the package's; this script only states it. UNKNOWN stays distinct from FAIL and is never PASS. The Skill pointer guides and authorizes no remediation.
set -u
root="${1:-}"; from="${2:-}"; into="${3:-}"; list="${4:-}"
say() { echo "$1"; [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "### $1" >> "$GITHUB_STEP_SUMMARY"; [ "$2" = 0 ] && exit 0; exit 1; }
[ -n "$root" ] && [ -n "$from" ] && [ -n "$into" ] && [ -n "$list" ] || say "route: ERROR (usage: route-line.sh <main-checkout> <from> <into> <changed-paths-file>)" 1
tool="$root/packages/kaal-releases/13-source/skills/kaal-releases/scripts/kaal-releases.ts"
[ -f "$tool" ] || say "route: UNKNOWN (the RELEASES command is not in the main checkout $root)" 1
[ -f "$list" ] || say "route: UNKNOWN (no list of changed paths)" 1
paths=(); while IFS= read -r p; do [ -n "$p" ] && paths+=("$p"); done < "$list"
out=$(node --experimental-strip-types "$tool" route --root "$root" --from "$from" --into "$into" "${paths[@]+"${paths[@]}"}" 2>/dev/null) && code=0 || code=$?
outcome=$(printf '%s' "$out" | jq -r 'if type == "object" and (.outcome | type) == "string" then .outcome else empty end' 2>/dev/null) || outcome=""
[ -n "$outcome" ] || say "route: UNKNOWN (no readable result, the command exited $code)" 1
why=$(printf '%s' "$out" | jq -r '[(.diagnostics // [])[] | .message] | join("; ")')
case "$outcome" in
  PASS)
    [ "$code" = 0 ] || say "route: UNKNOWN (the command exited $code on a PASS)" 1
    n=$(printf '%s' "$out" | jq '(.detail.paths // []) | length'); m=$(printf '%s' "$out" | jq '[(.detail.paths // [])[] | select(.verdict == "fits")] | length')
    say "route: PASS ($n path$([ "$n" = 1 ] || echo s), $m governed)" 0 ;;
  FAIL) say "route: FAIL (${why:-no reason given}) → skill kaal-releases" 1 ;;
  UNKNOWN) say "route: UNKNOWN (${why:-no reason given})" 1 ;;
  *) say "route: ERROR (${why:-the command reported $outcome})" 1 ;;
esac
