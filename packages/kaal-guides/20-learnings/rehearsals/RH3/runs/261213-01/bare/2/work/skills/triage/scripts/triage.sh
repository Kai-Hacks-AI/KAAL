#!/bin/sh
# usage: triage.sh <issue-file> <P0|P1|P2>   stamps "severity: <level>" as the first line of the issue file
set -eu

usage() {
  echo "usage: $0 <issue-file> <P0|P1|P2>" >&2
}

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
  echo "usage: $0 <issue-file> <P0|P1|P2>"
  echo 'stamps "severity: <level>" as the first line of <issue-file>'
  exit 0
fi

if [ "$#" -ne 2 ]; then
  usage
  exit 2
fi

file="$1"
level="$2"

case "$level" in
  P0|P1|P2) ;;
  *)
    echo "level must be P0, P1 or P2" >&2
    usage
    exit 2
    ;;
esac

if [ ! -f "$file" ] || [ ! -r "$file" ]; then
  echo "issue file not found or not readable: $file" >&2
  exit 1
fi

tmp="${file}.tmp.$$"
trap 'rm -f "$tmp"' EXIT HUP INT TERM
printf "severity: %s\n" "$level" | cat - "$file" > "$tmp"
mv "$tmp" "$file"
trap - EXIT HUP INT TERM
