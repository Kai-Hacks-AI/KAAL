---
name: triage
description: Triage incoming issues from issues/inbox.txt by assigning P0, P1, or P2 severity, stamping the severity header onto issue files with scripts/triage.sh, and writing triaged issues to issues/triaged/. Use when reviewing new or untriaged issues, deciding issue severity, or stamping severity levels onto issue files.
---

# Triage

Triage incoming issues, stamp their severity using the bundled helper script, and place the triaged results in `issues/triaged/`.

All repository paths below are relative to the repository root, and `scripts/triage.sh` is relative to this skill's directory (`skills/triage/scripts/triage.sh` from the repository root).

## Severity Levels and Assignment SLA

| Severity | Criteria | Assignment |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. Read every new issue in `issues/inbox.txt`.
2. For each issue, choose a severity: `P0`, `P1`, or `P2` based on the criteria above.
3. Ensure the output directory `issues/triaged/` exists and write the issue file to `issues/triaged/<issue-file>`.
4. Stamp the severity header (`severity: <level>`) as the first line of the issue file using the helper script:

   ```sh
   sh skills/triage/scripts/triage.sh issues/triaged/<issue-file> <P0|P1|P2>
   ```

   (`scripts/triage.sh` requires both `<issue-file>` and `<P0|P1|P2>` and exits with status `2` if the arguments or severity level are invalid.)
5. Follow the assignment SLA for the chosen severity (`P0` immediately to on-call; `P1` and `P2` within one business day).

## Example

```sh
mkdir -p issues/triaged
# After creating issues/triaged/issue-123.txt from issues/inbox.txt:
sh skills/triage/scripts/triage.sh issues/triaged/issue-123.txt P1
```

This prepends `severity: P1` as the first line of `issues/triaged/issue-123.txt`.
