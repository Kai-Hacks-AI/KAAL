---
name: triage
description: Triage incoming issues by assigning P0, P1, or P2 severity, stamping the severity onto each issue file with the bundled script, routing by assignment SLA, and saving triaged issues. Use when triaging new issues from the inbox or categorizing incoming issue reports by severity.
---

# Triage

Triage incoming issues from the repository checkout by classifying their severity, stamping each issue file, routing assignments, and writing the triaged output. All paths below are relative to the repository root.

## Severity levels and assignment SLA

| Severity | Criteria | Assignment |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Open `issues/inbox.txt` and read every new issue.
2. For each issue, choose a severity (`P0`, `P1`, or `P2`) using the table above.
3. Stamp the severity onto the issue file using [scripts/triage.sh](scripts/triage.sh):

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   The script validates that the level is `P0`, `P1`, or `P2` (exiting with status `2` otherwise) and prepends `severity: <level>` as the first line of `<issue-file>`.
4. Assign the issue according to its severity SLA (`P0` immediately to the on-call engineer; `P1` and `P2` within one business day).
5. Save the stamped issue file to `issues/triaged/<issue-file>` (creating `issues/triaged/` if needed).
