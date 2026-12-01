# C60 change

## Design

A census record `engineering/placement/census/workflow-names.json`, schema `kaal-engineering/census-workflow-names@1`: one entry per `.github/workflows/*.yml`, sorted by file: `{ file, name, finding }`, `finding` being `generic-name`, `missing-name`, `duplicate-name` or null. It is read from the workflow files and is advisory evidence, not enforcement.

The Case compares the record with the files read now, and the record's findings with CTL36's `baseline.json`: equal, so the baseline is neither short (an unlisted finding) nor stale (a renamed or removed workflow). The record is updated in the same pull request that removes or renames a workflow (a WIRE), as the baseline is.

Observed today, not estimated: 24 workflow files, 3 findings, equal to the baseline. `CTL36.md` still says "five" in its prose; that is Release's file, so I report it to Release and do not edit it.

## One new Case

T1922 (F254), RED in this PLAN (`.red.mjs`): the record is absent.

## Not here

No WIRE, ruleset, workflow or baseline change; no change to CTL36 or its judge (Release). The WIRE that makes CTL36 operational is Release's and needs the Owner's go.

## Amendment 1 (RIGID, Kai 12-01): discovery, not a maintained record

The frozen record above is brittle. T1922 compares it with the live files, so on the collector tree and on the SYNC tree no single record is right; main removed lineage-synchronization.yml and renamed sync workflows (C229), and the SYNC went red on T1922 and pull/T37 (via pull/T34). The control is not weakened: the naming policy and the accepted baseline stay rigid. The accidental brittleness goes.

Design: F254 is rewritten. Engineering's discovery `engineering/placement/census/discover.mjs` reads the workflow files of any folder (composing Release's pure `readWorkflows` and `workflowNamesFindings`) and returns `{ items, findings }` or `{ unknown }`. The verdict is Controls' ratchet (`judgeRun`) over those findings, the baseline and the previous baseline. The record `workflow-names.json` is dropped.

New Cases, RED in this PLAN (`.red.mjs`, RED because `discover.mjs` is absent): T2040 add compliant PASS, T2041 remove compliant PASS, T2042 rename compliant PASS, T2043 new noncompliance FAIL, T2044 accepted noncompliance gone requires baseline reduction (FAIL, then PASS spent), T2045 undiscoverable UNKNOWN. All six are GREEN in a scratch tree that has `discover.mjs`.

The DO adds `discover.mjs`, renames T2040 to T2045 to `.test.mjs`, retires T1922 (its two assertions become F254 clauses 3 to 6) and deletes `workflow-names.json`. This amends the DO text above: no record is updated by any WIRE.

Not here: no WIRE, ruleset, workflow, baseline or CTL36 change. Moving discovery out of Release's source folder is a later Change.
