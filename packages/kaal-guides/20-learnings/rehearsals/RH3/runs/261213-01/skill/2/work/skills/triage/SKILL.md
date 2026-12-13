---
name: triage
description: Triage incoming issues by assigning P0, P1, or P2 severity, stamping the severity onto each issue file with the bundled helper script, and routing issues for assignment. Use when reviewing new issues in issues/inbox.txt or classifying and filing triaged issues.
---

# Triage

Triage incoming issues from the repository's inbox, classify their severity, stamp each issue file with its severity header, and route it for assignment. All repository paths below are relative to the repository root.

## Severity Levels and Assignment

| Severity | Criteria | Assignment SLA |
|---|---|---|
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Open `issues/inbox.txt` and read every new issue.
2. Choose a severity (`P0`, `P1`, or `P2`) for each issue using the criteria above.
3. Write the issue to `issues/triaged/<issue-file>` (creating `issues/triaged/` if it does not exist) and stamp its severity with [scripts/triage.sh](scripts/triage.sh):
   ```sh
   sh skills/triage/scripts/triage.sh issues/triaged/<issue-file> <P0|P1|P2>
   ```
   If you are working on a standalone `<issue-file>` first, stamp it with the script and then save the result to `issues/triaged/<issue-file>`.
4. Assign the issue according to its severity SLA (`P0` immediately to the on-call engineer; `P1` and `P2` within one business day).

## Helper Script

[scripts/triage.sh](scripts/triage.sh) prepends `severity: <level>` as the first line of `<issue-file>` in place.

```sh
sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
```

- Accepted levels: `P0`, `P1`, `P2` (any other value prints an error to stderr and exits with status `2`).
- Example:
  ```sh
  sh skills/triage/scripts/triage.sh issues/triaged/issue-042.txt P1
  ```
