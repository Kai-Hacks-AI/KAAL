#!/usr/bin/env bash
# engineering/CHG65 (workflow standard item 11): the verdict of an aggregate row from its binding lanes.
# Usage: derive-verdict.sh --binding <lane[,lane...]> <lane>=<result> ...   (results as GitHub gives them: success, failure, cancelled, skipped)
# Prints `outcome=<PASS|FAIL|UNKNOWN>`. Exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR (a malformed call), as SHARES defines.
# Only the binding lanes decide. A lane that is not bound is advisory and never changes the verdict. A binding lane with no evidence is UNKNOWN, never PASS.
set -uo pipefail
[ "${1:-}" = --binding ] && [ $# -ge 2 ] || { echo "ERROR: usage: derive-verdict.sh --binding <lanes> <lane>=<result> ..." >&2; exit 3; }
binding="$2"; shift 2
declare -A res=()
for a in "$@"; do
  case "$a" in
    *=*) k="${a%%=*}"
      [ -n "$k" ] || { echo "ERROR: an empty lane name: $a" >&2; exit 3; }
      [ -z "${res[$k]+set}" ] || { echo "ERROR: lane $k is given twice; earlier evidence is never overwritten" >&2; exit 3; }
      res["$k"]="${a#*=}" ;;
    *) echo "ERROR: not a lane=result pair: $a" >&2; exit 3 ;;
  esac
done
fail=0; unknown=0; bound=0
# verdict_of <raw>: a legacy pair (no slash) reads the GitHub result alone; an outcome-aware pair (result/OUTCOME) reads both, and an empty or invalid outcome is absent evidence.
verdict_of() {
  local raw="$1" result outcome
  case "$raw" in
    */*) result="${raw%%/*}"; outcome="${raw#*/}"
      case "$outcome" in PASS|FAIL|UNKNOWN|ERROR) ;; *) outcome="" ;; esac
      case "$result:$outcome" in
        success:PASS) echo PASS ;;
        success:FAIL|failure:FAIL|cancelled:FAIL) echo FAIL ;;
        *) echo UNKNOWN ;;
      esac ;;
    success) echo PASS ;;
    failure|cancelled) echo FAIL ;;
    *) echo UNKNOWN ;;
  esac
}
IFS=',' read -r -a lanes <<< "$binding"
for lane in "${lanes[@]}"; do
  [ -n "$lane" ] || continue
  bound=1
  case "$(verdict_of "${res[$lane]:-}")" in PASS) ;; FAIL) fail=1 ;; *) unknown=1 ;; esac
done
if [ "$fail" = 1 ]; then echo "outcome=FAIL"; exit 1
elif [ "$unknown" = 1 ] || [ "$bound" = 0 ]; then echo "outcome=UNKNOWN"; exit 2
else echo "outcome=PASS"; exit 0; fi
