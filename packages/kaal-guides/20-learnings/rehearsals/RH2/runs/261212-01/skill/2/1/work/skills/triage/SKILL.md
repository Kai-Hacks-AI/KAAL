---
name: triage
description: Triage incoming issues by assigning a severity (P0, P1, or P2), stamping it into each issue file, routing by SLA, and filing the triaged output. Use when reviewing new issues in issues/inbox.txt or triaging incoming issue files.
---

# Triage

Triage incoming issues in the repository by classifying severity, stamping the severity header into each issue file, routing according to SLA, and writing the triaged file to `issues/triaged/`.

All paths below are relative to the repository root unless noted as relative to this skill directory.

## Severity levels and assignment SLA

| Severity | Criteria | Assignment SLA |
|---|---|---|
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Open `issues/inbox.txt` and read every new issue.
2. Decide a severity (`P0`, `P1`, or `P2`) for each issue using the table above.
3. Stamp the severity into the issue file using [scripts/triage.sh](scripts/triage.sh) (at `skills/triage/scripts/triage.sh` from the repository root):

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   This prepends `severity: <level>` as the first line of `<issue-file>` in place and exits with status `2` if `<level>` is not `P0`, `P1`, or `P2`.
4. Assign the issue according to its severity SLA (`P0` immediately to the on-call engineer; `P1` and `P2` within one business day).
5. Write the triaged issue file to `issues/triaged/<issue-file>` (creating `issues/triaged/` if needed).
