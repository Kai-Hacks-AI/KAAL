#!/usr/bin/env bash
# Engineering, STD1 item 9 (CHG33): the impact decision of a capability, from a conf per package.
#   impact.sh --main <main-checkout> --capability <cap> <changed-path>...
# Prints one JSON line {capability, impact, reason, configs, targets, changes, rows}; exit 0 = decided, 2 = UNKNOWN (impact null).
# The conf is `<folder>/.kaal/config/<cap>.conf`, `key = value` lines (space-separated lists, `#` comments). The nearest conf
# above each changed path wins, and every applicable conf is listed (configs): the targets are their union per key. It is read from the main checkout only, never from the delivery being judged, and never through
# a symlink. A conf at the repository root means always on; a conf in a subfolder means the changed paths decide.
set -uo pipefail

main=""; cap=""; paths=()
while [ $# -gt 0 ]; do
  case "$1" in
    --main) main="${2:-}"; shift 2 ;;
    --capability) cap="${2:-}"; shift 2 ;;
    --) shift; paths+=("$@"); break ;;
    *) paths+=("$1"); shift ;;
  esac
done
[ -n "$main" ] && [ -d "$main" ] && [ -n "$cap" ] || { echo "usage: impact.sh --main <main-checkout> --capability <cap> <changed-path>..." >&2; exit 3; }

rel() { printf '%s/.kaal/config/%s.conf' "$1" "$cap"; }

# Print the folder (relative to main, "." for the root) whose conf is nearest above the path; empty when none.
nearest() {
  local dir; dir="$(dirname "$1")"
  while :; do
    local f; if [ "$dir" = "." ]; then f=".kaal/config/$cap.conf"; else f="$dir/.kaal/config/$cap.conf"; fi
    if [ -e "$main/$f" ] || [ -L "$main/$f" ]; then printf '%s' "$dir"; return; fi
    [ "$dir" = "." ] && return
    dir="$(dirname "$dir")"
  done
}

conf_file() { if [ "$1" = "." ]; then printf '.kaal/config/%s.conf' "$cap"; else printf '%s/.kaal/config/%s.conf' "$1" "$cap"; fi; }

# Read a conf into a JSON object of lists. Prints nothing and returns 1 when it cannot be read as key = value lines.
parse() {
  local f="$main/$1" line key val out="{}"
  [ -L "$f" ] && return 1
  [ -f "$f" ] && [ -r "$f" ] || return 1
  while IFS= read -r line || [ -n "$line" ]; do
    line="${line%%#*}"; line="$(printf '%s' "$line" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//')"
    [ -z "$line" ] && continue
    [[ "$line" =~ ^([A-Za-z][A-Za-z0-9_-]*)[[:space:]]*=[[:space:]]*(.+)$ ]] || return 1
    key="${BASH_REMATCH[1]}"; val="${BASH_REMATCH[2]}"
    out="$(jq -c --arg k "$key" --arg v "$val" '. + {($k): ($v | split(" ") | map(select(length > 0)))}' <<<"$out")" || return 1
  done < "$f"
  printf '%s' "$out"
}

rows() { # $1 = impact true|false, $2 = targets json, $3 = changes json (the contexts of the delivery)
  jq -nc --argjson impact "$1" --argjson targets "$2" --argjson changes "$3" --arg cap "$cap" '
    def row($n; $runs; $why): {name: $n, runs: $runs, reason: $why};
    def stopped: "no impact: the workflow stopped at identify";
    ($changes | map(select(.relevant))) as $active
    | ($active | map(.id) | join(", ")) as $ids
    | ($changes | map(select(.relevant | not))) as $other
    | (if ($impact | not) then stopped
       elif ($active | length) > 0 then "the active Change contexts of the delivery: \($ids)"
       elif ($other | length) > 0 then "the delivery carries a Change that no conf of \($cap) covers: not relevant"
       else "no active Change in this delivery" end) as $why
    | [ row("identify \($cap) impact"; true; "decides impact from the conf of \($cap)"),
        (row("open \($cap) releases"; $impact; (if $impact then "information only, never required" else stopped end)) + {required: false}),
        (row("open \($cap) changes"; $impact; (if $impact then "information only, never required" else stopped end)) + {required: false}),
        row("prepare \($cap)"; $impact; (if $impact then "the fail-fast gate" else stopped end)),
        row("active \($cap) change"; ($impact and ($active | length) > 0); $why),
        row("verify \($cap) change"; ($impact and ($active | length) > 0); $why),
        row("verify \($cap) standard"; $impact; (if $impact then "the standard Tests and Controls for every target of every applicable conf: \($targets | to_entries | map("\(.key)=\(.value | join(","))") | join("; "))" else stopped end))
      ]'
}

