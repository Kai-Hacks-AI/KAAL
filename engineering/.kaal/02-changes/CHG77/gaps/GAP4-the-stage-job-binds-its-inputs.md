---
id: GAP4
guid: d486288c-e5b9-4a2e-9e93-98d721ca2772
---

# GAP4 - the stage job has nothing that binds the package folder, the repository of record and the observation

**Current (main):** `PACKAGE` and `record` are shell and job values of prepare publishing; the stage job defines neither, and no shell variable crosses jobs. Nothing checks that the folder, the record and the observation Ship would be given belong together.

**Target:** the stage job defines `PACKAGE` from the same dispatch input and reconstructs the record from `publishing.json` at the checked-out revision. A block (`stage-inputs`) refuses, before Ship is called, when the observation is missing (UNKNOWN), names another repository than the record (FAIL), when the package folder is not the package Pack made (FAIL), or is not a git work tree with its history (UNKNOWN). Otherwise it gives Ship `--repository`, `--remote` and `--tag-protection`. Ship stays the judge of the gate; the workflow only produces and binds the inputs.

A declaration only: no status and no Test Case pointer.
