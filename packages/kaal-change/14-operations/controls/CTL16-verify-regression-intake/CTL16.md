---
id: change/CTL16
title: verify Regression Intake
description: It reveals when a regression is accepted into its element without proof, a verified approval or a PLAN.
type: detective
status: designed
has: [change/I41]
evidence: [fixture:6]
---
# change/CTL16 verify Regression Intake

A detective control, advisory. For the intake of one regression, on facts (`phase`, `found`, the Change's `revisions`, the two Testing run records of those revisions, the `destination` element, the claimed `acceptance` and the `verified` approval), it says PASS (the Case is GREEN at the starting revision and RED at the head, one existing control or defect holds it, the claimed reason and exit are given, a verified principal approval of role `owner` or `cpo` by the claimed person exists, and the phase is a PLAN or a PLAN amendment), FAIL naming each finding, sorted (`not-a-regression`, `run-mismatch`, `no-destination`, `unknown-element`, `not-accepted`, `acceptance-not-verified`, `approver-mismatch`, `accepter-not-principal`, `no-reason`, `no-exit`, `intake-outside-plan`), or UNKNOWN with its cause (an invalid fact), never a pass.

The acceptance written in the PLAN is only a claim. The verified fact is supplied from outside: Hosting reads the review, the instance's setup maps the login to a role, and Engineering's composition passes both in. An allowance is effective only on a PASS. This package reads no platform and names no login. It gates nothing.

Judge: `lib/regression-intake.mjs` (`judgeRegressionIntake`). The entry and the facts belong to Engineering's composition; this record declares no entry and no flag.
