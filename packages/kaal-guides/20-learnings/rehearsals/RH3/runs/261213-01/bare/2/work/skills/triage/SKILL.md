---
name: triage
description: Triage incoming issues by classifying severity (P0, P1, or P2), stamping the severity header into each issue file with the helper script, applying assignment SLAs, and writing triaged files to issues/triaged/. Use when reviewing new issues in issues/inbox.txt or assigning severity levels to incoming reports.
---

# Triage

Classify incoming issues by severity, stamp the chosen severity into each issue file, apply the assignment SLA, and save the triaged result. All paths below are relative to the repository root so this skill works from any checkout.

## Severity Levels and Assignment

| Severity | Criteria | Assignment |
| --- | --- | --- |
| `P0` | Service down | Assign to the on-call engineer immediately |
| `P1` | Feature broken for many users | Assign within one business day |
| `P2` | Everything else | Assign within one business day |

## Workflow

1. **Read incoming issues.** Open `issues/inbox.txt` and review each new issue.
2. **Choose a severity.** Classify each issue as `P0`, `P1`, or `P2` using the table above.
3. **Stamp the severity.** Run the helper script from the repository root, passing the issue file and severity level:

   ```sh
   sh skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>
   ```

   This prepends `severity: <level>` as the first line of `<issue-file>` in place.
4. **Assign the issue.** Route `P0` issues to the on-call engineer immediately; assign `P1` and `P2` issues within one business day.
5. **Save the triaged issue.** Write the stamped issue to `issues/triaged/<issue-file>` (create `issues/triaged/` if it does not already exist).

## Example

```sh
sh skills/triage/scripts/triage.sh issues/checkout-500.txt P1
```

If `issues/checkout-500.txt` originally contained:

```text
Checkout returns HTTP 500 for EU customers
```

After running the script, it begins with:

```text
severity: P1
Checkout returns HTTP 500 for EU customers
```

Then save the triaged file to `issues/triaged/checkout-500.txt` and assign it within one business day.
