#!/usr/bin/env bash
# The one place the KAAL workflows reach the TESTS command (engineering/CHG51). Owned by Engineering.
#   tests-bin.sh [<root>]   print the absolute path of the file the `bin` entry `kaal-tests` of <root>/packages/kaal-tests/package.json declares
# A package that declares a build (scripts.build) is first picked by PACKAGES (packages-tool.sh pick), and the bin is read against the Pick output (its dist).
# Exit 2 (UNKNOWN) when there is no package.json, no such `bin` entry, or the declared file does not exist. No fallback to a source path, no forwarder.
set -u
root="${1:-${KAAL_REPO_ROOT:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}}"
pkg="$root/packages/kaal-tests"
unknown() { echo "UNKNOWN ($1)"; exit 2; }
[ -f "$pkg/package.json" ] || unknown "no packages/kaal-tests/package.json under $root"
rel=$(node -e 'try{const p=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const b=p.bin;const v=typeof b==="string"?b:b&&b["kaal-tests"];if(typeof v==="string"&&v)process.stdout.write(v)}catch{}' "$pkg/package.json") || unknown "package.json is unreadable"
[ -n "$rel" ] || unknown "package.json declares no bin entry kaal-tests"
base="$pkg"
if node -e 'try{const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).scripts;process.exit(s&&typeof s.build==="string"&&s.build?0:1)}catch{process.exit(1)}' "$pkg/package.json"; then
  here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  picked=$(KAAL_REPO_ROOT="$root" bash "$here/packages-tool.sh" pick "$pkg" 2>/dev/null) || unknown "the package declares a build and its Pick failed"
  base=$(printf '%s' "$picked" | node -e 'try{const r=JSON.parse(require("fs").readFileSync(0,"utf8"));if(typeof r.dist==="string")process.stdout.write(r.dist)}catch{}')
  [ -n "$base" ] && [ -d "$base" ] || unknown "the Pick output names no dist folder"
  # The Pick folder is used as an executable, so the dependencies the package declares are installed next to it (CHG64); a failed install is UNKNOWN, never a bin that cannot run.
  specs=$(node -e 'try{const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).dependencies||{};process.stdout.write(Object.entries(d).map(([n,v])=>n+"@"+v).join("\n"))}catch{}' "$pkg/package.json")
  if [ -n "$specs" ]; then
    mapfile -t specarr <<< "$specs"
    npm install --omit=dev --ignore-scripts --no-audit --no-fund --prefix "$base" "${specarr[@]}" > /dev/null 2>&1 || unknown "the dependencies of the Pick could not be installed"
  fi
fi
file=$(cd "$base" && node -e 'process.stdout.write(require("path").resolve(process.argv[1]))' "$rel")
[ -f "$file" ] || unknown "the declared bin $rel does not exist"
echo "$file"
