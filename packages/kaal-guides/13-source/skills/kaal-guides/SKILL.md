---
name: kaal-guides
description: Author and review portable Agent Skills. Use when drafting or repairing SKILL.md, or checking a skill directory against the Agent Skills specification.
license: MIT
---

# KAAL GUIDES

Use the [Agent Skills specification](https://agentskills.io/specification) as the authority for skill format. Read the supplied skill directory before proposing a change. Check that `SKILL.md` names the skill and describes its purpose and when to use it. Keep the main instructions focused and place supporting files beside them as needed.

A Skill declares an explicit `license` in its frontmatter: a valid SPDX license expression (identifiers and exceptions from the SPDX License List, for example `MIT` or `MIT OR Apache-2.0`), or text naming a license file inside the Skill. The license is the choice of whoever owns the Skill; never assume one. The check passes it only when it appears in the list of approved licences that the consumer supplies.

To evaluate guidance quality, follow the [skill evaluation guide](references/evaluating-skills.md).

For the manual first publication of a new package, follow the [first-publication runbook](references/first-publication.md).

When a CI row fails, the check points to the Skill that teaches how to run and repair it. To write that teaching, or to repair a failing skill check, follow [when a CI row fails](references/failing-ci.md).

## Done

A skill is done only when its check passes. Build it first (the Pick step), then check the skill that is actually prepared, the assembled one in `dist`, never the source folder. The rules the check applies are in [skill validity](references/skill-validity.md); the same check runs in CI.

The check's answer is one of the results of the common contract of `kaal-shares`:

- PASS: done.
- FAIL: not done. Fix each reported finding with the smallest change that preserves the skill's purpose, build again, and check again.
- UNKNOWN (no evidence, for example the check could not run) and ERROR (the check could not be made, for example the validator is missing or the location does not exist): not done. Never treat either as a pass.

- A missing, invalid or unapproved license is a FAIL. A valid license with no list of approved licences (`--approved-licences <file>`, JSON `{"approved": ["MIT"]}`), or a list that cannot be read, is UNKNOWN: not done. Ask the owner of the Skill for the license and the approved list; do not choose either.

## The scripts

The package's scripts, and how to use them, are in [scripts/](scripts/).
