---
id: change/CTL16
title: verify Regression Intake
description: It reveals when a regression is accepted into its element without proof, a verified approval or a PLAN.
type: detective
status: designed
has: [change/I41]
evidence: [fixture:7]
---
# change/CTL16 verify Regression Intake

A detective control, advisory. For the intake of one regression, on facts (`phase`, `found`, the Change's `revisions`, the two Testing run records of those revisions, the `destination` element, the claimed `acceptance` and the `verified` approval), it says PASS (the Case is GREEN at the starting revision and RED at the head, one existing control or defect holds it, the claimed reason and exit are given, a verified principal approval of role `owner` or `cpo` by the claimed person exists and is bound to this Case and to the revision that carries the acceptance, and the phase is a PLAN or a PLAN amendment), FAIL naming each finding, sorted (`not-a-regression`, `run-mismatch`, `no-destination`, `unknown-element`, `not-accepted`, `acceptance-not-verified`, `approval-for-other-case`, `approval-for-other-revision`, `approver-mismatch`, `accepter-not-principal`, `no-reason`, `no-exit`, `intake-outside-plan`), or UNKNOWN with its cause (an invalid fact), never a pass.

The acceptance written in the PLAN is only a claim. The verified fact is supplied from outside: Hosting reads the review, the instance's setup maps the login to a role, and Engineering's composition passes both in. An allowance is effective only on a PASS. This package reads no platform and names no login. It gates nothing.

## Composition contract (change/F129, F130)

An approval is a fact about one revision of one pull request, so an earlier or unrelated approval does not authorize a new regression. The composition (Engineering) passes, for each regression acceptance:

- `acceptance.revision`: the head revision of the PLAN pull request that carries the acceptance record.
- `verified.by`, `verified.approved`: from the principal's latest review of that pull request, read by Hosting.
- `verified.role`: from the instance's login to role map, never from the claim.
- `verified.accepts.revision`: the commit id the review was given on, as read from the review, never the current head.
- `verified.accepts.id`: the Case id of the acceptance record read from the file at that commit, never from the current file.

A review or a record that cannot be read is `verified: null` or UNKNOWN, never a guess. An approval given on an earlier commit has a different `accepts.revision` and fails; a later push that changes the acceptance carries a new `revision` and needs a new approval. The two binding findings are made only when the approval is given; an approval absent or not given is `acceptance-not-verified` alone.

Judge: `lib/regression-intake.mjs` (`judgeRegressionIntake`). The entry and the facts belong to Engineering's composition; this record declares no entry and no flag.
