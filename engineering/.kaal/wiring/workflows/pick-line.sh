#!/usr/bin/env bash
# One line from a Pick result (CHG34). Owned by Engineering, beside standard.md.
#   pick-line.sh <package> <pick.json> [<pick exit status>]
# Prints `Pick <package>: ready-to-pack` and exits 0 when Pick found nothing to fix.
# Otherwise prints `Pick <package>: <verdict> (<finding>; <finding>) → skill kaal-packages` and exits 1.
# A missing or unreadable result is UNKNOWN, never ready; so is a ready result of a Pick that exited unsuccessfully (fail-closed: the two disagree). The Skill pointer guides investigation and authorizes no remediation.
set -u
pkg="${1:-}"; file="${2:-}"; code="${3:-0}"
[ -n "$pkg" ] || { echo "usage: pick-line.sh <package> <pick.json>" >&2; exit 3; }
skill="skill kaal-packages"
unknown() { echo "Pick $pkg: UNKNOWN (no readable result) → $skill"; exit 1; }
[ -f "$file" ] || unknown
verdict=$(jq -r 'if type == "object" and (.verdict | type) == "string" then .verdict else empty end' "$file" 2>/dev/null) || unknown
[ -n "$verdict" ] || unknown
findings=$(jq -r '[(.findings // [])[] | if type == "string" then . else (.message // tostring) end] | join("; ")' "$file" 2>/dev/null) || unknown
if [ "$verdict" = ready-to-pack ] && [ -z "$findings" ] && [ "$code" != 0 ]; then echo "Pick $pkg: UNKNOWN (Pick exited $code) → $skill"; exit 1; fi
if [ "$verdict" = ready-to-pack ] && [ -z "$findings" ]; then echo "Pick $pkg: ready-to-pack"; exit 0; fi
echo "Pick $pkg: $verdict${findings:+ ($findings)} → $skill"; exit 1
