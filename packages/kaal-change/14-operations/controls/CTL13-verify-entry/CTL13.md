---
id: change/CTL13
title: verify Entry
description: It reveals when a PLAN is not ready to begin: no claim, no Case that Testing observed RED at the starting revision, or a debt without its accepted entry.
type: detective
status: designed
has: [change/I39]
evidence: [fixture:5]
---
# change/CTL13 verify Entry

A detective control, advisory. It is the entry condition of Change's test driven method: no work, by an agent or a human, without a claim and a Case that went red first. For the claims of a PLAN (sources `intent`, `functional`, `non-functional`, `architecture`, `operations`, `defects`), their Cases, Testing's run record of those Cases at the Change's starting revision (`kaal-testing/run@1`) and the ratchet's accepted record (`kaal-controls/accepted-red@1`), it says PASS, FAIL naming each finding (`no-claim`, `unknown-source`, `claim-without-case`, `case-not-red`, `run-mismatch`, `debt-not-accepted`), or UNKNOWN with its cause (no run record, a run that did not complete, no examined revision, a Case with no outcome, an accepted record of another schema), never a pass. A refactoring is not exempt, and an accepted debt still needs its RED in the run: the accepted entry never stands in for the run. It observes nothing and runs nothing; Testing executes and retains the evidence, and Engineering's lane carries the record. It gates nothing.

Judge: `lib/entry.mjs`. The run record is Testing's own Change and the entry, the facts and any Guard answer belong to Engineering's, Testing's and Guard's Changes; this record declares no entry and no flag.
