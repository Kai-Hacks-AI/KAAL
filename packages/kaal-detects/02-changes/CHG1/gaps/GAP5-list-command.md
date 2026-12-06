---
id: GAP5
guid: 78f09fda-13de-48f2-a50b-ebc284b1b989
targets: [a197434c-9f8a-4a70-9bfb-54b5ba8de072]
---

# GAP5 - list command

**Targets:** REQ5

**Current (main):** The package does not exist. The training Defects (draft PRs #4144 BUG2, #4145 BUG1) are plain files in `engineering/.kaal/15-defects/` in an interim format that nothing reads; legacy `kaal-defect` is prior art, not a requirement.

**Target:** `kaal-detects list <folder>` reads every `BUG<n>` folder under a `15-defects` folder and prints one SHARES result whose `detail` lists, per Defect, id, guid, declared paths and known-red Case guids. It exits with the SHARES codes: 0 when every Defect is read, 2 UNKNOWN when any record or list is missing or unreadable (that Defect is named, never skipped), 3 ERROR when the folder cannot be read. It changes nothing.
