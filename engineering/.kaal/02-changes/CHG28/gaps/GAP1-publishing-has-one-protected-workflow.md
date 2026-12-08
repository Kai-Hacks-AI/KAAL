---
id: GAP1
guid: a35d8f42-6e0c-4b7b-8d13-5f2c9e1b4a60
---

# GAP1 - there is no protected place that stages a package on npmjs

**Current (main):** no workflow publishes; a publish is a person's command with a personal token.

**Target:** one workflow, `KAAL publishing`, stages a package (`npm stage publish`, by OIDC with provenance) only from a Ship-verified artifact the Owner's authorization names; the Owner approves on npmjs, and a later Confirm run reads the registry. It cannot publish directly.

A declaration only: no status and no Case pointer.
