# ACT - GUIDES CHG4, a real LASER verify

This retrospective closes CHG4 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4288](https://github.com/Kai-Hacks-AI/KAAL/pull/4288), its amendment [#4303](https://github.com/Kai-Hacks-AI/KAAL/pull/4303), and the DO [#4289](https://github.com/Kai-Hacks-AI/KAAL/pull/4289). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases and in `20-learning`, not in this file.

## Liked

Making the rules a parameterized `node:test` suite gave rules that are reusable, named by their code and runnable without the command. Using the command by hand before any wiring surfaced the real defects early. The independent eval by a different agent, built from source with no tarball handed over, was worth more than our own re-run. The CPO's reviews each named one or two concrete points, so the rounds stayed short.

## Learned

"Using CI must have meaning": a Case that checks the wording of a Skill is not behaviour, so the Skill had to mandate verification and be evaluated. A lexical path check is not containment: a symlink resolved outside the Skill and passed until the CPO said so. Noise from the upstream validator on a FAIL hid the diagnostic and was removed. A SYNC must be a pure merge with a Reason chapter; a hand-resolved conflict failed the judge, and so did an empty commit pushed to retrigger checks. The build of the package is reproducible (two Pick and Pack runs gave one tarball). PASS means structurally valid, not necessarily release-ready.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Behaviour with the Skill beats behaviour without it | UNKNOWN | Eval 1 (N=1, three arms) and my re-run showed no difference because the prompt already named the command. A second eval where the prompts do not name it. |
| Arm B verified `dist`, not the source | UNKNOWN | One run only; the AGENTS.md Done rule is not written and needs its own narrow PLAN amendment. |
| CI runs `kaal-packages verify dist` | UNKNOWN | A PACKAGES Change, planned, not delivered. |
| The CHG4 block is met in CI | UNKNOWN | The job gets no Observer report for the block Case. |
| Wiring (the KAAL guides workflow, Git hook, CI, Cron) | UNKNOWN | A separate Engineering Change that needs the Owner's go. |
| Review of Skill quality | UNKNOWN | Review is a separate responsibility; a guidance-only proposal waits for the Owner's go. |
| The `20-learning` folder name | UNKNOWN | The rename to `20-learnings` is a follow-up under PACKAGES' structure alignment. |

## Longed For

Promotion of the collector to main, the TypeScript move (CHG5, PLAN approved, blocked until this is on main), and layers 2 and 3 for the Skill itself: a self-check of what ships and a target check of what it produces (proposal waiting for the Owner's decisions).
