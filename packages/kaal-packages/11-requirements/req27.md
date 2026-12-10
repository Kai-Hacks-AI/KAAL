---
id: REQ27
guid: 28bd0c3b-d051-4d36-b76d-0003afcc9a7d
---

# REQ27 - Verification of a package source is separate from delivery, and PACKAGES knows no package

`verify package source <folder>` judges whether one package folder, given by the consumer, meets the package standard. The verdict is the SHARES result of that one folder (exit 0, 1, 2 or 3 per the SHARES contract) and it names the folder judged. Verification is not delivery: it makes no handoff, no tarball, no receipt, writes nothing into the folder, and reaches no registry. PACKAGES holds no list of packages, no target names and no knowledge of how a consumer finds its targets: a consumer with ten packages calls it ten times. It uses the same checks as Pick; the checks exist once.
