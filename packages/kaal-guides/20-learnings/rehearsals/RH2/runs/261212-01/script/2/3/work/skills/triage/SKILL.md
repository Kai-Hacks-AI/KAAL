---
name: triage
description: Triage incoming issues from the repository inbox by assigning severity (P0, P1, or P2), stamping the severity header onto each issue file, routing assignments, and recording triaged issues. Use when triaging new issues, classifying issue severity, or stamping severity onto issue files.
---

# Triage

Triage incoming issues from the repository inbox, assign a severity level, stamp the severity onto each issue file, and record the triaged result. All repository paths below are relative to the repository root.

## Severity levels and assignment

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
   The script validates that the second argument is `P0`, `P1`, or `P2` (exiting with status `2` otherwise) and prepends `severity: <level>` as the first line of `<issue-file>` in place.
4. Assign the issue according to its severity: `P0` to the on-call engineer immediately; `P1` and `P2` within one business day.
5. Save the stamped issue file to `issues/triaged/<issue-file>` (create `issues/triaged/` if it does not already exist).

## Example

```sh
sh skills/triage/scripts/triage.sh issues/triaged/issue-42.txt P1
```

This prepends `severity: P1` as the first line of `issues/triaged/issue-42.txt`.
