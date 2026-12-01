# release/C265: the Dispatcher decides a promotion from the content of the collector

## Reason
Owner (Kai, 1 Dec): the PR is only the envelope; what counts is the content. Today `decide.mjs` raises a promotion only when the newest merged PR into the collector has an `ACT:` title and a `## Change` body line, and `final-step.mjs` accepts a final step only when the body chapters are exactly `## Change` then `## Records` (otherwise a silent skip, release/C23). The collector's own content already says whether it is ready: the ACT-stage controls judge it (release/CTL24 hold Act, CTL29 demand Act, CTL31 verify Act, facts in `05-src/phase/lib`, run by `run-controls-act.mjs`). The Dispatcher defines no readiness of its own: it consumes their verdicts.

## The contract
- The Dispatcher is an actor on the timelines that can start several actions; it is neither a control nor a lifecycle stage, and it does not reconstruct readiness. It consumes the verdicts of the existing ACT controls over the collector's content and only acts on them: `judgeDemandAct` (work finished, every carried Change reflected by exactly one retro) and `judgeVerifyAct` (the retro is in the form of a retro). The verdicts are produced from the collector's tip by the facts reading and the judges that `run-controls-act.mjs` already uses; `decide` receives them as plain input `verdicts: { demand, verify }`, each the answer of its judge (PASS, FAIL or UNKNOWN), and the carried Changes (ids and titles) for the promotion text.
- The decision table, subject to the existing guards (`already-open`, `nothing-to-promote`, `not-a-collector`, the seat):
  - both verdicts PASS: raise;
  - either verdict FAIL: no raise, a named skip;
  - either verdict UNKNOWN: no raise, a named skip;
  - a verdict missing (absent, undefined, or not one of PASS, FAIL, UNKNOWN): no raise, a named skip. A missing verdict is never read as PASS.
- The decision reads no PR title and no PR body. The promotion's title and `## Change` line are built from the carried Changes (their ids and titles from their own `C<n>.md`).
- Reuse, do not copy: the Dispatcher imports the facts reading and the judges that `run-controls-act.mjs` uses; it adds no readiness rule. Where a judge needs a missing input, that is a Change of the capability that owns the judge, not a rule in the Dispatcher.
- Reading the collector's tip as data through GitHub belongs to Hosting (placement). If Hosting offers no such reader yet, a Hosting Change precedes this DO; the choice of reader and of the judges' home is left to the owning capabilities (Controls for any judge, Hosting for GitHub reads).
- Ordering, "next promotion", SYNC and merge readiness are later questions, not here.

## Equivalent protection
A collector whose ACT body is unconventional but whose content is complete is now raised; a collector whose body is conventional but whose content is incomplete is no longer raised (stricter). Nothing is loosened: both existing judges must PASS and UNKNOWN never raises. The `final` path for hotfix and WIRE classes, and the workflow triggers, are untouched.

## Cases (red drafts)
- release/T2009: the table's raising row and the guards: with both verdicts PASS a collector that is ahead of main and has no open promotion is raised, and the title is built from the carried Changes whatever any PR title or body says; the same facts with the guards tripped (already open, nothing to promote, not a collector) are skipped although both verdicts PASS. Red today: there is no such decision.
- release/T2010: either verdict FAIL, or either verdict UNKNOWN, prevents raising (all four single and the combined cases), each with a named skip, even with a conventional `ACT:` title and `## Change` body on the last merged PR. Red today: the conventional body raises.
- release/T2011: a missing verdict prevents raising (no `verdicts` at all, one entry absent, one undefined, one not a verdict), and the decision reads neither `title` nor `body` of any PR (its source holds no such read). Red today: there is no such decision.

## Carried Cases
The Dispatcher Cases of release/C73 and release/C93 (decide, final, raise, seat) run before and after; the `final` path is unchanged and must still pass. All Cases of release-management run.

## Order
PLAN, DO, ACT into the collector `kaal/release/dispatch-from-content`, then SYNC and promotion at the CPO's timing. Behind npmjs.

## Not in this Change
No workflow, trigger, variable, ruleset or flag change; no removal of the body check of `final-step.mjs` (the event path, a later WIRE); no ordering or SYNC questions; no ACT dispatch; no change to any judge's verdict rule.
