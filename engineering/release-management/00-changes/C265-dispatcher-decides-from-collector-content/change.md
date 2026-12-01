# release/C265: the Dispatcher decides a promotion from the content of the collector

## Reason
Owner (Kai, 1 Dec): the PR is only the envelope; what counts is the content. Today `decide.mjs` raises a promotion only when the newest merged PR into the collector has an `ACT:` title and a `## Change` body line, and `final-step.mjs` accepts a final step only when the body chapters are exactly `## Change` then `## Records` (otherwise a silent skip, release/C23). The collector's own content already says whether it is ready: the ACT-stage controls judge it (release/CTL24 hold Act, CTL29 demand Act, CTL31 verify Act, facts in `05-src/phase/lib`, run by `run-controls-act.mjs`). The Dispatcher defines no readiness of its own: it consumes their verdicts.

## The contract
- For a KAAL collector, `decide` takes the facts of the collector's tip as plain data (the carried Changes, the applicable Cases and whether they are green, the retros and what each reflects) and the verdicts of the existing judges over them: `judgeDemandAct` (work finished, every carried Change reflected by exactly one retro) and `judgeVerifyAct` (the retro is in the form of a retro). It raises when both PASS and the collector is ahead of main; every other verdict is a named skip: FAIL and UNKNOWN never raise, and a missing or unreadable fact is UNKNOWN, never ready.
- The decision reads no PR title and no PR body. The promotion's title and `## Change` line are built from the Changes the collector carries (their ids and titles from their own `C<n>.md`).
- Reuse, do not copy: the Dispatcher imports the facts reading and the judges that `run-controls-act.mjs` uses; it adds no readiness rule. Where a judge needs a missing input, that is a Change of the capability that owns the judge, not a rule in the Dispatcher.
- Reading the collector's tip as data through GitHub belongs to Hosting (placement). If Hosting offers no such reader yet, a Hosting Change precedes this DO; the choice of reader and of the judges' home is left to the owning capabilities (Controls for any judge, Hosting for GitHub reads).
- Existing guards stay: `already-open` and `nothing-to-promote` and the seat (`seat.mjs`). Ordering, "next promotion", SYNC and merge readiness are later questions, not here.

## Equivalent protection
A collector whose ACT body is unconventional but whose content is complete is now raised; a collector whose body is conventional but whose content is incomplete is no longer raised (stricter). Nothing is loosened: both existing judges must PASS and UNKNOWN never raises. The `final` path for hotfix and WIRE classes, and the workflow triggers, are untouched.

## Cases (red drafts)
- release/T2009: a fixture collector whose last merged PR has a free-form title and body but whose content is complete (retro reflects every carried Change, Cases green) yields `raise`, with the title built from the carried Changes. Red today: it skips (`not-ready`).
- release/T2010: a fixture with the conventional `ACT:` title and `## Change` body but a carried Change reflected by no retro yields a named skip. Red today: it raises.
- release/T2011: an unreadable or missing fact (no retros readable, Cases not observed) yields UNKNOWN and no raise; and `decide` reads neither `title` nor `body` of any PR (its source holds no such read).

## Carried Cases
The Dispatcher Cases of release/C73 and release/C93 (decide, final, raise, seat) run before and after; the `final` path is unchanged and must still pass. All Cases of release-management run.

## Order
PLAN, DO, ACT into the collector `kaal/release/dispatch-from-content`, then SYNC and promotion at the CPO's timing. Behind npmjs.

## Not in this Change
No workflow, trigger, variable, ruleset or flag change; no removal of the body check of `final-step.mjs` (the event path, a later WIRE); no ordering or SYNC questions; no ACT dispatch; no change to any judge's verdict rule.
