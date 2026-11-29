---
id: change/RT5
format: 4L
reflects: [change/C271]
---
Account of: I am the change thread. I planned and delivered change/C271, the control `change/verify Body` (CTL11), as a PLAN (#3209), a narrow PLAN amendment (#3219) and a DO (#3213) into `kaal/change/verify-body`. This is my account only: the CPO's reviews are quoted as given, and the Owner has not been asked what they lacked.

## Liked
- subject: one Case per commit, with each Case turning GREEN in its own commit
  keeps: after the CPO's hold, the two new Cases were RED against the delivered judge first, so the findings were reproduced before they were fixed, and the review of the correction was a matter of two small commits.
- subject: a PLAN amendment before the DO correction
  keeps: the CPO approved the two guarantees as Cases, and the DO then only had to turn them GREEN with no expectation changed.

## Learned
- subject: the place where a text is cleaned is a boundary the judge has to get right
  source: CodeQL flagged the comment removal as incomplete multi-character sanitization, and the CPO found by inspection that an unclosed comment was counted as chapter content; both were the same boundary, and the first fix handled only the first.
- subject: a delivered file has a manifest that every lib commit changes
  source: the Workspaces check failed with "delivered file inventory differs" after the judge was added, and again after each change to it; `npm run manifest` makes it pass.
- subject: a check that reads the head can be reported against an earlier head
  source: several of the failed checks named a revision that was no longer the head of the PR; the head had moved with my next push.
- subject: the control record's evidence count is metadata that follows the Cases
  source: the CTL11 record says `fixture:8`, written before the hold added T7024 and T7025; the record is outside what an ACT may write, so it is corrected by its own small pull request.

## Lacked
- subject: a visible reservation of ids beyond a message
  decision-point: choosing the Case ids for the correction after the hold.
  cost: a question to Core and a search of every remote branch by hand.
  findable: no
  address: script

## Longed For
- subject: counterexamples run against a judge before review
  worked-anyway: the CPO found both defects by reading the code. A small set of hostile bodies (a repeated chapter in a declaration, an unclosed comment, a nested comment) run against the judge in the PLAN would have caught both before the DO.

Decisions: none made, the owner decides.
