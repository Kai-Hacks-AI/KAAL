# C60 do

Red to green: T1922 (F254) was RED (`workflow-names.json is absent`) on the collector tip; it is GREEN with the record `engineering/placement/census/workflow-names.json`, read from `.github/workflows` (observed: one entry per workflow file, 3 `generic-name` findings equal to CTL36's `baseline.json`).

Changed: the record, and T1922 from `.red.mjs` to `.test.mjs`. No workflow, WIRE, ruleset, CTL36 or baseline change. The CPO's note stands: Release corrects the stale prose in `CTL36.md` separately, and this does not authorize the CTL36 WIRE or its activation.

The record changes in the same pull request as any WIRE that removes or renames a workflow; T1922 fails otherwise.
