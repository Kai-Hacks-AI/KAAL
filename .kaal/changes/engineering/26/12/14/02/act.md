# ACT - Engineering CHG65: the live workflows are judged against every item of the workflow standard

This retrospective covers [CHG65](../../../../../../../engineering/.kaal/02-changes/CHG65/plan.md): PLAN [#5169](https://github.com/Kai-Hacks-AI/KAAL/pull/5169), amendments [#5170](https://github.com/Kai-Hacks-AI/KAAL/pull/5170), [#5172](https://github.com/Kai-Hacks-AI/KAAL/pull/5172) and [#5173](https://github.com/Kai-Hacks-AI/KAAL/pull/5173), and DO [#5171](https://github.com/Kai-Hacks-AI/KAAL/pull/5171), all merged on the collector `kaal/engineering/workflow-judge`.

## Test results

- CHG65 Change Cases (TC697-700, TC723, TC726, TC727) and the standing Cases of the DO (TC724 judge, TC728 verdict helper, TC725 live repository): 121 of 122 tests GREEN on the DO. The PR description of #5171 still says 110/111, the count before the effective-shell correction; 121/122 is the final count.
- TC725 (the judge on this repository requires PASS) is RED. It is declared debt: the judge FAILs on this repository (38 findings: 34 FAIL, 1 UNKNOWN; items 2, 3, 4, 8, 9 and 11 on the pre-shape workflows `kaal-guides.yml`, `kaal-hosts.yml`, `kaal-releases.yml`; drift of `kaal-hosts.yml` and `kaal-publishing.yml` from their sources; nine capabilities without a wired workflow or conf; item 5 UNKNOWN on one unclassifiable `|| true`). Nothing is tolerated or listed as a baseline.
- Other workflow Cases (standard, hosts, github, tools-through-bin) are unchanged. CHG46 GAP2 stays RED (pre-existing).
- The judge was never run in CI: no WIRE, no required check, no enforcement.

## Liked

- The CPO's review of the false PASS and false FAIL cases made the judge honest: every counter-example became an isolated Case in TC724.
- The CTO's decision "helper script, the judge only inspects" kept the judge read-only: it never runs workflow code, and the helper `derive-verdict.sh` is tested on its own (TC728).

## Learned

- A judge has two defects, a false FAIL and a false PASS, and both need their own isolated Case. Four rounds of review each found one the Cases did not.
- A new Test Case number can collide with a parallel scope (TESTS owned TC701): amend first, take the next free number (TC729 is next).
- PASS needs propagation proven: the helper's exit status reaches the job only through the effective shell (step, job defaults, workflow defaults) and without `continue-on-error`, `||`, `if` or capture. Not proven is UNKNOWN.
- A Change Case file in a DO is a PLAN amendment first, so the shell cases went to the standing TC724 only.

## Lacked

- A live run: all verdicts are from isolated trees and the repository itself, never from CI.
- Ownership evidence beyond `engineering.conf`: capabilities do not yet name their own workflow, so every capability without one is a FAIL.

## Longed For

The five-step sequence of the Owner: 2 WIRE and run in CI for a baseline, 3 ratchet (making the check required is a separate Owner decision), 4 remediation one Change per capability, 5 full enforcement. None of it is authorised.

## Closed

The Change is closed on its collector `kaal/engineering/workflow-judge`. Nothing is claimed about `main` before the promotion.
