# ACT - kaal-plans CHG6, the package declares its standard test scripts

This retrospective covers [PLANS CHG6](../../../../../../../packages/kaal-plans/02-changes/CHG6/plan.md): the PLAN [#4776](https://github.com/Kai-Hacks-AI/KAAL/pull/4776), its amendment 1 [#4797](https://github.com/Kai-Hacks-AI/KAAL/pull/4797) and the DO [#4787](https://github.com/Kai-Hacks-AI/KAAL/pull/4787). The request was a working GitHub UI for PLANS; the package side of it is the two scripts. GAP1 and its change Case TC28 were kept through the DO and retire here, their history in the PRs above.

## Liked

The first PLAN took the smallest step to the UI: two scripts and nothing else. The CPO's reviews made each artifact smaller or sharper: a plan carries no status, the Cases judge what the scripts run and not their wording, and PLANS reads gap evidence without defining closure.

## Learned

- A Case that judges a script must expand what it runs, not read its text; it must not run the script it belongs to.
- A requirement that says "stale" for a GREEN change Case contradicted delivery derived from evidence; it needed its own PLAN amendment before the DO.
- Exit 1 alone cannot tell an assertion failure from an execution error (CTO observation). The P2 check treats exit 0 and 1 as outcomes, so a broken Case file that exits 1 reads as RED, not as no outcome.

## Lacked

The Engineering rows (`KAAL plans`: identify, information rows, prepare, verify self, change, standard) do not exist; BLK1 stays UNKNOWN until Engineering supplies the workflow and a WIRE is authorised. `test:changes` stays RED on the old C1 work (G2, G3, B1, B3, B4) and the CHG4 release Cases are UNKNOWN. `verify <plan.md>`, `blocks:` on blocks, `kaal-plans list [kind]`, a Case that verifies a Plan, and the removal of gaps from PLANS are separate Changes, not started. CHG5's `plan.md` still carries a Status section.

## Longed For

Engineering's rows on a pull request that touches PLANS, a precise way to tell a Case's execution error from an assertion failure, and the old C1 gaps closed or retired so `test:changes` can pass.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset, WIRE or migration was done.
