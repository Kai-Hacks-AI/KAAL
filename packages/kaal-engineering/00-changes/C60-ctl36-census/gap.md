# C60 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G150 | F254 | `04-controls/CTL36-verify-workflow-names/baseline.json` lists 3 `generic-name` findings; the judge over `.github/workflows` finds the same 3 today (observed); the workflows are 24 files | no record lists every workflow with its name and finding, so "the census is complete" is a claim, not a checked fact, and it drifts with each WIRE that removes a workflow |

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G166 | F254 | the census record `workflow-names.json` is a maintained snapshot of the workflow files, compared with the live files by T1922 | any Change in another capability that adds, removes or renames a workflow turns T1922 red, so a compliant Change needs maintenance of the census; closed by discovery, with the baseline the only maintained list |
