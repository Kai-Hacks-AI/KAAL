---
id: change/RT6
format: 4L
reflects: [change/C272]
---
Account of: I am the change thread. I planned and delivered change/C272, the control `change/verify Planned Red` (CTL12) and the planned-red contract, as a PLAN (#3293, with three amendments) and a DO (#3297) into `kaal/change/planned-red`. This is my account only: the CPO's reviews are quoted as given, and the Owner has not been asked what they lacked.

## Liked
- subject: a contract stated once and told to the two lanes that depend on it
  keeps: Engineering (C57) and Controls (C220) conformed to `kaal-change/planned-red@1` without a second round, because I sent the file, the schema and the entry shape to both threads directly.
- subject: the Case changed in the DO only after a narrow PLAN amendment
  keeps: the CPO's DO review asked for presence and empty steps, and the PLAN text, the Cases and the judge changed together in one PR, so the review was a single read.

## Learned
- subject: absent and empty are different facts
  source: the first judge treated a missing `planned-red.json` as an empty list, so an ACT could create or delete the file; the CPO found it by reading the code.
- subject: facts must be validated even when there is nothing to judge
  source: `judgeSteps` returned PASS for an empty steps list without checking the phase or the base.
- subject: a lifecycle judgment and an observed-RED judgment are two judgments
  source: the CPO asked to keep them apart (F107); the judge takes no Case result and the lane takes no phase.
- subject: one model for allowed REDs came in four steps
  source: three sources, then four, and `reference` moved from a file to the holding Change; each change reached the PLAN as an amendment before the DO.

## Lacked
- subject: a way to see the whole model before the PLAN
  decision-point: writing F98 and F106 while Kai's naming and the sources were still arriving.
  cost: three PLAN amendments and a rework of nine Cases' fixture helper.
  findable: no
  address: skill

## Longed For
- subject: counterexamples run against a judge before review
  worked-anyway: the CPO again found both defects by reading the code. A short list of hostile inputs (absent against empty, no steps, an unknown phase) in the PLAN would have caught them before the DO.

Decisions: none made, the owner decides.
