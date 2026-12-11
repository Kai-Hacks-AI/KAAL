# ACT - Engineering CHG22: CodeQL and Dependency Review become one workflow, KAAL Engineering

This retrospective covers [CHG22](../../../../../../../engineering/.kaal/02-changes/CHG22/plan.md): PLAN [#4378](https://github.com/Kai-Hacks-AI/KAAL/pull/4378) and DO [#4380](https://github.com/Kai-Hacks-AI/KAAL/pull/4380). The source `engineering/.kaal/wiring/workflows/kaal-engineering.yml` holds `check code (GitHub Actions)`, `check code (JS/TS)`, `identify dependency change` and `check dependencies`. The thresholds and lists are in `engineering/.kaal/config/dependency-review.json`.

## Liked

- TC41 went RED to GREEN, 3 of 3.
- The inputs and outputs of the pinned dependency-review-action (v5.0.0, `a1d282b3`) were read from its `action.yml`, not from memory. It has outputs for dependency, vulnerable, invalid-license and denied changes, and **none for OpenSSF**.
- The two summary scripts were run locally against sample data. Code: a SARIF file with one critical, one medium and one warning-level alert lists 1 critical, 0 high, 2 medium, 0 low. Dependencies: with all four results present the exit code is 0, and with an unreported result (vulnerabilities and change list empty) the line reads FAIL, the exit code is 1 and the job would fail.

## Learned

- My first draft only printed FAIL next to a green check; the CPO required missing evidence to fail the job. A step that writes the verdict must also exit non-zero when it has none.
- A replacement that matched two scripts at once added the evidence check to the code summary too, where it broke. It was caught on re-reading the file and removed. Scripts with similar endings need unique anchors.
- The action warns about OpenSSF in its own log only. The summary says "NOT MEASURED HERE (not a PASS)", with the 3.0 threshold kept as warn-only.

## Lacked

- No live run: the file is a source only, so nothing has executed on GitHub. The action's real outputs, the SARIF location (`sarif-results`) and the job summaries are untested there.
- The installing WIRE (replacing `codeql.yml` and `dependency-review.yml`) and the ruleset step are not done. Each needs the Owner's go, and rollback exports of rulesets 24952357 and 24951062 are taken before the first.

## Longed For

A way to make OpenSSF a failing check, which needs another tool and is outside this Change.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No `.github` file, ruleset or required check was changed.
