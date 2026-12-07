# ACT - Engineering retire-legacy-gates, step 1: the sources of the four legacy gates are gone

This retrospective covers the DO [#4057](https://github.com/Kai-Hacks-AI/KAAL/pull/4057) (Kai, 12-05: kill the old approach stepwise, slow and clean). It removes from release-management the sources, judges and Cases of the legacy required checks Branching, Change Isolation, Promotion Source and verify Triggers. The checks were already taken out of the rulesets 24952357, 24951062 and 27596975 (live-verified, rollback bodies in the project files), so the sources served nothing but a failing duplicate of the new lane.

## Liked

One pull request only removes: 85 files (four `05-src` units, four wiring sources, one delivery-map row, 68 Cases that could only test those units and one orphan fixture). Every remaining release-management Case still passes through its `run()`. Nothing was added, so nothing new needs review.

## Learned

- Retire the requirement first (ruleset), the machinery second (sources and judges), the installed workflows last (WIRE): each step is reversible on its own and none leaves a required check without a producer.
- The installed `.github` workflows keep running until their WIRE, so every pull request still shows Branching and Change Isolation runs that fail with "cancelled" sub-checks right after a push or arming. They are not required; the noise is the cost of the step order.

## Lacked

- The collector is not promoted, so main still holds the sources, and the installed workflows are untouched. The CONTROLS Changes that wait on the retirement (CHG1 DO, CHG2 DO #4052, CHG4 DO) stay blocked until it is on main.
- Step 2 is a WIRE and needs the Owner's own go: delete `branching-plain.yml`, `change-isolation-plain.yml`, `promotion-source-plain.yml` and `verify-triggers.yml` from `.github/workflows/`, alone in one `wire/*` pull request, left to Kai to merge.

## Longed For

Promote this collector (the Promoting thread raises it, Kai approves), then WIRE step 2, then retire the remaining legacy workflows (`change-isolation-admission-plain`, `change-isolation-review*`, `branching-audit`, the merge-group workflows) one at a time, only when they block.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed by this ACT.
