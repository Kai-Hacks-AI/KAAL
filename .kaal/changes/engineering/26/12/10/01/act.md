# ACT - Engineering CHG30: the first publication can be authorized and confirmed

This retrospective covers [CHG30](../../../../../../../engineering/.kaal/02-changes/CHG30/plan.md): PLAN [#4555](https://github.com/Kai-Hacks-AI/KAAL/pull/4555) with amendments [#4572](https://github.com/Kai-Hacks-AI/KAAL/pull/4572), [#4613](https://github.com/Kai-Hacks-AI/KAAL/pull/4613), [#4614](https://github.com/Kai-Hacks-AI/KAAL/pull/4614) and [#4616](https://github.com/Kai-Hacks-AI/KAAL/pull/4616), and DO [#4615](https://github.com/Kai-Hacks-AI/KAAL/pull/4615). In `kaal-publishing.yml` the authorization now names a `sourceRevision` that main descends from, with the package unchanged since. The stage job runs PACKAGES' Ship to the registry and keeps its receipt. `stage.json` carries the workflow's own metadata. Confirm is PACKAGES' Confirm, with the first-publication policy, the `latest` rule and the provenance as Engineering's own checks on top. Every outcome writes `confirm.json`.

## Liked

- Running TC601 and TC602 against a real Git history and a stubbed PACKAGES tool made the guard and the delegation checkable without a registry.
- The CPO's hold on the DO (reuse PACKAGES' Confirm, never upgrade UNKNOWN or FAIL) removed a second implementation of Confirm before it could drift.

## Learned

- Reading PACKAGES' `ship.ts` while building showed what the plan could not: Ship stages itself, compares the authorization's `destination` with the one it is given, and cannot take both a local folder and the registry from one authorization. That cost three amendments (#4613, #4614, #4616). Read the supplier's code before the PLAN's shapes are fixed.
- A Case change in a DO needs the amendment first, even when it follows from a hold; the code could be written in parallel and waited for the amendment.
- A registry-reported integrity is not independent verification; the rehash belongs to the tool that fetches the bytes.

## Lacked

- No live run: nothing was staged, no provenance observed, and the packument states no attestation, so Confirm reports the provenance as UNKNOWN until the first run shows what npmjs states. Whether npm honours `NPM_CONFIG_PROVENANCE` for a staged publication is open.
- CHG28's workflow is on main and this Change is on its collector, so the promotion must carry both. CHG32 is built on this Change and promotes after it.

## Longed For

The HOSTS read of a package's attestations, so provenance (repository, workflow, commit) can be compared and not only reported as unobserved.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset, npmjs setting or trusted-publisher entry was changed and nothing was staged. Installing the workflow is a WIRE that replaces `.github/workflows/kaal-publishing.yml`, the Owner's own go on its exact pull request, and the first run is a separate Owner decision.
