#!/usr/bin/env bash
# Worked example, DEFECTIVE step (the same step with the jq slip: a parenthesis that is never closed): a small decision step in the shape of a publishing guard.
# It reads an authorization (the environment this example fakes), decides, and writes a decision to the
# step output only when it PASSES. Exit 0 PASS, 1 FAIL (the evidence says no), 2 UNKNOWN (nothing to judge), 3 ERROR (the step itself could not run). Needs bash and jq only.
set -u

if [ -z "${AUTHORIZATION:-}" ] || [ ! -f "$AUTHORIZATION" ]; then
  echo "UNKNOWN: no authorization to judge"
  exit 2
fi
if ! jq -e . "$AUTHORIZATION" > /dev/null 2>&1; then
  echo "UNKNOWN: the authorization is not readable JSON"
  exit 2
fi

package=$(jq -r '.package // empty' "$AUTHORIZATION")
version=$(jq -r '.version // empty' "$AUTHORIZATION")
tag=$(jq -r '.distTag // empty' "$AUTHORIZATION")

[ -n "$package" ] || { echo "FAIL: the authorization names no package"; exit 1; }
[ -n "$version" ] || { echo "FAIL: the authorization names no version"; exit 1; }
[ -n "$tag" ] || { echo "FAIL: the authorization names no dist-tag"; exit 1; }

decision=$(jq -nc --arg p "$package" --arg v "$version" --arg t "$tag" \
  '{package: $p, version: $v, distTag: ($t, rows: [{name: "stage", runs: true}]}') || { echo "ERROR: the decision could not be built"; exit 3; }

echo "decision=$decision" >> "$GITHUB_OUTPUT"
echo "PASS: $package@$version under $tag"
