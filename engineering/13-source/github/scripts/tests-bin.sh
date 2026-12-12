#!/usr/bin/env bash
# The one place the KAAL workflows reach the TESTS command (engineering/CHG51). Owned by Engineering.
#   tests-bin.sh [<root>]   print the absolute path of the file the `bin` entry `kaal-tests` of <root>/packages/kaal-tests/package.json declares
# Exit 2 (UNKNOWN) when there is no package.json, no such `bin` entry, or the declared file does not exist. No fallback to a source path, no forwarder.
set -u
root="${1:-${KAAL_REPO_ROOT:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}}"
pkg="$root/packages/kaal-tests"
unknown() { echo "UNKNOWN ($1)"; exit 2; }
[ -f "$pkg/package.json" ] || unknown "no packages/kaal-tests/package.json under $root"
rel=$(node -e 'try{const p=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const b=p.bin;const v=typeof b==="string"?b:b&&b["kaal-tests"];if(typeof v==="string"&&v)process.stdout.write(v)}catch{}' "$pkg/package.json") || unknown "package.json is unreadable"
[ -n "$rel" ] || unknown "package.json declares no bin entry kaal-tests"
file=$(cd "$pkg" && node -e 'process.stdout.write(require("path").resolve(process.argv[1]))' "$rel")
[ -f "$file" ] || unknown "the declared bin $rel does not exist"
echo "$file"
