---
id: GAP2
guid: d3ae8472-d58a-474b-bd04-0267eace558a
targets: [d68e7ee7-b7ef-4345-a7ac-ef50beae971c]
---

# GAP2 - HOSTS cannot export a revision's tree

**Current:** Callers run `git archive` and read binary stdout themselves.

**Target:** `gitExport(repo, revision, file)` writes the source tree of a revision to an archive file, without touching the working tree. (GT2)

A declaration only: no status and no Case pointer.
