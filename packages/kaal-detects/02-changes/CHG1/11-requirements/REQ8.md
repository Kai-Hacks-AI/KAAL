---
id: REQ8
guid: e6505da1-7564-4181-a0fc-3e1b78339e02
---

The packaged Skill (`skills/kaal-detects/SKILL.md`, BASS: after AGENTS.md) conveys the Defect scope and evidence of REQ6 and the Defect form of REQ1 to REQ4 so that an agent applies them, and ships an eval definition (`evals/evals.json`) with at least one prompt on Defect scope and resolution whose expectations name the declared elements and the GREEN-evidence resolution. Effectiveness is judged by running that eval, which is REVIEWS and GUIDES' business; this requirement only requires the Skill text and the eval definition to exist and to carry the concept.

**Verified by:** the built Skill and its eval definition (`test-cases/REQ8.test.ts`); that an agent applies it is evidenced by an eval run, not by this Case.
