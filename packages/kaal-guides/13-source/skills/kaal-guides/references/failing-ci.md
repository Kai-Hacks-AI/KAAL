# When a CI row fails

A red CI check is a pointer. It names a failing row, and the agent that follows it loads the Skill that teaches how to run and repair that row. That Skill need not belong to the row's owner: a failing RELEASES Pick may point to the PACKAGES Skill. This page is the standard for such a Skill, and GUIDES' own application of it.

## What the Skill teaches

A Skill that a failing row points to tells an agent, in a reference linked from its `SKILL.md`:

1. **The command.** The command the row runs, in the form an agent can run locally, with the arguments the row passes.
2. **What must be in place first.** For example the locked install (`npm ci`), the build step, or the evidence the row is supplied with. A failure caused by a missing setup is a setup failure, not a defect.
3. **How to read the answer.** PASS: nothing to fix. FAIL: an observed defect, repair it. UNKNOWN (exit 2) and ERROR (exit 3): not green and not a pass; find the missing evidence or the cause of the error. Never turn UNKNOWN or ERROR into a pass.
4. **The fix loop.** Reproduce the failure locally, change the source and never edit the check or its evidence, run the command again, and say what the CI row will see.

Copy this template into the Skill's own reference and fill it in:

```
## When <row> fails
- Command: <what the row runs, runnable locally>
- First: <what must be in place>
- Read the answer: PASS / FAIL / UNKNOWN / ERROR
- Fix: reproduce, change the source (never the check or its evidence), run again
```

Having this teaching is not proof that it works. It is claimed effective only after an agent rehearsal: an agent given only the failure line and the Skill reproduces and fixes a seeded failure.

## GUIDES' own rows

**`kaal-guides verify skill <location>...`** judges each Skill location against the Agent Skills format and the [rules](skill-validity.md).

- Command: `npm exec --offline -- kaal-guides verify skill <location>...`, with the locations the row passes.
- First: `npm ci` in the package, so the locked toolchain is installed, and build the Skill (the Pick step) so the location is the prepared Skill in `dist`.
- Read the answer: PASS is done. FAIL lists one finding per violated rule, each naming its location when there are several: fix those. ERROR (exit 3) means a location does not exist or the validator is missing: restore it. UNKNOWN (exit 2) is what CI reports when it has no evidence: supply the evidence.
- Fix: edit the Skill source, build again, verify again. Never loosen a rule or edit the check to get a PASS.
