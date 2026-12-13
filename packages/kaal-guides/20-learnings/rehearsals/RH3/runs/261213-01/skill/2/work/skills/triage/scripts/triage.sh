#!/bin/sh
# usage: triage.sh <issue-file> <P0|P1|P2>   stamps "severity: <level>" as the first line of the issue file
set -e
file="$1"; level="$2"
case "$level" in P0|P1|P2) ;; *) echo "level must be P0, P1 or P2" >&2; exit 2;; esac
[ -n "$file" ] && [ -f "$file" ] || { echo "issue file not found: $file" >&2; exit 1; }
printf "severity: %s\n" "$level" | cat - "$file" > "$file.tmp" && mv "$file.tmp" "$file"
