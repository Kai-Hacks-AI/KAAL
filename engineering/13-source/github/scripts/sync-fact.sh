#!/usr/bin/env bash
# Is the head a pure SYNC? (CHG49) Owned by Engineering, beside route-line.sh. Established from Git alone.
#   sync-fact.sh <base> <head> <main>      (run in a checkout that holds all three revisions)
#   sync                          exit 0   the head has two parents, the first is the base tip, the second is main's tip or an ancestor of it,
#                                          and the head tree is exactly the conflict-free merge of its parents (nothing hand-resolved, nothing added)
#   not-sync (<why>)              exit 1   Git answered no (not a two-parent merge of the base and main, a conflict, or anything hand-added)
#   UNKNOWN (<why>)               exit 2   a revision cannot be read or a Git command fails: never a yes, never a no
set -u
base="${1:-}"; head="${2:-}"; main="${3:-}"
unknown() { echo "UNKNOWN ($1)"; exit 2; }
no() { echo "not-sync ($1)"; exit 1; }
[ -n "$base" ] && [ -n "$head" ] && [ -n "$main" ] || unknown "usage: sync-fact.sh <base> <head> <main>"
for r in "$base" "$head" "$main"; do git rev-parse --verify -q "$r^{commit}" > /dev/null 2>&1 || unknown "the revision $r cannot be read"; done
base=$(git rev-parse "$base^{commit}"); head=$(git rev-parse "$head^{commit}"); main=$(git rev-parse "$main^{commit}")
read -r -a parents <<< "$(git rev-list --parents -n 1 "$head" | cut -d' ' -f2-)"
[ "${#parents[@]}" = 2 ] || no "the head has ${#parents[@]} parent(s), a SYNC has two"
[ "${parents[0]}" = "$base" ] || no "the first parent is not the base tip"
# Git answers "no" with exit 1; any other exit is a Git failure, which establishes nothing (UNKNOWN, never a no).
for p in "${parents[@]}"; do git rev-parse --verify -q "$p^{commit}" > /dev/null 2>&1 || unknown "the parent $p cannot be read"; done
git merge-base --is-ancestor "${parents[1]}" "$main" 2> /dev/null; code=$?
[ "$code" = 0 ] || [ "$code" = 1 ] || unknown "git merge-base failed (exit $code)"
[ "$code" = 0 ] || no "the second parent is not part of main"
merged=$(git merge-tree --write-tree "${parents[0]}" "${parents[1]}" 2> /dev/null); code=$?
[ "$code" = 0 ] || [ "$code" = 1 ] || unknown "git merge-tree failed (exit $code)"
[ "$code" = 0 ] || no "the two parents do not merge without a conflict"
[ "$merged" = "$(git rev-parse "$head^{tree}")" ] || no "the head holds more than the merge of its parents"
echo sync
