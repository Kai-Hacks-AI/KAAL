# ACT - Engineering CHG3: CI verifies the Cases of a package through TESTS

This retrospective covers [CHG3](../../../../../../../engineering/.kaal/02-changes/CHG3/plan.md): the PLAN [#4015](https://github.com/Kai-Hacks-AI/KAAL/pull/4015) and the DO in two parts, the selection and the gate [#4034](https://github.com/Kai-Hacks-AI/KAAL/pull/4034) and the `KAAL tests` workflow [#4035](https://github.com/Kai-Hacks-AI/KAAL/pull/4035). It answers HOSTS need N1 and the gate G of the release readiness.

## Liked

The responsibility split held. TESTS discovers and observes Cases (`kaal-tests verify`), Engineering only selects the affected packages and judges the report, and nothing extends the legacy lister. The gate refuses everything that is not a complete, non-empty, all-GREEN, all-succeeded report: RED, UNKNOWN, empty, incomplete, failed execution and a missing report each exit 1 (TC6). The workflow carries the `KAAL tests` prefix on the workflow and its job, runs on `pull_request` with `contents: read`, no secret, and is not required. `verify Workflow names` (CTL36) finds only its two accepted baseline entries with the new workflow in the tree.

## Learned

- `.github` travels alone. A DO that adds a workflow and the scripts it calls is two pull requests, scripts first. Merging main into a collector-based head also widens the diff, so the sync belongs to Promoting, not to the DO.
- Execution on the real tools, run locally on main's `kaal-tests verify`: `kaal-hosts` (1 Case) and `kaal-boots` (4 Cases) are complete and GREEN, so the gate passes; a package with one failing Case is RED and the gate exits 1; a package with no report exits 1 as UNKNOWN. `verify` itself exits 0 on RED, because the consumer judges, so the gate is the only thing that fails the check.
- Replacement coverage: the legacy `run Cases` lists `00-changes` only, so it covers none of the packages in the new layout. `KAAL tests` covers every touched package that carries Cases. Today only `kaal-boots`, `kaal-guides`, `kaal-hosts` and `kaal-plans` verify complete and GREEN.

## Lacked

- `kaal-tests` itself verifies 53 Cases, 16 GREEN, 36 RED and 1 UNKNOWN, and `kaal-packages` and `kaal-changes` are incomplete. Their RED Cases are RED by design until their open Changes land. A required `KAAL tests` check would fail every pull request that touches such a package. Whether the gate may ratchet against a known baseline is a decision for the CPO and the Owner before any required-check WIRE.
- The workflow has not yet run on a real pull request: the collector does not carry `kaal-tests verify` until it is synchronized with main. Its first real positive and negative runs are evidence still to collect.
- Root `npm ci` and the resolution of `@kaihacksai/kaal-*` names in CI (for example `kaal-shares`) is not planned yet.

## Longed For

A collector SYNC with main, then one real pull request touching `kaal-hosts` and one touching a RED package, to see the check green and red. Then a decision on the baseline question, and only then the required-check WIRE, which needs the Owner's go. A separate Engineering Change plans how the root install and CI resolve the `@kaihacksai` packages.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No required check, ruleset or WIRE was made.
