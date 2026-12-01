---
id: change/RT8
format: 4L
reflects: [change/C274]
---
Account of: I am the change thread. I planned and delivered change/C274, the control `change/verify Red Added` (CTL14) and the rule that a planned-red entry is added only in a PLAN, as a PLAN (#3400, with two narrow amendments) and a DO (#3414, with one evidence amendment) into `kaal/change/red-added-in-plan`. This is my account only: the CPO's reviews are quoted as given, and the Owner has not been asked what they lacked.

## Liked
- subject: the CPO narrowed the PLAN to the one kind Change owns
  keeps: `regression-red` had no agreed owner, so CTL14 does not encode it, and the PLAN says so; a disputed ownership never reached the judge.
- subject: the DO evidence note (DO.md) per Case
  keeps: it states which Cases were observed RED and which one was already GREEN, so no claim rests on a transition that did not happen.

## Learned
- subject: a Case can be green on arrival and still be worth keeping
  source: T7042 (removal, no change, empty file) passed against the previous judge, because that judge only judged growth; it is regression coverage, not evidence of missing behaviour.
- subject: sed on a Case can make an invalid input valid
  source: replacing the regression list in T7043 with `list('planned', [1])` produced the valid default, which could never be UNKNOWN; the CPO found it in review.
- subject: the merge method is part of the flow
  source: enabling auto-merge as a merge commit failed Branching on a collector that lands by squash.

## Lacked
- subject: a check that every invalid-input example in a Case differs from the valid default
  decision-point: narrowing the Cases in the PLAN amendment.
  cost: one more review round for a Case that contradicted its title.
  findable: no
  address: script

- subject: a default merge method for collector PRs in my tooling
  decision-point: enabling auto-merge on the DO.
  cost: a failed Branching run and a second enable, with cancelled runs that looked like failures.
  findable: yes
  address: skill

## Longed For
- subject: staging a judge so that each Case goes RED before it goes GREEN
  worked-anyway: I built five judge versions by hand and recorded the one Case that was green on arrival; a planned order of Cases, written in the PLAN, would have shown that T7042 could not be RED.

Decisions: none made, the owner decides.
