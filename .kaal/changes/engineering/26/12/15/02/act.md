# ACT - Engineering CHG39 amendment 6: the licence verdict reads the real response of the dependency review action

This retrospective covers [CHG39](../../../../../../../engineering/.kaal/02-changes/CHG39/plan.md) amendment 6: PLAN [#5187](https://github.com/Kai-Hacks-AI/KAAL/pull/5187) (GAP6, TC736) and DO [#5189](https://github.com/Kai-Hacks-AI/KAAL/pull/5189) (the corrected `github-dependency-review.yml` and the standing TC737), both merged on the collector `kaal/engineering/github-dependency-summary`.

## Test results

- TC736 (Change Case): 7 of 7 GREEN on the DO, 5 of 7 RED before it. TC737 (standing, `github-dependency-summary.case.test.ts`): 8 of 8 GREEN, 3 of 8 against the old source.
- All CHG39 gap Cases and every Case of `engineering/13-source/github/workflows/`: 125 of 127 GREEN. The two RED are declared debt: TC725 (the judge on this repository requires PASS) and TC621 (the ruleset transition, GAP3 of CHG39). The CPO did not reproduce these numbers independently.
- "A licence FAIL also fails the overall check" holds structurally (the review action step fails the job, no step continues on error, the summary runs `if: always()` and cannot turn the job green). It is not shown on a real violation.

## Liked

- The overlapping transition did what it was meant to do: the first real run of WIRE-A exposed the defect while the old `Dependency Review` and `CodeQL` kept protecting.
- The failing log of the real run gave the exact response of the action, and that line became the fixture of the Case.

## Learned

- A summary step written from the documentation, never run against the real response, can pass every Case and still fail on the first run. The real response of an external action is a fixture to harvest at the first run and keep.
- A wired workflow's failure on its own WIRE is evidence, not a reason to hold the WIRE: it was not required, so the byte-identical copy merged and the fix fell forward.
- The wire branch refused a second push after the base moved; a new wire branch and a new PR carried the same files (CHG66 WIRE 1).

## Lacked

- A witness of the negative licence path: a clean re-WIRE run does not show that a real licence violation fails the check. The CPO asks that the re-WIRE witness real response handling.
- The `github*.yml` workflows are listed in no `engineering.conf`, so the judge reports them unowned (planned in CHG67).

## Longed For

The re-WIRE of the one corrected file with the Owner's go, asked right after the promotion; then the witnesses on a pull request and on the merge queue before any ruleset step.

## Closed

The Change step is closed on its collector `kaal/engineering/github-dependency-summary`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it.
