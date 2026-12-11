---
id: REQ5
guid: 2f08c9aa-a5b4-4dc3-9996-47194177f958
---

# REQ5 - A Skill is done only when verification passes

The guides Skill tells an agent that creating or changing a Skill is finished only on a PASS of the check of the prepared Skill (the assembled one in `dist`, never the source folder), after building it first. A FAIL means fix and check again. An UNKNOWN or an ERROR means not done. The Skill says the same check runs in CI, links the rules in [references/skill-validity.md](../13-source/skills/kaal-guides/references/skill-validity.md) and no longer teaches the older `verify <skill-dir>` form. `SKILL.md` stands on its own and names no command ([REQ16](req16.md)): the command that makes the check, `kaal-guides verify skill <location>`, and the CI form, `kaal-packages verify dist`, are in `scripts/AGENTS.md`, which the Skill's last section points to.

[TC17](test-cases/TC17-skill-mandates-verification.test.ts) verifies it by reading the Skill the agent reads and the instructions beside the scripts.
