# ACT - Engineering CHG32: staging is preceded by a preflight

This retrospective covers [CHG32](../../../../../../../engineering/.kaal/02-changes/CHG32/plan.md): PLAN [#4566](https://github.com/Kai-Hacks-AI/KAAL/pull/4566) with amendment [#4617](https://github.com/Kai-Hacks-AI/KAAL/pull/4617), and DO [#4618](https://github.com/Kai-Hacks-AI/KAAL/pull/4618). `prepare publishing` of `kaal-publishing.yml` now runs a preflight before Pick. The package must exist, the version must not be published, the registry and dist-tag must match the authorization, and the guard and the dispatch actor must be on record. Each fact is PASS, FAIL or UNKNOWN, and anything but PASS stops the row before anything can stage. The trusted publisher is recorded as established at stage, never PASS, with the Owner's declaration beside it. The registry observation is HOSTS' `viewPackage`. The stage block is Ship's call and keeps npm's raw output in `stage.json`.

## Liked

- Taking the observation from HOSTS instead of an inline `npm view` kept TC49's count of inline npm calls at two and followed the PLAN's own rule about not substituting the supplier's result.

## Learned

- CHG30 moved staging into Ship after this PLAN was written, so the plan's stage block and TC604's stage Case needed an amendment (#4617) before the DO. Two Changes on one file are best sequenced by reading the first one's DO before the second one's PLAN is fixed.
- This DO's head had to merge both `main` and the CHG30 collector, because CHG30 is not on main yet. The collector therefore carries CHG30's content too, and CHG30 must promote first.

## Lacked

- No live run, and the one fact npmjs never shows, the trusted publisher's configuration, is recorded and not verified. A blocked preflight means the Owner fixes the setting on npmjs and dispatches again; there is no manual fallback for rc.1 and later releases of existing packages.

## Longed For

A HOSTS result for staged versions, so a version already staged could be a gating fact and not only a refusal at stage.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion, which follows CHG30's. No `.github` file, ruleset, npmjs setting or trusted-publisher entry was changed and nothing was staged. The WIRE of the workflow and the first run stay the Owner's separate go.
