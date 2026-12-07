# ACT - kaal-releases CHG1: a Release declares its composition and the declaration is checked

This retrospective covers [CHG1](../../../../../../../packages/kaal-releases/02-changes/CHG1/plan.md): the PLAN [#4162](https://github.com/Kai-Hacks-AI/KAAL/pull/4162), the DO [#4208](https://github.com/Kai-Hacks-AI/KAAL/pull/4208) and the wording follow-up [#4223](https://github.com/Kai-Hacks-AI/KAAL/pull/4223). Evidence stays in the Cases and in the DO record, not in this file. Nothing is on main before the promotion.

## Liked

The scope narrowed through review into something small and standalone: RELEASES owns the declared identity, version and composition, and nothing else. Generic readiness stayed with PLANS, change mechanics with CHANGES, and the order of Releases with PRIORITISES. The composition command reads only `release.md`, and its result, exit codes and help come from SHARES from the first line.

## Learned

- A first draft implemented generic plan readiness, which belongs to PLANS. Reviewing against the ownership split before the DO kept the DO small.
- Synchronized versions and JavaScript packaging are consumer policy, not release mechanics: a Release may hold independently versioned deliverables of any kind.
- A planned RED stays honestly RED. Skipping a Case to dodge a gate was proposed and rightly undone.
- A Case that runs the built command is RED in CI until the consumer builds the declared output first (`kaalBuild`). That is an Engineering concern, not a defect of the package, and not PACKAGES' job either.

## Lacked

- A declared-build step in Engineering's `kaal-tests.yml`; until it exists the tests gate reads TC1 RED and TC2 UNKNOWN in CI. TC1 passes locally after a build (2 tests).
- Type declarations in SHARES; `13-source/shares.d.ts` stands in and goes once SHARES carries its own types.

## Longed For

The CHG1 promotion with its DO, then scope negotiation with Changes and PRIORITISES as separate small Changes, and the Skill.

## Closed

CHG1 is closed on its collector. No promotion, WIRE, ruleset or publication was done or implied.
