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

The table lookup also reads inherited names. A declared provider `constructor` selects `Object` as a table entry, and Confirm throws `table.workflow is not a function`. This happens for a staged release and for a manual first publication alike.

**Target.** For a Ship receipt, each of `provider`, `repository`, `workflow` and `ref` that the authorization does not declare or declares only as whitespace, is UNKNOWN and named and is not compared, so Confirm is never PASS without all four. Declared parts are compared as before (REQ29), and a contradicting part is FAIL.

The provider is looked up among the table's own entries only, so an inherited name is a provider the table does not know. Against observations that establish `github-actions`, it is FAIL, as REQ29 states, and Confirm answers on both paths. Apart from that, a manual first publication, from its Pack receipt, is unchanged.

Origin: as GAP1. A declaration only: no status and no Case pointer.
