#!/usr/bin/env bash
# The one place the KAAL workflows reach the PACKAGES tool (CHG29). Owned by Engineering.
#   packages-tool.sh which                  print the tool the checkout holds
#   packages-tool.sh tool-tarball           make the tool tarball once per run; print "<path> <digest>"
#   packages-tool.sh pack <handoff> [...]   Pack, with --tool-tarball of this run added
#   packages-tool.sh confirm-with-verifier <receipt> [...]   PACKAGES Confirm with Engineering's provenance verifier (CHG43)
#   packages-tool.sh <verb> [...]           any other verb: pass through (stdout and exit status unchanged)
#   pick and pack print the bare report whichever shape PACKAGES emits (CHG48): a kaal-shares/result@1 with an object at
#   detail.report prints that object; anything else is printed byte for byte. The exit status is always PACKAGES' own.
# Exit 2 (UNKNOWN) when the checkout holds neither layout of the tool.
set -u
root="${KAAL_REPO_ROOT:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
pkg="$root/packages/kaal-packages"
ts="$pkg/13-source/skills/kaal-packages/scripts/kaal-packages.ts"
mjs="$pkg/skills/kaal-packages/scripts/kaal-packages.mjs"
if [ -f "$ts" ]; then tool="$ts"; layout=ts
elif [ -f "$mjs" ]; then tool="$mjs"; layout=mjs
else echo "UNKNOWN: no PACKAGES tool in this checkout (neither 13-source nor skills/ layout)" >&2; exit 2; fi
# Run a PACKAGES command and print its stdout in one shape; the exit status of the command is returned unchanged.
unwrapped() {
  local f rc; f=$(mktemp) || return 3
  "$@" > "$f"; rc=$?
  node -e 'const fs=require("fs");const raw=fs.readFileSync(process.argv[1]);let r;try{r=JSON.parse(raw.toString("utf8"))}catch{}
    const rep=r&&typeof r==="object"&&!Array.isArray(r)&&r.schema==="kaal-shares/result@1"&&r.detail&&r.detail.report;
    if(rep&&typeof rep==="object"&&!Array.isArray(rep))process.stdout.write(JSON.stringify(rep)+"\n");else process.stdout.write(raw)' "$f"
  rm -f "$f"; return $rc
}
cmd="${1:-}"; [ $# -gt 0 ] && shift
out="${RUNNER_TEMP:-${TMPDIR:-/tmp}}/kaal-tool-tarball"
case "$cmd" in
  which) echo "$tool" ;;
  tool-tarball)
    if [ -s "$out/result" ]; then cat "$out/result"; exit 0; fi
    mkdir -p "$out" || exit 3
    if [ "$layout" = ts ]; then
      # Target contract (PACKAGES #4535, BLK1 not yet GREEN): Pick from source, npm pack the Pick output. No seed tarball.
      picked=$(unwrapped node "$tool" pick "$pkg") || { echo "Pick of the PACKAGES tool failed" >&2; exit 3; }
      src=$(printf '%s' "$picked" | node -p 'JSON.parse(require("fs").readFileSync(0,"utf8")).dist') || exit 3
      [ -d "$src" ] || { echo "UNKNOWN: Pick result names no dist folder" >&2; exit 2; }
      # Pack runs the built command of this dist (PACKAGES 14-operations/run-from-checkout.md), so its place is kept for the run.
      printf '%s\n' "$src" > "$out/dist"
    else
      src="$pkg"
    fi
    name=$(cd "$out" && npm pack "$src" --silent --pack-destination "$out" | tail -n 1) || exit 3
    file="$out/$name"
    [ -f "$file" ] || { echo "npm pack made no tarball" >&2; exit 3; }
    digest="sha512-$(openssl dgst -sha512 -binary "$file" | base64 -w0)"
    printf '%s %s\n' "$file" "$digest" | tee "$out/result" ;;
  pack)
    tarball=$("$0" tool-tarball | cut -d' ' -f1) || exit $?
    handoff="${1:?pack needs a handoff}"; shift
    if [ "$layout" = ts ]; then
      # Pack checks the tool tarball against the running installation, so in the TypeScript layout it runs the built command of the tarball's dist, not the source.
      built="$(cat "$out/dist" 2>/dev/null)/skills/kaal-packages/scripts/kaal-packages.js"
      [ -f "$built" ] || { echo "UNKNOWN: the Pick output of PACKAGES holds no built command ($built)" >&2; exit 2; }
      unwrapped node "$built" pack "$handoff" --tool-tarball "$tarball" "$@"; exit $?
    fi
    unwrapped node "$tool" pack "$handoff" --tool-tarball "$tarball" "$@"; exit $? ;;
  confirm-with-verifier)
    # engineering/CHG43: Confirm through the PACKAGES library entry, with Engineering's one provenance verifier; result and exit code as the command line Confirm.
    ship="$(dirname "$tool")/ship.$([ "$layout" = ts ] && echo ts || echo mjs)"
    [ -f "$ship" ] || { echo "UNKNOWN: the PACKAGES tool of this checkout holds no ship module ($ship)" >&2; exit 2; }
    exec node "$(dirname "$0")/confirm-with-verifier.mjs" "$ship" "$@" ;;
  pick) unwrapped node "$tool" pick "$@"; exit $? ;;
  "") echo "usage: packages-tool.sh which|tool-tarball|pick|pack|ship|confirm|confirm-with-verifier|bind ..." >&2; exit 2 ;;
  *) exec node "$tool" "$cmd" "$@" ;;
esac
