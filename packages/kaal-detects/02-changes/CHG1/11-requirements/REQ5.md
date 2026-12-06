---
id: REQ5
guid: a197434c-9f8a-4a70-9bfb-54b5ba8de072
---

`kaal-detects list <folder>` reads every `BUG<n>` folder under a `15-defects` folder and prints one SHARES result whose `detail` lists, per Defect, id, guid, declared paths and known-red Case guids. It exits with the SHARES codes: 0 when every Defect is read, 2 UNKNOWN when any record or list is missing or unreadable (that Defect is named, never skipped), 3 ERROR when the folder cannot be read. It changes nothing.

**Verified by:** the built command over a fixture folder (`test-cases/REQ5.test.ts`).
