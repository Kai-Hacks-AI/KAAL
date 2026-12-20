#!/usr/bin/env bash
# Is the head a SYNC (main reconciled into its target)? (CHG49) Owned by Engineering, beside route-line.sh. Established from Git alone.
#   sync-fact.sh <base> <head> <main>      (run in a checkout that holds all three revisions)
#   sync                          exit 0   identity: the head has two parents, the first is the base tip, the second is main's tip or an ancestor of it
#                                          (conflicts and hand resolution do not change identity), then a second line, purity (information, never a verdict):
#                                          `pure` (the head tree is the conflict-free merge of its parents) or `resolved (<paths>)` (anything else)
#   not-sync (<why>)              exit 1   Git answered no to the identity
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
# Purity is information, never a verdict: the head tree against the merge of its parents (on a conflict, Git writes the tree with the conflicts marked, still on the first line).
out=$(git merge-tree --write-tree "${parents[0]}" "${parents[1]}" 2> /dev/null); code=$?
[ "$code" = 0 ] || [ "$code" = 1 ] || unknown "git merge-tree failed (exit $code)"
merged=$(printf '%s\n' "$out" | head -n 1)
paths=$(git diff --name-only "$merged" "$head^{tree}" 2> /dev/null) || unknown "the resolution could not be compared"
echo sync
if [ "$code" = 0 ] && [ -z "$paths" ]; then echo pure; else echo "resolved ($(printf '%s\n' "$paths" | paste -sd, -))"; fi
