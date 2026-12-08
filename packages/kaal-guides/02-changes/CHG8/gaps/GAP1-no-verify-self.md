---
id: GAP1
guid: 9eed892a-950f-41af-9e3d-957a6ad0b29b
targets: [056129f5-2823-4255-9f81-c86e401e4774]
---

# GAP1 - GUIDES has no verify self

**Current:** `kaal-guides verify self` is not a command: `self` is read as a folder to verify, so the answer is a missing directory.

**Target:** `verify self` runs the shipped self-check Cases and prints one result as REQ9 states.
