---
id: REQ5
guid: 2f08c9aa-a5b4-4dc3-9996-47194177f958
---

# REQ5 - A Skill is done only when verification passes

The guides Skill tells an agent that creating or changing a Skill is finished only on a PASS from `kaal-guides verify skill <location>`. The agent builds first, then verifies the Skill that is actually prepared (the assembled one in `dist`), never the source folder. A FAIL means fix and verify again. An UNKNOWN or an ERROR means not done. The Skill also says the same check runs in CI through `kaal-packages verify dist`, links the rules in [references/skill-validity.md](../13-source/skills/kaal-guides/references/skill-validity.md) and no longer teaches the older `verify <skill-dir>` form.

[TC17](test-cases/TC17-skill-mandates-verification.test.ts) verifies it by reading the Skill the agent reads.
