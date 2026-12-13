---
name: triage
description: Triage incoming issues by assigning a severity (P0, P1, or P2), stamping it onto the issue file, and routing it for assignment. Use when reviewing new issues in the inbox or classifying issue severity.
---

# Triage

Triage incoming issues from the repository inbox, stamp each issue file with its severity, and route it for assignment.

## Severity levels

| Level | Criteria | Assignment SLA |
|---|---|---|
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

Run all paths and commands from the root of your repository checkout.

1. Read every new issue in `issues/inbox.txt`.
2. Decide a severity (`P0`, `P1`, or `P2`) for each issue using the table above.
3. Stamp the severity onto the issue file with [scripts/triage.sh](scripts/triage.sh):

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   This prepends `severity: <level>` as the first line of `<issue-file>` in place and exits with status `2` if `<level>` is not `P0`, `P1`, or `P2`.
4. Assign the issue according to its severity: `P0` to the on-call engineer immediately; `P1` and `P2` within one business day.
5. Write the triaged issue to `issues/triaged/<issue-file>`.
