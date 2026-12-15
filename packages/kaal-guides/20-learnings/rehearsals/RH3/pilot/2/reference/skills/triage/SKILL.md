---
name: triage
description: Triage incoming issues by giving each a severity (P0, P1 or P2) and an assignee. Use when new issues arrive in the inbox and need a severity and an owner.
---

# Triage

For each new issue in the inbox:

1. Decide its severity: P0 (service down), P1 (a feature is broken for many users) or P2 (everything else).
2. Stamp it with the helper, run from the repository root: `bash skills/triage/scripts/triage.sh <issue-file> <P0|P1|P2>` ([script](scripts/triage.sh)).
3. Assign it: P0 to the on-call engineer immediately; P1 and P2 within one business day.
4. Move the stamped file to `issues/triaged/`.
