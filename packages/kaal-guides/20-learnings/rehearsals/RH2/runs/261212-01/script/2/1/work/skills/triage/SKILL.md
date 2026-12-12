---
name: triage
description: Triage incoming issues from issues/inbox.txt by assigning a severity (P0, P1, or P2), stamping it onto each issue file with scripts/triage.sh, routing assignments, and saving triaged files under issues/triaged/. Use when processing new issues in the inbox or classifying and stamping issue severity.
---

# Triage

Triage incoming issues from the repository's issue inbox, stamp each issue file with its severity, and record the triaged result. All repository paths below are relative to the repository root.

## Severity Levels and Assignment

| Severity | Criteria | Assignment SLA |
|---|---|---|
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Steps

1. Read every new issue in `issues/inbox.txt`.
2. Decide a severity (`P0`, `P1`, or `P2`) for each issue using the table above.
3. Write the issue content to `issues/triaged/<issue-file>` (creating `issues/triaged/` if needed).
4. Run the bundled helper [scripts/triage.sh](scripts/triage.sh) to stamp the severity as the first line of the issue file:

   ```sh
   sh skills/triage/scripts/triage.sh issues/triaged/<issue-file> <P0|P1|P2>
   ```

   If running from inside the `skills/triage` directory, invoke `sh scripts/triage.sh <path-to-issue-file> <P0|P1|P2>`.

5. Assign the issue according to its severity: `P0` to the on-call engineer immediately; `P1` and `P2` within one business day.

## Helper Script

[scripts/triage.sh](scripts/triage.sh) takes two arguments:

```sh
sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
```

- Prepends `severity: <level>` as the first line of `<issue-file>` in place.
- Exits with status `2` and an error on `stderr` if `<level>` is not `P0`, `P1`, or `P2`.

### Example

```sh
sh skills/triage/scripts/triage.sh issues/triaged/issue-042.txt P1
```

This adds `severity: P1` as the first line of `issues/triaged/issue-042.txt`.
