---
name: kaal-guides
description: Author and review portable Agent Skills. Use when drafting or repairing SKILL.md, or checking a skill directory against the Agent Skills specification.
---

# KAAL GUIDES

Use the [Agent Skills specification](https://agentskills.io/specification) as the authority for skill format. Read the supplied skill directory before proposing a change. Check that `SKILL.md` names the skill and describes its purpose and when to use it. Keep the main instructions focused and place supporting files beside them as needed.

When developing a KAAL skill, propose the default in the [KAAL license policy](references/license-policy.json) and ask the Owner to confirm the license before setting it.

To evaluate guidance quality, follow the [skill evaluation guide](references/evaluating-skills.md).

For the manual first publication of a new package, follow the [first-publication runbook](references/first-publication.md).

When a CI row fails, the check points to the Skill that teaches how to run and repair it. To write that teaching, or to repair a failing `verify skill` row, follow [when a CI row fails](references/failing-ci.md).

## Done

A skill is done only when verification passes. Build it first (the Pick step), then verify the skill that is actually prepared, the assembled one in `dist`, never the source folder:

`npm exec --offline -- kaal-guides verify skill <location>`

Run it from the installed consumer with the upstream `agentskills` executable on PATH. The command ends with a `kaal-shares/result@1` line and exits by the SHARES contract (`kaal-shares help` describes it).

- PASS: done.
- FAIL: not done. Fix each reported finding with the smallest change that preserves the skill's purpose, build again, and verify again.
- ERROR (exit 3), for example the validator is missing or the location does not exist: not done. `kaal-guides` itself reports these as ERROR. UNKNOWN (exit 2) is what a consumer such as CI reports when it has no evidence: also not done. Never treat either as a pass.

Also report any separate warning about a declared license that differs from the KAAL default. Planned, not available yet: `kaal-packages verify dist` is meant to run the same check in CI once PACKAGES delivers it. Today the check runs where you run `kaal-guides verify skill`. The rules it applies are in [skill validity](references/skill-validity.md).
