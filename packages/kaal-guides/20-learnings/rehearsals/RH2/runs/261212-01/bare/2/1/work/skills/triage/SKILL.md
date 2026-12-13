---
name: triage
description: Triage incoming issues from issues/inbox.txt by assigning a severity (P0, P1, or P2), stamping the severity into each issue file with scripts/triage.sh, applying assignment SLAs, and writing triaged issues to issues/triaged/. Use when triaging, prioritizing, or classifying incoming issues.
---

# Triage

Triage incoming issues by deciding their severity, stamping the severity onto each issue file, assigning them according to SLA, and saving the triaged files.

All paths below are relative to the repository root.

## Severity Levels and SLAs

| Severity | Criteria | Assignment SLA |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. Open `issues/inbox.txt` and read every new issue.
2. Decide a severity (`P0`, `P1`, or `P2`) for each issue using the table above.
3. Stamp the severity as the first line (`severity: <level>`) of the issue file using the helper script:
   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```
   - The script modifies `<issue-file>` in place by prepending `severity: <level>`.
   - Passing an invalid severity or wrong number of arguments exits with code `2`.
4. Assign the issue according to its SLA (`P0` immediately to the on-call engineer; `P1` and `P2` within one business day).
5. Write the triaged issue to `issues/triaged/<issue-file>` (creating `issues/triaged/` if needed).

## Example

```sh
sh skills/triage/scripts/triage.sh issues/issue-42.txt P1
```

Prepends `severity: P1` as the first line of `issues/issue-42.txt`, which is then assigned within one business day and placed at `issues/triaged/issue-42.txt`.
