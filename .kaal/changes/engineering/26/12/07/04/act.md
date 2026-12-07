# ACT - Engineering CHG16: the generic KAAL tests gate does not judge a package with its own verification

This retrospective covers [CHG16](../../../../../../../engineering/.kaal/02-changes/CHG16/plan.md): the PLAN [#4296](https://github.com/Kai-Hacks-AI/KAAL/pull/4296) and the DO [#4297](https://github.com/Kai-Hacks-AI/KAAL/pull/4297). A declared list (`engineering/.kaal/ci/dedicated-verification.json`) maps kaal-guides to `KAAL guides` / `verify kaal-guides`; `tests-gate.mjs` names that job for a listed package instead of judging it, and judges every other package as before.

## Liked

The Owner's decision turned an open question into a one-file CI script change with no `.github` file, no WIRE, no ruleset change and no waiver, in one PLAN, DO and ACT. The Case ran the gate on fixture reports, so "unlisted UNKNOWN still fails" is evidence and not a claim.

## Learned

- The collector was cut from the CHG15 tip instead of `main`, because TC33 reads the dedicated workflow source; that fixes the promotion order (CHG15 first). A first PLAN commit was pushed onto the collector name by mistake and cannot be removed (force-pushes are refused), so a second collector name was used and the first is queued for deletion.
- Two older Cases of CHG3 and CHG5 (workflow names carry the `KAAL tests` prefix, install order) fail identically on `main` today because the newer domain workflows do not follow them. They belong to finished Changes and are left for the next active Engineering Change.
- The gate stays a stopgap: `kaal-hosts` has the same overlap with its own workflow and is not listed, a decision for the CPO and Owner.

## Lacked

- Between this change and the installing WIRE of `kaal-guides.yml`, kaal-guides is not judged in CI at all. That gap is acknowledged by the CPO; the WIRE needs the Owner's separate GO.
- `verify skill <location>` and its readiness evidence (GUIDES' own requirements GREEN, the validator across the existing package Skills with invalid fixtures and dispositions) are not started.

## Longed For

Promote the CHG15 and then the CHG16 collector in order, re-run #4292 so GUIDES CHG3 promotes and CHG4 follows, then bring the WIRE of `kaal-guides.yml` for the Owner's GO with the live GREEN evidence.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
