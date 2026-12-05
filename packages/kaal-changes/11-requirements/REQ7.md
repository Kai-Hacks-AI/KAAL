---
id: REQ7
guid: 0a79075c-58bd-4d89-a13b-a80cbc8a1533
---

A Change has the id `CHG<n>` (the market convention of ITIL and ServiceNow), a gap `GAP<n>` and a block `BLK<n>` (for example `CHG1`, `GAP1`, `BLK2`), three letters like `REQ` and `NFR`. A Change's folder is `02-changes/CHG<n>/`, and the file name of a gap or block starts with its id (`GAP1-short-name.md`). One id names one kind of element: a Change, gap or block whose id or folder does not follow this is non-conformant. Renaming an id to this form never changes the element's guid; links by guid stay valid.

