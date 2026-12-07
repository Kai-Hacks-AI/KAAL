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

1. **Assemble** (Engineering, content only): `engineering/.kaal/ci/assemble-debt.mjs <package-dir>` prints the rule `{ "planned": [guid] }`: the guids of the Cases of the package that verify a gap or a block of an open Change (`<package>/02-changes/<id>/gaps|blocks`), or a target that a gap of an open Change names under `targets`. A Case that verifies anything else is not planned. Nothing is read from Git history or the pull request.
2. **Gate with debt** (interim judge): `tests-gate.mjs <affected-file> <reports-dir> [--planned <rule.json>]`. With a rule, a Case that is RED and executed (`succeeded`) and is listed in `planned` is debt: reported in the output as such and not gating. A planned Case that is observed GREEN is repayment: reported as repaid and passing. A planned Case that is absent from the report is missing evidence and is UNKNOWN: it gates, as in CONTROLS CHG3 (#4218). Everything else still gates: an unplanned RED, any UNKNOWN (planned or not), a failed or missing execution, an incomplete or missing report, an empty report. Without `--planned` the gate is unchanged. UNKNOWN is never a pass and debt is never counted as GREEN.
3. **Why an interim judge, and when it goes.** `verify packages` must become required, which needs a debt judgement now, and `kaal-controls check debt` is not on main (CONTROLS CHG3 amendment, review #4218). Engineering therefore holds one small script that mirrors that contract exactly (same rule file, same outcomes: RED declared = debt, GREEN declared = repaid, absent declared = UNKNOWN, everything else gates) and adds no semantics of its own. Removal condition: it is deleted by a later amendment in the Change that first consumes `kaal-controls check debt` from main; until then it is used only by `verify packages`. The interim is used only until `kaal-controls check debt` is on main (CONTROLS CHG3 amendment); then the job runs `observe | assemble | check debt` and the interim is removed by a later amendment. Same rule file, same meaning.
4. **Wiring.** `verify packages` calls assemble for each affected package and passes the rule to the gate. The workflow change is a `.github` WIRE with Kai's own go, travelling with the other `kaal-tests.yml` changes; the scripts themselves run from the checkout, so they need no WIRE.

## Because

A required check has to tell a Change that is on its way from a regression, or it is never required and the lane keeps running on reading. Declaring the debt as data (a plain list) keeps CONTROLS free of CHANGES', PLANS' and TESTS' formats; Engineering, as the consumer, composes the three public outputs. The gate stays honest: debt is visible in every run and only a RED that was declared is allowed.

## Cases

[TC23](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.case.test.ts) verifies [GAP1](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.md); [TC24](gaps/GAP2-no-planned-list-is-assembled.case.test.ts) verifies [GAP2](gaps/GAP2-no-planned-list-is-assembled.md). Both are RED today.

## Out of scope

`kaal-controls check debt` itself (CONTROLS), the public listings of TESTS, CHANGES and PLANS (until they exist, assemble reads the Case frontmatter and the gap and block records of the package, content only), the declared build step (PACKAGES' build verb), the `kaal-tests.yml` rename, the hosts jobs and the one-workflow-per-family consolidation (their own Change after the collectors they depend on are promoted), the `<kind>`-red kinds other than planned (known-red: DETECTS, hotfix), the installing WIRE and any ruleset change.
