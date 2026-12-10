---
id: GAP1
guid: b2a890a3-d367-42e1-af3f-e541f66dc09f
targets: [d68e7ee7-b7ef-4345-a7ac-ef50beae971c]
---

# GAP1 - HOSTS cannot list tags at a revision or resolve a revision

**Current:** Callers spawn `git tag --points-at` and `git rev-parse` themselves.

**Target:** `gitTagsAt(repo, revision)` lists the tags that point at a revision, and `gitResolve(repo, revision)` returns the commit it names. (PACKAGES GT1)

A declaration only: no status and no Case pointer.
