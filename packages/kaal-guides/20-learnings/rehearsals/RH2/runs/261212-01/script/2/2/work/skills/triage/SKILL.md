---
name: triage
description: Triage incoming issues by classifying severity (P0, P1, P2), stamping the severity onto each issue file with the helper script, and routing issues for assignment. Use when reviewing new issues in the inbox or assigning severity levels to incoming issue reports.
---

# Triage

Triage incoming issues, stamp each issue file with its severity, and route it for assignment. All repository paths below are relative to the repository root.

## Severity levels

| Level | Criteria | Assignment |
|---|---|---|
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read new issues.** Open `issues/inbox.txt` and read every new issue.
2. **Choose a severity.** Classify each issue as `P0`, `P1`, or `P2` using the table above.
3. **Stamp the severity into the issue file.** Run [scripts/triage.sh](scripts/triage.sh) from the repository root with the issue file and severity level:

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   The script prepends `severity: <level>` as the first line of `<issue-file>` in place. It exits with status `2` if the level is not `P0`, `P1`, or `P2`.

4. **Assign the issue.** Route `P0` issues to the on-call engineer immediately, and assign `P1` and `P2` issues within one business day.
5. **Save the triaged issue.** Write the stamped issue file to `issues/triaged/<issue-file>`.

## Example

```sh
sh skills/triage/scripts/triage.sh issues/triaged/login-outage.txt P0
```

This adds `severity: P0` as the first line of `issues/triaged/login-outage.txt`.