decide() { # impact(json) reason configs targets changes rows
  jq -nc --arg cap "$cap" --argjson impact "$1" --arg reason "$2" --argjson configs "$3" --argjson targets "$4" --argjson changes "$5" --argjson rows "$6" \
    '{capability: $cap, impact: $impact, reason: $reason, configs: $configs, targets: $targets, changes: $changes, rows: $rows}'
}

# The Change contexts of the delivery: one per Change folder a changed path lies in (zero, one or several). A context is
# relevant to the capability when a conf of the capability covers its folder. Prototype mechanics: which capability a Change
# belongs to is for CHANGES to define; until then the conf coverage stands in.
changes='[]'
declare -A seen=()
for p in "${paths[@]+"${paths[@]}"}"; do
  if [[ "$p" =~ ^((.*)/)?(0[23]-changes)/([A-Za-z]+[0-9]+)(/|$) ]]; then
    scope="${BASH_REMATCH[2]}"; folder="${scope:+$scope/}${BASH_REMATCH[3]}/${BASH_REMATCH[4]}"; id="${BASH_REMATCH[4]}"
    [ -n "${seen[$folder]+x}" ] && continue; seen[$folder]=1
    rel=false; [ -n "$(nearest "$folder/x")" ] && rel=true
    changes="$(jq -c --arg id "$id" --arg f "$folder" --arg s "${scope:-.}" --argjson r "$rel" '. + [{id: $id, folder: $f, scope: $s, relevant: $r}]' <<<"$changes")"
  fi
done

unknown() { decide null "$1" '[]' '{}' "$changes" "$(rows false '{}' '[]' | jq -c 'map(if .name | startswith("identify") then . else .runs = false | .reason = "UNKNOWN: the impact could not be decided" end)')"; exit 2; }

# Every changed path takes its nearest conf; the applicable confs are the distinct ones, each with the paths it covers.
declare -A covers=(); order=()
if [ "${#paths[@]}" -eq 0 ]; then
  [ -e "$main/$(conf_file .)" ] || [ -L "$main/$(conf_file .)" ] && { covers["."]=""; order+=("."); }
else
  for p in "${paths[@]}"; do
    n="$(nearest "$p")"; [ -z "$n" ] && continue
    [ -z "${covers[$n]+x}" ] && order+=("$n")
    covers["$n"]+="${covers[$n]:+$'\n'}$p"
  done
fi

if [ "${#order[@]}" -eq 0 ]; then
  decide false "no conf of $cap covers the changed paths" '[]' '{}' "$changes" "$(rows false '{}' "$changes")"
  exit 0
fi

configs='[]'; targets='{}'
for n in "${order[@]}"; do
  f="$(conf_file "$n")"
  one="$(parse "$f")" || unknown "the conf $f cannot be read as key = value lines" 
  cp="$(printf '%s' "${covers[$n]}" | jq -Rsc 'split("\n") | map(select(length > 0))')"
  configs="$(jq -c --arg f "$n" --arg c "$f" --argjson p "$cp" --argjson t "$one" '. + [{folder: $f, conf: $c, paths: $p, targets: $t}]' <<<"$configs")"
  targets="$(jq -c --argjson t "$one" '. as $a | reduce ($t | to_entries[]) as $e ($a; .[$e.key] = ((.[$e.key] // []) + $e.value | reduce .[] as $x ([]; if index([$x]) then . else . + [$x] end)))' <<<"$targets")"
done
reason="${#order[@]} applicable conf(s) of $cap cover the changed paths"
[ "${order[0]}" = "." ] && [ "${#paths[@]}" -eq 0 ] && reason="the conf at the repository root: always on"
decide true "$reason" "$configs" "$targets" "$changes" "$(rows true "$targets" "$changes")"
