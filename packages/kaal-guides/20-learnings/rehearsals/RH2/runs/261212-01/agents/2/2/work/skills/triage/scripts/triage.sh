#!/bin/sh
# usage: triage.sh <issue-file> <P0|P1|P2>   stamps "severity: <level>" as the first line of the issue file
set -eu

usage() {
    echo "usage: triage.sh <issue-file> <P0|P1|P2>"
}

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
    usage
    exit 0
fi

if [ "$#" -ne 2 ]; then
    usage >&2
    exit 2
fi

file="$1"
level="$2"

case "$level" in
    P0|P1|P2) ;;
    *)
        echo "level must be P0, P1 or P2" >&2
        exit 2
        ;;
esac

if [ ! -f "$file" ]; then
    echo "issue file not found: $file" >&2
    exit 1
fi

tmp="${file}.tmp.$$"
if printf 'severity: %s\n' "$level" | cat - "$file" > "$tmp" && mv "$tmp" "$file"; then
    exit 0
else
    rm -f "$tmp"
    exit 1
fi
