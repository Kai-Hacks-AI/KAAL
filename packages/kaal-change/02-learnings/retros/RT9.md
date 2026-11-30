---
id: change/RT9
format: 4L
reflects: [change/C275]
---
Account of: I am the change thread. I planned and delivered change/C275, the controls `change/verify Planned Not On Main` (CTL15) and `change/verify Regression Intake` (CTL16), as a PLAN (#3435, with three amendments before approval), a narrow PLAN amendment for the approval binding (#3449) and a DO (#3444) into `kaal/change/regression-intake`. This is my account only: the CPO's reviews are quoted as given, and the Owner has not been asked what they lacked.

## Liked
- subject: the CPO's reviews asked about authority, not about syntax
  keeps: the first review separated a claimed acceptance from a verified one, the second bound the approval to one Case and one revision, and each answer made the control harder to satisfy by assertion.
- subject: the throwaway judge that ran every parked Case before the PLAN went up
  keeps: it found Cases that could not fail or could not pass (an example that was valid, a title that contradicted its body) before any review, and it is not committed, so the DO stayed the first real judge.

## Learned
- subject: an approval is a fact about one revision, not about a person
  source: the verified fact first held only who approved; the CPO pointed out an earlier or unrelated approval could then authorize a new regression, and the fix was `accepts: { id, revision }` and a composition contract.
- subject: a later PLAN amendment changes Cases that a DO already turned green
  source: the six fixtures of T7047 to T7052 carried the binding after #3449, so T7052 was RED again against the judge until its validation was extended.
- subject: an intermediate DO commit can leave the green Cases failing
  source: T7049 went in with the destination kind check only in the last stage; I reset and rebuilt four commits so each one passed.
- subject: merging the collector into my own DO branch kept the history and the renamed Cases
  source: the amendment changed `.red.mjs` files that the DO had renamed to `.test.mjs`, and git applied it through the rename without a conflict.

## Lacked
- subject: the verified fact's shape stated in the first PLAN, with its binding
  decision-point: writing F123.
  cost: a PLAN amendment, a paused DO and a second review round.
  findable: no
  address: skill

- subject: a way to run the Cases of the whole Change at every commit of a DO, one command
  decision-point: building the DO stage by stage.
  cost: a commit that left a green Case failing, found only when I ran all Cases at the end.
  findable: no
  address: script

## Longed For
- subject: a rule in the PLAN that every fact an authority supplies names what it is bound to
  worked-anyway: the CPO's review found it in time. A short checklist (who, what, which revision) at the PLAN stage would have put the binding in the first version.

Decisions: none made, the owner decides.
