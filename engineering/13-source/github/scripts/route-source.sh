#!/usr/bin/env bash
# The source and the target of the one pull request behind a merge queue branch (CHG41). Owned by Engineering, beside route-line.sh.
#   route-source.sh <queue-branch> <group-base> <group-head>      (run in a checkout that holds both revisions)
# Prints `<from> <into>` and exits 0. Every governed path must be attributed to one pull request without ambiguity: a group that holds anything but exactly one
# pull request (first-parent commits between its base and its head; a squash or a merge is one per pull request), a name without a pull request number, or a pull request
# that cannot be read prints `route: UNKNOWN (...)` and exits 1. It never guesses a source from the last pull request of a group.
set -u
ref="${1:-}"; base="${2:-}"; head="${3:-}"
unknown() { echo "route: UNKNOWN ($1)"; exit 1; }
[ -n "$ref" ] && [ -n "$base" ] && [ -n "$head" ] || unknown "usage: route-source.sh <queue-branch> <group-base> <group-head>"
ref="${ref#refs/heads/}"
[[ "$ref" =~ ^gh-readonly-queue/[^/]+(/[^/]+)*/pr-([0-9]+)-[0-9a-f]+$ ]] || unknown "the merge group branch $ref does not carry a pull request number"
number="${BASH_REMATCH[2]}"
count=$(git rev-list --first-parent --count "$base..$head" 2>/dev/null) || unknown "the group between $base and $head cannot be read"
[ "$count" = 1 ] || unknown "the merge group carries $count pull requests, so a governed path cannot be attributed to one"
answer=$(gh api "repos/${GITHUB_REPOSITORY:-}/pulls/$number" --jq '.head.ref + " " + .base.ref' 2>/dev/null) || unknown "pull request #$number cannot be read"
[[ "$answer" =~ ^[^[:space:]]+\ [^[:space:]]+$ ]] || unknown "pull request #$number answered without a head and a base branch"
echo "$answer"
