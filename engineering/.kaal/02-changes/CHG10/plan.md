---
id: CHG10
guid: 8caea6a9-484e-4b44-bdc5-91d109407510
---

# PLAN - the CI gate allows declared debt and nothing else

## Why

Release PLANs and open Changes land RED (or not yet GREEN) Cases by design: gap and block Cases of a Change, and the Cases that verify the targets a gap names. `tests-gate.mjs`, the gate of `verify packages`, exits 1 on any outcome that is not GREEN, so every pull request that touches a package with an open Change fails it, and `verify packages` can never be required (CHANGES on #4210, DETECTS on #4212). Kai 12-07: the allowance is **debt**, judged by CONTROLS (`kaal-controls check debt <rule.json> <report.json>`) over the TESTS report, with the consumer assembling a plain `planned: [guid]` list from the public outputs of TESTS, CHANGES and PLANS. The gate becomes *observe | assemble | check debt*, and Engineering composes it.

## From

`verify packages` gates on a pure TESTS report: every outcome must be GREEN, so a Change's own RED Cases fail it.

## To

1. **Assemble** (Engineering, content only): `engineering/.kaal/ci/assemble-debt.mjs <package-dir>` prints the CONTROLS rule `{ "schema": "kaal-controls/debt@1", "kind": "planned", "phase": "plan"|"do", "planned": [guid] }` (envelope of `check debt`, CONTROLS CHG3 merged on `kaal/controls/planned-red`, #4218): the guids of the Cases of the package that verify a gap or a block of an open Change (`<package>/02-changes/<id>/gaps|blocks`), or a target that a gap of an open Change names under `targets`. The `phase` is `do` when an open Change of the package holds a `do.md` (its DO has started, so a listed Case turning GREEN is repayment) and `plan` otherwise (a listed GREEN Case is then `stale` and fails). A Case that verifies anything else is not planned, and a Case stops being eligible when its Change closes. Nothing is read from Git history or the pull request.
2. **Compose, never judge** (Engineering): `engineering/.kaal/ci/debt-check.mjs <package-dir> <report.json>` runs *assemble* and then `kaal-controls check debt <rule.json> <report.json>`, and returns CONTROLS' SHARES exit code and result unchanged (0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR). It decides nothing: RED allowed as debt, repayment at phase `do`, `stale` at phase `plan`, absent planned evidence (UNKNOWN), `unrecorded-red` and incomplete reports are CONTROLS' judgement (CONTROLS CHG3). The binary is the consumer's installed `kaal-controls` (a pinned dependency of the runner, CHG8 pattern); the `KAAL_CONTROLS_BIN` environment variable names another executable so the Case can run without it.
3. **No interim judge.** Engineering writes no debt judgement of its own (CPO on #4219). The existing `tests-gate.mjs` stays as it is until the job is wired, and it is then replaced, not extended, by `observe | assemble | check debt`. Sequencing: the DO of this Change delivers *assemble* and *compose* (both testable with a stand-in for CONTROLS); the `verify packages` wiring waits for `kaal-controls check debt` on main (the command word may still change with CONTROLS CHG1 #4220; the wiring follows it) and is a `.github` WIRE with Kai's own go, travelling with the other `kaal-tests.yml` changes.

## Because

A required check has to tell a Change that is on its way from a regression, or it is never required and the lane keeps running on reading. Declaring the debt as data (a plain list) keeps CONTROLS free of CHANGES', PLANS' and TESTS' formats; Engineering, as the consumer, owns assembly and composition and CONTROLS owns the judgement. The gate stays honest: debt is visible in every run and only a RED that was declared is allowed.

## Cases

[TC23](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.case.test.ts) verifies [GAP1](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.md) (composition and exit passthrough only; judgement Cases are CONTROLS'); [TC24](gaps/GAP2-no-planned-list-is-assembled.case.test.ts) verifies [GAP2](gaps/GAP2-no-planned-list-is-assembled.md). Both are RED today.

## Out of scope

`kaal-controls check debt` itself and every debt judgement (CONTROLS CHG3), the public listings of TESTS, CHANGES and PLANS (until they exist, assemble reads the Case frontmatter and the gap and block records of the package, content only), compilation (CHG11, inside Pick), the `kaal-tests.yml` rename, the hosts jobs and the one-workflow-per-family consolidation (their own Change after the collectors they depend on are promoted), the `<kind>`-red kinds other than planned (known-red: DETECTS, hotfix), the installing WIRE and any ruleset change.
