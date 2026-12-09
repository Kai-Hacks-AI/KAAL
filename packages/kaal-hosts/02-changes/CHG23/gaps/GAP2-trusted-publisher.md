---
id: GAP2
guid: 7bb90aa3-e9b1-4eab-936f-ba94f46f9c12
targets: [4f4c72da-be4b-4477-bf09-05b92060956c]
---

# GAP2 - HOSTS cannot read the trusted publisher configuration of an npmjs package

**Current:** HOSTS cannot say which trusted publisher, workflow, environment and permissions an npmjs package has; a declaration cannot stand in for it.

**Target:** `listTrustedPublishers(name, options)` returns the configurations npm lists for the package, as npm states them, or UNKNOWN with the reason. No configuration is PASS with an empty list only when npm answered successfully with none.

A declaration only: no status and no Case pointer.
