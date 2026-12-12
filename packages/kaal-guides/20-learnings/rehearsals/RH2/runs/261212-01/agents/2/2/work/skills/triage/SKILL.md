---
name: triage
description: Triage incoming issues from issues/inbox.txt by assigning a severity (P0, P1, or P2), stamping the severity header into each issue file with scripts/triage.sh, routing assignment by SLA, and saving triaged issues to issues/triaged/. Use when triaging new or incoming issues.
---

# Triage

Triage incoming issues, stamp each issue file with its severity, route assignment by SLA, and record the triaged result. All paths below are relative to the repository root.

## Severity levels

| Level | Criteria | Assignment SLA |
| ----- | -------- | -------------- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Open `issues/inbox.txt` and read every new issue.
2. Choose a severity (`P0`, `P1`, or `P2`) for each issue using the table above.
3. Stamp `severity: <level>` as the first line of the issue file using the bundled helper script:
   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```
   Example:
   ```sh
   sh skills/triage/scripts/triage.sh issues/123.txt P1
   ```
4. Assign the issue according to its severity (`P0` to the on-call engineer immediately; `P1` and `P2` within one business day).
5. Write the triaged issue file to `issues/triaged/<issue-file>`.

## Helper script

`skills/triage/scripts/triage.sh` prepends `severity: <level>` to `<issue-file>` in place.

- **Usage:** `sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>`
- **Help:** `sh skills/triage/scripts/triage.sh --help`
- **Exit codes:** `0` on success (or `--help`), `2` on invalid arguments or severity level, `1` if the issue file does not exist or cannot be updated.
