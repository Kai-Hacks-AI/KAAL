---
id: REQ28
guid: 30276fbe-1026-4322-b549-ea36f4b3cfd7
---

# REQ28 - Verification of a distributable artifact is independent of the source

`verify package artifact <artifact>` judges whether one distributable artifact (the tarball Pack makes, or any tarball the consumer names) meets the package standard, from the artifact alone: its identity, its content, and what it must not hold. It needs neither the source folder nor a Pack receipt. The verdict is a SHARES result naming the artifact and its integrity. It is read only and initiates no delivery: no Ship, no Confirm, no registry call. It uses the same checks as source verification and Pack's own checks; the checks exist once. Confirm stays what it is: evidence that a delivery matches its authorization.
