# C60 do

Red to green: T1922 (F254) was RED (`workflow-names.json is absent`) on the collector tip; it is GREEN with the record `engineering/placement/census/workflow-names.json`, read from `.github/workflows` (observed: one entry per workflow file, 3 `generic-name` findings equal to CTL36's `baseline.json`).

Changed: the record, and T1922 from `.red.mjs` to `.test.mjs`. No workflow, WIRE, ruleset, CTL36 or baseline change. The CPO's note stands: Release corrects the stale prose in `CTL36.md` separately, and this does not authorize the CTL36 WIRE or its activation.

The record changes in the same pull request as any WIRE that removes or renames a workflow; T1922 fails otherwise.

## Amendment 1 DO (RIGID)

Red to green: T2040 to T2045 (F254) were RED (`discover.mjs` absent) on the collector tip; they are GREEN with `engineering/placement/census/discover.mjs`, which composes Release's pure `readWorkflows` and `workflowNamesFindings` and returns `{ items, findings }` or `{ unknown }`. Each Case runs the real discovery over a fixture folder and Controls' `judgeRun` over its findings.

Changed: `discover.mjs` added; T2040 to T2045 renamed from `.red.mjs` to `.test.mjs`; T1922 retired (its two assertions are F254 clauses 3 to 6 and are covered by T2040 to T2045); the record `workflow-names.json` deleted. The paragraph above, that a WIRE updates the record, no longer applies: no record exists, so no Change in another capability needs to touch CTL36.

Not changed: the naming policy, the accepted baseline, `judge-workflow-names.mjs`, CTL36, any workflow, WIRE, ruleset or activation.
