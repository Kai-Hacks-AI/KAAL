---
id: CHG35
guid: b7fb3c3e-9b94-4365-b286-f69f703e45e8
---

# PLAN - every KAAL workflow says its message in the core

## Why

Owner guidance: cut the messages to the core, in all workflows. Today a step prints its whole script, comments included, so a failed step shows a long comment and then "exit code 1".

## From

`run:` blocks of the KAAL workflows carry long `#` comment lines, which the runner prints in the log. A failure shows the comment and a bare exit code.

## To

1. `standard.md` gets one more rule: a step says one line, verdict first, reasons in brackets (`Pick kaal-releases: needs-fix (README missing)`). A failure names the row, the verdict and the cause in one line.
2. No `run:` block of a KAAL workflow carries a `#` comment line. The explanation moves to a YAML comment above the step, which the log does not print.
3. Each workflow moves in its own DO and its own WIRE (Owner's go on each exact pull request); the Case lists the workflows that have moved, so no existing row is forced red. This Change itself changes `standard.md` and the Case only. CHG34 stays narrow and is the first adopter for its Pick step.

## Because

A short message is read; a long one is skipped.

## Cases

[TC612](gaps/GAP1-messages-are-cut-to-the-core.case.test.ts) verifies [GAP1](gaps/GAP1-messages-are-cut-to-the-core.md). RED today: `standard.md` has no such rule.

## Out of scope

The workflow edits and their WIREs, any ruleset or required check.
