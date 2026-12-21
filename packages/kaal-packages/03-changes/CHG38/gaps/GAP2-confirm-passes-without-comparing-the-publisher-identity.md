---
id: GAP2
guid: dd1f31b1-d5b3-4898-87f1-cd5f86a4866f
targets: [877c1fbf-15b8-46ca-a5b9-6c456b1b264f]
---

# GAP2 - Confirm of a staged release passes without comparing the repository, workflow and ref

**Current.** `correspond` compares only the parts the authorization declares. Confirm of a Ship receipt therefore PASSes in two cases, as long as the provenance is authentic and bound to the published artifact:
- the authorization declares only a provider, or only npmjs' identifiers;
- it declares no trusted publisher at all, in which case the publisher is not compared at all.

Either way, PASS establishes nothing about which repository and workflow published the release.

**Target.** For a Ship receipt, each of `provider`, `repository`, `workflow` and `ref` that the authorization does not declare is UNKNOWN and named, so Confirm is never PASS without all four. Declared parts are compared as before (REQ29), and a contradicting part is FAIL. A manual first publication, from its Pack receipt, is unchanged.

Origin: as GAP1. A declaration only: no status and no Case pointer.
