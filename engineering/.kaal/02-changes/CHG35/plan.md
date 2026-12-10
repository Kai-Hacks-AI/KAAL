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

1. One script, `engineering/.kaal/wiring/workflows/message-shape.sh '<message>'`, owned by Engineering beside `standard.md`, judges the shape of a message: exactly one line, `<subject>: <verdict>` with the reasons, if any, in one pair of brackets after it. **A failing verdict (FAIL, ERROR, UNKNOWN, needs-fix, or any verdict that is not a pass) also names the Skill to use, after an arrow: `→ skill <name>` (Owner: a failing CI row is a pointer to use the agent with the correct Skill to run it, for all KAAL capabilities and workflows).** A pass (PASS, ready-to-pack, follows) needs no Skill. Exit 0 when it has that shape, 1 otherwise. It is an aid for the guided review below, never a gate. `standard.md` gets one more rule: a step says one line, verdict first, reasons in brackets (`Pick kaal-releases: needs-fix (README missing) → skill kaal-packages`). A failure names the row, the verdict and the cause in one line.
2. Explanation belongs in a YAML comment above the step, never inside a `run:` block, where the log prints it.
3. **validate <workflow> against Workflow Standard (Owner).** Whenever a workflow is touched, in a DO or in a WIRE, it is validated against the Workflow Standard, named `validate <workflow> against Workflow Standard`, for example `validate kaal-releases.yml against Workflow Standard`. Validate is a guided review by a human or an agent, not a command. The DO or WIRE body states the result in one line (`validate kaal-releases.yml against Workflow Standard: follows` or the lines it moved). The trigger is the touch, never a sweep.
4. **No sweep (Owner).** Existing workflows are not worked for the sake of it: a message is brought to the rule only when it is seen and triggers work. CHG34 is the first adopter, for its Pick step. This Change adds `message-shape.sh`, changes `standard.md`, and carries its Case; it touches no workflow; any WIRE of an adopter needs the Owner's own go on its exact pull request.

## Because

A short message is read; a long one is skipped.

## Cases

[TC612](gaps/GAP1-messages-are-cut-to-the-core.case.test.ts) verifies [GAP1](gaps/GAP1-messages-are-cut-to-the-core.md). It judges sample messages with the script (the criterion is the shape, not the wording of the standard). RED today: the script does not exist.

## Out of scope

Any sweep of existing workflows, their WIREs, any ruleset or required check.
