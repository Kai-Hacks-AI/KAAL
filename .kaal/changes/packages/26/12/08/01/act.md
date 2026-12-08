# ACT - Retire the Cases and the receipt format that nothing needs (CHG22)

This retrospective covers the PLAN [#4424](https://github.com/Kai-Hacks-AI/KAAL/pull/4424) and the DO [#4435](https://github.com/Kai-Hacks-AI/KAAL/pull/4435) on the collector `kaal/engineering/kaal-packages-chg22`. It is step 1 of the PACKAGES sequence (`/mnt/project-files/packages/packages-assessment-and-sequence-2026-12-08.md`). The CPO approved the DO at `cfe5e37b`.

## Liked

The CPO's condition on the PLAN (preserve unique behavioural coverage, show Pick and Pack unchanged for HOSTS, SHARES and GUIDES) became evidence, not a statement. Pick and Pack ran before and after on four real packages: SHARES main (dist layout), SHARES #4358 (Skill layout), HOSTS branch and GUIDES main. Verdict, identity digest, content integrity and tarball integrity are identical in every pair: `/mnt/project-files/packages/chg22/pick-pack-before-2026-12-08.txt` and `pick-pack-after-2026-12-08.txt`. The whole suite after the DO is 55 tests, 55 pass, 0 fail, 635 s: `/mnt/project-files/packages/chg22/full-suite-after-2026-12-08.txt`.

The prior receipt format is now refused with a clear message (REQ6, T7/TC7, GAP2/TC52), and 14 Case files of closed Changes are gone (GAP1/TC51 checks that none remain).

## Learned

- The earlier estimate that retiring finished Cases would take the suite from 27 to 12 minutes was wrong. Only 5 true duplicates exist, about 125 s of 1629 s. I corrected it in the thread.
- Several Cases that looked like duplicates are not: C8 GAP1/GAP2 (TC22/TC23, SHARES exit codes, modified artifact, UNKNOWN unreachable), C10 GAP1/GAP2 (TC28/TC29), C13 (TC30), C14 (TC31), CHG19 (TC39/TC40), T4 and T5. They hold about 1000 s of unique coverage and stay until they are promoted into requirement Cases (steps 2 and 6).
- Pushing to update an existing collector is rejected by the repository rules. A new collector name cut from a freshly fetched main works. Branch deletion is refused, so the empty collectors `chg16` and `chg21` remain.

## Lacked

- The speed gain. The suite is still about 10 minutes concurrent (about 27 minutes serial) until the test shape and layout change (step 2) and the heavy Cases move.
- Promotion of this collector to main. It belongs to Promoting.

## Longed For

Step 2, test shape and layout: Cases scoped by what they test, one end-to-end Case out of the everyday run, and the layout `00-strategy`, `01-backlog`, `02-releases` (ownership is a need to RELEASES), `03-changes`.

## Closed

The Change is closed on its collector. Nothing is claimed about `main`. No npmjs publication, ruleset, permission or WIRE was done or authorized.
