---
id: GAP2
guid: 3f881617-80c2-44bf-ae3b-6ce279913aea
targets: [5d83e002-9cbb-4271-a243-164123cd73ee]
---

# GAP2 - GUIDES' shipped scripts and Cases do operating-system work themselves

`kaal-guides.ts`, `skill-rules.ts`, `eval-rules.ts` and the shipped `cases/self.test.ts` import `node:fs`, `node:path`, `node:child_process`, `node:os` and `node:url` and compose, split and resolve paths themselves (`path.sep` in the place rule). Each is a place where GUIDES can behave differently per host without any GUIDES Case noticing, as #5272 and the `RUN_FILE_NAME` defect (CHG27) did.
