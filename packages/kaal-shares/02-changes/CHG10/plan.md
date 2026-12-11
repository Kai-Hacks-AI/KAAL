# PLAN - kaal-shares CHG10: record the rc.0 Confirm in the release folder

## Why

The rc.0 release record says "Confirm is outstanding", and that blocks a consumer (CONTROLS BLK1). PACKAGES re-ran Confirm for `@kaihacksai/kaal-shares@0.0.1-rc.0` on 2026-12-11 from a fresh Pack of the pinned source commit 68816c59: PASS for dist-tag `next` and for `latest`, marked as a manual publication (no Ship evidence, `firstPublication` is the Owner's declaration, no staging claimed). The reports are in `/mnt/project-files/packages/chg28/confirm-shares-rc0/rerun-12-11/` (`confirm-next.json`, `confirm-latest.json`). This Change puts them where the release evidence belongs.

## What

- `02-releases/0/0/1/rc.0/confirm.json` (new, the release folder of RELEASES CHG2): the two PACKAGES Confirm reports verbatim, as `{ "next": <report>, "latest": <report> }`, byte for byte as delivered, plus a `source` note naming the files they came from.
- `14-operations/release-readiness.md`: the section "Confirm is outstanding" becomes a record of this Confirm; the Publication status and the S gate rows say Confirm PASS (manual publication). The authorization-after-publication defect and the `0.0.0-stage` explanation are NOT touched and stay as recorded: Confirm does not waive them.
- Case: change Case TC442 verifies GAP25 (in this Change, dies with it).

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP25](gaps/GAP25-confirm-not-recorded.md) | No Confirm evidence in the release folder; the record says outstanding. | `confirm.json` holds both reports, each a COMPLETED PASS naming the pinned integrity and `manualPublication: true`. | TC442 (change), RED today |

## Does not break current plans

Nothing is published, tagged or changed on the registry. No source or Skill file changes, so the Skill digest and RH1 are untouched. CHG5's blocks stay as they are: this records evidence, and whether BLK13 and BLK11 turn GREEN is for their Cases to say.

## Risks

The reports are PACKAGES' observation of the registry on one day, not an independent proof of how it was published. The record says so, using PACKAGES' own wording.

## Out of scope

The rc.1 release PLAN, CHG11 (eval under the GUIDES BASS standard), any WIRE or publication.
