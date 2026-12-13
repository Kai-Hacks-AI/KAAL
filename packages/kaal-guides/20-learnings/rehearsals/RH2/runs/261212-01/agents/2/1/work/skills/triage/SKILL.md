---
name: triage
description: Triage incoming issues from issues/inbox.txt by classifying severity (P0, P1, or P2), stamping the severity header into each issue file with scripts/triage.sh, writing triaged files to issues/triaged/, and applying assignment SLAs. Use when triaging new issues, assigning issue severity levels, or processing the issue inbox.
---

# Triage

Triage incoming issues in the repository by assigning a severity level, stamping it into the issue file, saving the triaged file, and routing it according to the assignment policy.

All paths below are relative to the repository root.

## Severity Levels and Assignment Policy

| Severity | Criteria | Assignment SLA |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read incoming issues.** Open `issues/inbox.txt` and review every new issue.
2. **Classify severity.** Choose `P0`, `P1`, or `P2` for each issue using the table above.
3. **Stamp the issue file.** Run the bundled helper script to prepend `severity: <level>` as the first line of the issue file:
   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```
   Example:
   ```sh
   sh skills/triage/scripts/triage.sh issues/issue-42.txt P1
   ```
   - The script updates `<issue-file>` in place by prepending `severity: <level>`.
   - It exits with code `2` if the severity is not `P0`, `P1`, or `P2` (or if arguments are missing), and code `1` if `<issue-file>` does not exist.
4. **Save the triaged issue.** Write or move the stamped issue file to `issues/triaged/<issue-file>` (create `issues/triaged/` if it does not already exist).
5. **Apply assignment.** Follow the SLA in the table above: route `P0` issues to the on-call engineer immediately, and assign `P1` and `P2` issues within one business day.
