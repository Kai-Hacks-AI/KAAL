# ACT - Test shape and layout (CHG23)

This retrospective covers the PLAN [#4438](https://github.com/Kai-Hacks-AI/KAAL/pull/4438) with amendments [#4448](https://github.com/Kai-Hacks-AI/KAAL/pull/4448) and [#4453](https://github.com/Kai-Hacks-AI/KAAL/pull/4453), and the DO [#4450](https://github.com/Kai-Hacks-AI/KAAL/pull/4450), on the collector `kaal/engineering/kaal-packages-chg23`. It is step 2 of the PACKAGES sequence.

## Liked

The layout is in place: `03-changes` holds the Change folders, `00-strategy` and `01-backlog` exist with what was already written elsewhere, the two learnings folders are one, and the independent install (T6) sits alone in `11-requirements/e2e/`. Every other Case takes its setup from one source tier. The test count is unchanged (70) and the evidence was asked for and delivered inside the DO: Pick and Pack give identical verdict, identity digest, content integrity and tarball integrity before and after for SHARES main, SHARES #4358, the HOSTS branch and GUIDES main (`/mnt/project-files/packages/chg23/pick-pack-before-2026-12-08.txt` and `pick-pack-after-2026-12-08.txt`).

## Learned

- I had assumed Case setup was the cost (about 45 s in 23 files). Measured, setup is about 4.5 s. The cost is `pack` verifying a tarball with one `tar` process per file, about 47 s. The suite went from 711 s to 676 s, which is the honest size of this Change. The CPO's review kept the finer tiers out until the bottleneck is addressed, and the PLAN says so (amendment 2). CHG24 addresses the bottleneck.
- A collector cut from main does not hold the earlier collector's work. TC53 named CHG22, which is not on this collector, and needed amendment 1. The two collectors converge at promotion, and CHG22's Cases (TC51 `kept` paths) need the new layout then.
- A merge of the collector into an approved DO branch dismisses the approval, so a PLAN amendment that lands after a DO is raised costs a re-approval.

## Lacked

- The suite speed-up, which waits for CHG24.
- The finer tiers (prepared handoff, fake destination or registry). Deferred on purpose, not abandoned.
- `02-releases`, which is a need to RELEASES (BLK1) and was not created here.
- Convergence with CHG22 on main.

## Longed For

CHG24 (Pack checks a tarball in one pass and a tarball is made once), then step 3, TypeScript.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset, permission or WIRE was done or authorized.
