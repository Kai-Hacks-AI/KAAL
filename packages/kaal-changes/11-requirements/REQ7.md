---
id: REQ7
guid: 0a79075c-58bd-4d89-a13b-a80cbc8a1533
---

A Change has the id `CHG<n>` (the market convention of ITIL and ServiceNow), a gap `GAP<n>` and a block `BLK<n>` (for example `CHG1`, `GAP1`, `BLK2`), three letters like `REQ` and `NFR`. A Change's folder is `02-changes/CHG<n>/`, and the file name of a gap or block starts with its id (`GAP1-short-name.md`). A Change, gap or block whose id or folder does not match is flagged by K8, so one id names one kind of element.

**Verified by:** K8 on run-time packages: a Change, gaps and blocks with conforming ids (none flagged), and one with the old one-letter ids (flagged).
