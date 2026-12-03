# C338 change

## Reason

T777 (controls/F21, N8) fails a published Skill file that contains `engineering/`, `packages/`, `.github`, `@kaihacksai` or the word KAAL. The first three keep the Skill free of the repository, and the dependency scan beside them keeps it free of other products. The word does neither, and it stops the Skill from saying how it works within KAAL (the owner's USE KAAL principle, for one). Owner decision 4 asks for independence to be enforced and terminology to be free, with the complementary value described under CASE. Core's PLAN (core/C337, #3767, into `kaal/core/independence-expectation`) states the expectation; its own Case numbers are Core's.

## PLAN

1. Record I83, F311, A249 and Cases T2317 and T2318, plain `.test.mjs`, RED now (each fails by assertion).
   - T2317: `SKILL.md` points to `references/with-other-products.md`, which has the sections Complementary value (optional, naming the complementing products), How to use it and Running alone (complete, nothing else needed), and names no product as required.
   - T2318: T777's scan no longer prohibits the word KAAL and still refuses a repository path and a dependency beyond Foundation and Hosting.
   - Run GREEN against a scratch DO (the reference and one edit of T777: the word leaves the pattern, and its message says "path or a scope") with the package suite (183 of 183). Six mutants are each caught: no Running alone section, no product named, a product required, the word banned again, the dependency rule dropped, the path rule dropped.
2. `planned-red.json` lists T2317 and T2318. No script, workflow, flag, ruleset or wiring change in the PLAN.

## The DO

Waits for core/C337 on main. Then: `references/with-other-products.md`, one four-word pointer line at the end of the `SKILL.md` index, and the one edit of T777 (the Case is amended with its requirement, as this PLAN states). Entries leave `planned-red.json` as each Case turns GREEN.

## Not here

Other Cases that ban the word in a guide of their own (for example the ART guide's T2240, and T2301 of the Assignment PLAN) are narrowed by the Change that owns each guide, not here. Skill naming rules, a common placement of the pattern, and the conformance of other products are not here.
