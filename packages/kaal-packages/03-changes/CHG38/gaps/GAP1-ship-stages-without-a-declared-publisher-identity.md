---
id: GAP1
guid: 6b671cf7-2d8d-4d0d-9005-96e93572ab69
targets: [877c1fbf-15b8-46ca-a5b9-6c456b1b264f]
---

# GAP1 - Ship stages a release whose authorization does not name the publisher it expects

**Current.** Ship to a registry binds the name, version, integrity, destination and dist-tag of the authorization. It never reads `trustedPublisher`, so it stages a release whose authorization declares no repository, workflow or ref, or names a provider Confirm's table does not know. One example is the rc.1 authorization's `"GitHub Actions"`, where the table key is `github-actions`. The missing identity is found, if at all, only at Confirm, after the Owner has approved the publication on npmjs.

**Target.** Before npm is asked, Ship refuses with FAIL an authorization whose `trustedPublisher` is missing, is not an object, or lacks any of `provider`, `repository`, `workflow` and `ref` as meaningful text, that is, not empty and not only whitespace. It also refuses a `provider` that is not one of the correspondence table's own entries, including names every object inherits, such as `constructor`, `toString` and `__proto__`. The refusal names every such part. A complete declaration stages as before, and a local delivery is unchanged.

Origin: the CPO's order on #5226 (2026-12-21), step 2, and Engineering CHG43's recorded gap ("nothing requires the authorization to declare the repository and the workflow"). A declaration only: no status and no Case pointer.
