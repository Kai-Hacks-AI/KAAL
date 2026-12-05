---
id: REQ1
guid: 9c801e33-1d2e-4f5a-9885-544cbbf7d50d
---

`kaal-guards protect <subject>` exercises every safeguard assigned to that subject in a `guards.json` in the scanned tree, each from the folder that declares it. The report names the subject, and for each safeguard its folder, name and command, and lists the subjects the tree declares as facts, so a consumer can see which safeguards protect an operation.

**Verified by:** A subject declared in two nested folders and a second subject: only the requested subject's safeguards run, each in its own folder, and the report lists both subjects.
