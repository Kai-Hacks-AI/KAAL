---
id: GAP1
guid: 80bee282-3950-41b9-a7a8-fef5f200ab3b
---

# GAP1 - a release tag exists and identifies the authorized source revision

**Current (main):** `kaal-publishing.yml` stages after the guard proves the authorization names a source revision that main descends from with the package unchanged since. Nothing requires a release tag: HOSTS 0.0.1-rc.1 was staged and published with none (only `rc.0` of HOSTS and SHARES are tagged).

**Target:** before anything can stage (before Pick, before any registry action) the workflow derives the expected tag `<package name>@<version>` from the package, requires it to match `releaseTagPattern` of `publishing.json`, requires the tag to exist, and requires it to resolve (annotated tags dereferenced) to exactly the authorization's `sourceRevision` M. A missing tag, a tag on any other commit and a name outside the protected pattern are each a FAIL that names the tag and both commits. The checkout fetches tags.

A declaration only: no status and no Test Case pointer.

**Amendment 3:** the target stands. How the tag's commit is established changes: it is PACKAGES' `verify package tag` against the repository of record, not a resolution in the workflow ([GAP8](GAP8-tag-correspondence-is-packages.md)).
