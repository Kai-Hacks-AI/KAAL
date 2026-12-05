---
id: GAP1
guid: a849268b-178d-4aab-8ad6-661d7d393948
targets: [0358b3b8-6d69-48a3-a723-e28f0f4b3697]
---

# GAP1 - the T id family

**Targets:** REQ16

**Current (main):** Nothing on `main` states the `T` family, and no check flags a Case whose id is not `TC<n>`.

**Target:** `kaal-tests check-test-cases` reports a Case with an id not of the shape `TC<n>` as `case-id-invalid`, and REQ16 states the family and its owner.
