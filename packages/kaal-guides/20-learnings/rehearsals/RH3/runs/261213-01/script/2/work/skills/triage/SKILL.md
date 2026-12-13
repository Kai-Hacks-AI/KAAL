---
name: triage
description: Triage incoming issues from issues/inbox.txt by deciding severity (P0, P1, or P2), stamping it into each issue file with scripts/triage.sh, assigning ownership, and writing triaged issues to issues/triaged/. Use when triaging incoming issues, assigning issue severity, or processing the issue inbox.
---

# Triage

Triage incoming issues in the repository by assigning a severity, stamping it into the issue file, routing ownership, and recording the triaged file. All repository paths below are relative to the repository root.

## Severity levels

| Level | Criteria | Assignment |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Open `issues/inbox.txt` and read every new issue.
2. For each issue, decide its severity (`P0`, `P1`, or `P2`) using the table above.
3. Stamp the severity into the issue file using [scripts/triage.sh](scripts/triage.sh):

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   The script prepends `severity: <level>` as the first line of `<issue-file>` in place. If the level is not `P0`, `P1`, or `P2`, it writes an error to stderr and exits with status `2`.
4. Assign the issue according to its severity (`P0` immediately to the on-call engineer; `P1` and `P2` within one business day).
5. Write the triaged issue to `issues/triaged/<issue-file>` (creating `issues/triaged/` if needed).
