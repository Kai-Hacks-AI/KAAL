---
name: triage
description: Triage incoming issues from issues/inbox.txt by classifying severity (P0, P1, or P2), stamping the severity header with scripts/triage.sh, assigning according to SLA, and saving triaged files under issues/triaged/. Use when reviewing, prioritizing, or triaging new issue reports.
---

# Triage

Classify incoming issues by severity, stamp each issue file with its severity header, assign it according to SLA, and store the triaged file. All paths below are relative to the repository root.

## Severity Levels and Assignment

| Severity | Criteria | Assignment SLA |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read incoming issues.** Open `issues/inbox.txt` and review every new issue.
2. **Choose a severity.** Classify each issue as `P0`, `P1`, or `P2` using the criteria above.
3. **Stamp the issue file.** Run the bundled script (`scripts/triage.sh`) with the issue file and chosen severity:
   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```
   This prepends `severity: <level>` as the first line of `<issue-file>` in place. Run `sh skills/triage/scripts/triage.sh --help` for usage.
4. **Assign the issue.** Route `P0` issues to the on-call engineer immediately, and assign `P1` and `P2` issues within one business day.
5. **Save the triaged file.** Write or move the stamped issue file to `issues/triaged/<issue-file>` (create `issues/triaged/` if it does not exist).

## Notes

- **Exit codes:** `scripts/triage.sh` exits `0` on success (or `--help`), `2` on invalid arguments or an invalid severity level, and `1` if `<issue-file>` does not exist.
- **Avoid duplicate headers:** `scripts/triage.sh` always prepends a `severity:` line, so check whether an issue file is already stamped before running it again.

## Verification

- The triaged file exists at `issues/triaged/<issue-file>`.
- Its first line is `severity: P0`, `severity: P1`, or `severity: P2`, followed by the original issue content.
- Assignment follows the severity SLA.
