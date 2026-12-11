---
id: GAP2
guid: f72de0d1-fc83-4d75-9206-905dff3de915
---

# GAP2 - the workflow reads the dist-tags in a shape the registry does not give

**Current (main):** the workflow reads `.["dist-tags"].latest` from the output of `npm view <name>@<version> dist-tags --json`, which is the dist-tag map itself. `latest` is always empty, so a prerelease on `latest` is never seen.

**Policy:** applied from 0.0.1; `latest` on a prerelease below 0.0.1 is irrelevant.

**Target:** the workflow reads the dist-tags as the registry states them.

A declaration only: no status and no Case pointer.
