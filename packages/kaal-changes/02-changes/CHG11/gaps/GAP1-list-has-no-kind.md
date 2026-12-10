---
id: GAP1
guid: 1aeb90bb-66fc-4f79-a86e-724ca29c9ddf
kind: gap
targets: [26ba57f8-c8ff-4ac4-bafa-66f8c71bdb34]
---

# GAP1 - `list` has no kind

**Current (main):** `list` takes the package and lists Changes only; it knows no kind, no Gap list and no unknown-kind error.

**Target:** `list [<kind>]` lists the kinds CHANGES owns, grouped when no kind is given, and an unknown kind is ERROR naming the valid ones.

**Blocked by:** nothing
