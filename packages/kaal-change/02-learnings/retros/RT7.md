---
id: change/RT7
format: 4L
reflects: [change/C273]
---
Account of: I am the change thread. I planned and delivered change/C273, the control `change/verify Entry` (CTL13) and Change's test driven method (no change without red), as a PLAN (#3370, with four amendments), a narrow PLAN amendment (#3382) and a DO (#3381) into `kaal/change/tdd-method`. This is my account only: the CPO's reviews are quoted as given, and the Owner has not been asked what they lacked.

## Liked
- subject: the CPO's evidence questions, asked one at a time
  keeps: each review narrowed the same gap (a flag, then an observation, then a run record at the starting revision), so each amendment made the contract smaller and more honest, and the final PLAN says that Testing executes and Change only judges.
- subject: a Case changed during a DO goes through a narrow PLAN amendment first
  keeps: the T7036 defect was fixed in #3382 on its own, and the DO was rebuilt on it, so the DO held only what the PLAN promised.

## Learned
- subject: a Case that contradicts itself is found only when a judge runs against it
  source: T7036 listed the default facts as invalid and asserted the same facts as `no-claim`; both were parked RED, so nothing ran them until the DO.
- subject: a PR head can be reported against an older head
  source: several failed checks named a revision that had been superseded, and the Branching aggregate failed on cancelled runs that a new run replaced.
- subject: toggling draft and auto-merge cancels the running checks
  source: after converting the DO to draft and back, the Branching aggregate read as failed until the re-run finished.

## Lacked
- subject: a way to run a parked Case against a stub before the DO
  decision-point: writing T7036 in the PLAN.
  cost: a contradiction found only in the DO, which put the DO on hold and needed a second PR.
  findable: no
  address: script

- subject: a push check before a force update of my own branch
  decision-point: rebuilding the DO on the collector.
  cost: the first push was rejected, and for a few minutes the old head had auto-merge enabled until I turned it off.
  findable: no
  address: script

## Longed For
- subject: Cases run against a throwaway judge at PLAN time
  worked-anyway: the CPO and the Cases found the issues in time. A stub that makes each parked Case at least loadable and self-consistent would have found T7036 in the PLAN, as RT6 also suggested for hostile inputs.

Decisions: none made, the owner decides.
