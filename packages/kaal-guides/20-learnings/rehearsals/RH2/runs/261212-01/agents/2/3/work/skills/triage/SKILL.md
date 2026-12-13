---
name: triage
description: Triage incoming issues from issues/inbox.txt by assigning a severity (P0, P1, or P2), stamping it onto each issue file with the bundled triage script, routing assignment by SLA, and saving results to issues/triaged/. Use when triaging, prioritizing, or processing new issues in the repository.
---

# Triage

Triage incoming repository issues by classifying their severity, stamping each issue file with `scripts/triage.sh`, saving the stamped file under `issues/triaged/`, and assigning it according to the severity SLA.

All paths below are relative to the repository root so this skill works from any checkout.

## Severity Levels and Assignment

| Severity | Criteria | Assignment |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read incoming issues.** Open `issues/inbox.txt` and review every new issue.
2. **Choose a severity.** Classify each issue as `P0`, `P1`, or `P2` using the table above.
3. **Prepare the output file.** Ensure `issues/triaged/` exists and place each issue's text in `issues/triaged/<issue-file>`.
4. **Stamp the severity.** Run the bundled helper script from the repository root:

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   For example:

   ```sh
   sh skills/triage/scripts/triage.sh issues/triaged/issue-123.txt P1
   ```

   The script prepends `severity: <level>` as the first line of `<issue-file>` in place. Pass `--help` to see usage. It exits with status `2` if arguments are missing or the severity is not `P0`, `P1`, or `P2`, and status `1` if `<issue-file>` does not exist.
5. **Assign the issue.** Route `P0` issues to the on-call engineer immediately, and assign `P1` and `P2` issues within one business day.

## Verification

Confirm that each triaged file exists at `issues/triaged/<issue-file>` and begins with `severity: <P0|P1|P2>` on line 1 followed by the original issue content.
