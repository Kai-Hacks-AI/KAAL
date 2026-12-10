#!/usr/bin/env bash
# Engineering, STD1 item 9 (CHG33): the impact decision of a capability, from a conf per package.
#   impact.sh --main <main-checkout> --capability <cap> <changed-path>...
# Prints one JSON line {capability, impact, reason, conf, targets, rows}; exit 0 = decided, 2 = UNKNOWN (impact null).
# The conf is `<folder>/.kaal/config/<cap>.conf`, `key = value` lines (space-separated lists, `#` comments). The nearest conf
# above a changed path wins. It is read from the main checkout only, never from the delivery being judged, and never through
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

rows() { # $1 = impact true|false, $2 = targets json, $3 = whether the delivery carries a Change
  jq -nc --argjson impact "$1" --argjson targets "$2" --argjson change "$3" --arg cap "$cap" '
    def row($n; $runs; $why): {name: $n, runs: $runs, reason: $why};
    def stopped: "no impact: the workflow stopped at identify";
    [ row("identify \($cap) impact"; true; "decides impact from the conf of \($cap)"),
      (row("open \($cap) releases"; $impact; (if $impact then "information only, never required" else stopped end)) + {required: false}),
      (row("open \($cap) changes"; $impact; (if $impact then "information only, never required" else stopped end)) + {required: false}),
      row("prepare \($cap)"; $impact; (if $impact then "the fail-fast gate" else stopped end)),
      row("active \($cap) change"; ($impact and $change); (if ($impact | not) then stopped elif $change then "the delivery carries a Change" else "no active Change in this delivery" end)),
      row("verify \($cap) change"; ($impact and $change); (if ($impact | not) then stopped elif $change then "judges the active Change" else "no active Change in this delivery" end)),
      row("verify \($cap) standard"; $impact; (if $impact then "the standard Tests and Controls for every target of the conf: \($targets | to_entries | map("\(.key)=\(.value | join(","))") | join("; "))" else stopped end))
    ]'
}

decide() { # impact(json) reason conf targets rows
  jq -nc --arg cap "$cap" --argjson impact "$1" --arg reason "$2" --arg conf "$3" --argjson targets "$4" --argjson rows "$5" \
    '{capability: $cap, impact: $impact, reason: $reason, conf: (if $conf == "" then null else $conf end), targets: $targets, rows: $rows}'
}

# Does the delivery carry a Change? (its own folder under a package or under engineering)
change=false
for p in "${paths[@]+"${paths[@]}"}"; do
  case "$p" in */02-changes/*|*/03-changes/*|02-changes/*|03-changes/*) change=true ;; esac
done

unknown() { decide null "$1" "${2:-}" '{}' "$(rows false '{}' false | jq -c 'map(if .name | startswith("identify") then . else .runs = false | .reason = "UNKNOWN: the impact could not be decided" end)')"; exit 2; }

root_conf=""; [ -e "$main/$(conf_file .)" ] || [ -L "$main/$(conf_file .)" ] && root_conf="."

chosen=""; impact=false; reason=""
if [ "${#paths[@]}" -eq 0 ]; then
  if [ -n "$root_conf" ]; then chosen="."; impact=true; reason="the conf at the repository root: always on"; fi
else
  for p in "${paths[@]}"; do
    n="$(nearest "$p")"
    [ -z "$n" ] && continue
    if [ "$n" = "." ]; then
      [ -z "$chosen" ] && chosen="."; impact=true; reason="the conf at the repository root: always on"
    else
      chosen="$n"; impact=true; reason="a changed path lies under $n, which has its own conf"; break
    fi
  done
  # a root conf is always on, even for paths no folder conf takes
  if [ "$impact" = false ] && [ -n "$root_conf" ]; then chosen="."; impact=true; reason="the conf at the repository root: always on"; fi
fi

if [ "$impact" = false ]; then
  decide false "no conf of $cap covers the changed paths" "" '{}' "$(rows false '{}' false)"
  exit 0
fi

targets="$(parse "$(conf_file "$chosen")")" || unknown "the conf $(conf_file "$chosen") cannot be read as key = value lines" "$(conf_file "$chosen")"
decide true "$reason" "$(conf_file "$chosen")" "$targets" "$(rows true "$targets" "$change")"
