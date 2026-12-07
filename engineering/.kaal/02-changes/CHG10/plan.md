---
id: CHG10
guid: 8caea6a9-484e-4b44-bdc5-91d109407510
---

# PLAN - the CI gate allows declared debt and nothing else

## Why

Release PLANs and open Changes land RED (or not yet GREEN) Cases by design: gap and block Test Cases of a Change, and the Test Cases that verify the targets a gap names. `tests-gate.mjs`, the gate of `verify packages`, exits 1 on any outcome that is not GREEN, so every pull request that touches a package with an open Change fails it, and `verify packages` can never be required (CHANGES on #4210, DETECTS on #4212). Kai 12-07: the allowance is **debt**, judged by CONTROLS (`kaal-controls check debt <rule.json> <report.json>`) over the TESTS report, with the consumer assembling a plain `planned: [guid]` list from the public outputs of TESTS, CHANGES and PLANS. The gate becomes *observe | assemble | check debt*, and Engineering composes it.

## From

`verify packages` gates on a pure TESTS report: every outcome must be GREEN, so a Change's own RED Cases fail it.

## To

Control objective (CPO on #4219): **prevent integration of undeclared debt**, that is, a RED Case reaches the integration only when an open Change declares it. It is distinct from evaluating evidence: the Observer report (TESTS) is evidence, whether it is complete and trustworthy is evaluated by CONTROLS, and this objective is judged on top of that. The check carries the objective's name (`KAAL controls` / `check undeclared debt`, CHG11 #4224); there is no generic package check.

Who owns what (CPO on #4219): CHANGES owns the lifecycle and strategy semantics of a Change (Standard: predefined, for example byte-identical Wiring; Normal: PDCA; Emergency: for example a hotfix) and supplies each Change's strategy and phase; CONTROLS owns the debt policy machinery and judgement; Engineering owns assembly and composition and invents no package-wide lifecycle. One open Change with a DO never puts a package into DO.

1. **Assemble per Change** (Engineering, content only): `engineering/.kaal/ci/assemble-debt.mjs <package-dir>` prints one entry per open Change of the package (`<package>/02-changes/<id>`): `{ "changes": [ { "change": id, "strategy": "standard"|"normal"|"emergency", "phase": "plan"|"do", "rule": { "schema": "kaal-controls/debt@1", "kind": "planned", "phase": <the Change's phase>, "planned": [guid] } } ] }` (envelope of `check debt`, CONTROLS CHG3, #4218). `planned` holds the Cases that verify a gap or a block of that Change or a target one of its gaps names under `targets`; a Case stops being eligible when its Change closes. `strategy` and `phase` are read from CHANGES' public output for the Change, never guessed from files such as `do.md`. A Change for which CHANGES supplies no strategy or phase is reported as UNKNOWN and gates; until CHANGES lists them, the DO of this Change reads them from the Change's `plan.md` front matter as a stand-in, and the sequence below names that dependency. Nothing is read from Git history or the pull request.
2. **Compose the policy per strategy, never judge** (Engineering): `engineering/.kaal/ci/debt-check.mjs <package-dir> <report.json>` takes the entries of *assemble* and, for each open Change, calls `kaal-controls check debt <rule.json> <report-part.json>` where the report part holds the Observer entries of the Cases that Change plans; then once more with an empty `planned` list over the rest of the report, so every RED outside any open Change is unrecorded. A Case planned by two concurrent Changes is judged in each Change's phase, and the call of its own Change in `plan` is what matters for it: a shared Case that is GREEN while a Change still planning it expects it RED is `stale` there. A `standard` Change plans no debt (empty list); an `emergency` Change is handled by `verify hotfix`, not by debt. Engineering orders the calls' results by CONTROLS' own semantics, not by the numeric maximum: any established FAIL (for example `unrecorded-red`) is the verdict and is never masked by an unrelated UNKNOWN or ERROR of another call (CONTROLS CHG3 REQ3); otherwise ERROR, otherwise UNKNOWN, otherwise PASS. CONTROLS' findings are passed on unchanged. If CONTROLS offers one call for several Changes, Engineering consumes that instead of ordering results itself. It decides nothing itself: debt, repayment, `stale`, `unrecorded-red`, absent planned evidence (UNKNOWN) and incomplete reports are CONTROLS' judgement. The binary is the consumer's installed `kaal-controls` (a pinned dependency of the runner, CHG8 pattern); `KAAL_CONTROLS_BIN` names another executable so the Case can run without it.
3. **No interim judge.** Engineering writes no debt judgement of its own (CPO on #4219). The existing `tests-gate.mjs` stays as it is until the job is wired, and is then replaced, not extended. Sequencing: the DO delivers *assemble* and *compose* (testable with stand-ins for CONTROLS and CHANGES); the `KAAL controls` / `check undeclared debt` wiring (CHG11, #4224) waits for `kaal-controls check debt` on main and CHANGES' strategy and phase output, and is a `.github` WIRE with Kai's own go. The command word may still change with CONTROLS CHG1 #4220; the wiring follows it.

## Because

A required check has to tell a Change that is on its way from a regression, or it is never required and the lane keeps running on reading. Declaring the debt as data (a plain list) keeps CONTROLS free of CHANGES', PLANS' and TESTS' formats; Engineering, as the consumer, owns assembly and composition and CONTROLS owns the judgement. The gate stays honest: debt is visible in every run and only a RED that was declared is allowed.

## Cases

[TC23](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.case.test.ts) verifies [GAP1](gaps/GAP1-gate-fails-on-a-changes-own-red-cases.md) (composition and exit passthrough only; judgement Cases are CONTROLS'); [TC24](gaps/GAP2-no-planned-list-is-assembled.case.test.ts) verifies [GAP2](gaps/GAP2-no-planned-list-is-assembled.md). Both are RED today. Amendment (before the DO): the title of one TC23 test had an unescaped apostrophe that made the file unparseable, so it could not run at all; the title now reads "the semantics of CONTROLS". No assertion changed.

## Out of scope

`kaal-controls check debt` itself and every debt judgement (CONTROLS CHG3), the public listings of TESTS, CHANGES and PLANS (until they exist, assemble reads the Case frontmatter and the gap and block records of the package, content only), compilation (CHG11, inside Pick), the `kaal-tests.yml` rename, the hosts jobs and the one-workflow-per-family consolidation (their own Change after the collectors they depend on are promoted), the `<kind>`-red kinds other than planned (known-red: DETECTS, hotfix), the installing WIRE and any ruleset change.
