---
name: triage
description: Triage incoming issues by classifying severity (P0, P1, P2), stamping severity into issue files with the bundled helper script, assigning owners by SLA, and writing results to issues/triaged/. Use when reviewing new issues in issues/inbox.txt or when asked to triage, prioritize, or assign severity to issues.
---

# Issue Triage

Classify incoming issues by severity, stamp each issue file with its severity header, assign ownership according to SLA, and store the triaged file under `issues/triaged/`.

All paths below are relative to the repository root.

## Severity Levels and Assignment SLAs

| Severity | Criteria | Assignment SLA |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read incoming issues.** Open `issues/inbox.txt` and review each new issue.
2. **Choose a severity.** Assign `P0`, `P1`, or `P2` based on the criteria above.
3. **Stamp the issue file.** Run the helper script (at `scripts/triage.sh` relative to this skill directory, or `skills/triage/scripts/triage.sh` from the repository root) with both the issue file path and the severity level:

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   This prepends `severity: <level>` as the first line of `<issue-file>` in place. The script exits with status `2` if the arguments are invalid or the level is not `P0`, `P1`, or `P2`.
4. **Assign the issue.** Route `P0` issues to the on-call engineer immediately, and assign `P1` and `P2` issues within one business day.
5. **Save the triaged issue.** Ensure `issues/triaged/` exists and write or move the stamped file to `issues/triaged/<issue-file>`.

## Example

```sh
sh skills/triage/scripts/triage.sh issues/issue-42.txt P1
mkdir -p issues/triaged
mv issues/issue-42.txt issues/triaged/issue-42.txt
```

Resulting first line of `issues/triaged/issue-42.txt`:

```text
severity: P1
```
