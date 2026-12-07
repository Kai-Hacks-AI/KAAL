# ACT - KAAL BOOTS CHG8, BOOTS adopts the SHARES command contract

This retrospective closes CHG8 of `@kaihacksai/kaal-boots@0.0.1-rc.0`: the PLAN [#4099](https://github.com/Kai-Hacks-AI/KAAL/pull/4099), its amendment [#4165](https://github.com/Kai-Hacks-AI/KAAL/pull/4165) and the DO [#4149](https://github.com/Kai-Hacks-AI/KAAL/pull/4149). Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases and in the DO record, not in this file.

## Liked

Results and help now come from the bundled SHARES library instead of text BOOTS wrote itself, so BOOTS no longer defines an exit code, a result shape or a help convention. The Cases pin the public behaviour only (a result line per command, FAIL for a refusal, ERROR for misuse, one help text), so they did not move when the code did. The review rounds were short because each round named one thing: the help exception in the Skill, the supplier evidence, and the split of who owns what in the help.

## Learned

Evidence has to come from the content that will be promoted. A first run used main's PACKAGES copied over the collector's, which the CPO rightly did not accept; the second run waited for the freshness SYNC and the WIRE, and then 12 of 12 Cases were GREEN with the supplier reports passed in. A Skill edit changes the Skill digest, so every wording change after a rehearsal means a new rehearsal run. A requirement that says "BOOTS' own" about something SHARES owns is a contradiction between REQ8 and REQ10, and the Owner caught it at promotion, not at review. Pick of a package that bundles a library needed a PACKAGES fix (CHG12, CHG14) before BOOTS could ship it.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The CI job shows TC21 and TC22 GREEN | UNKNOWN | Engineering passes the supplier Observer reports into the job; today they are UNKNOWN there, and `kaal-tests.mjs` prints `Cannot find package '@kaihacksai/kaal-shares'` (TESTS side). |
| The Skill is rehearsed with more than one agent and without the Skill | UNKNOWN | One Sonnet run (N=1, Skill only) is recorded. A no-Skill arm and an independent run are not. |
| SHARES ships type declarations | UNKNOWN | BOOTS carries `13-source/shares.d.ts` until SHARES does. |
| The readiness record states the contract as delivered | UNKNOWN | The release PLAN (CHG9) replaces the record; update it there. |
| First npmjs delivery of `0.0.1-rc.0` on dist-tag `next` | UNKNOWN | Promotion, PACKAGES Ship and Confirm, and the Owner's go. |

## Longed For

Promotion of CHG8 to main, so the contract is on main for the other capabilities' evaluation; SHARES type declarations; supplier reports delivered by the CI job.
