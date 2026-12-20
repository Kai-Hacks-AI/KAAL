---
id: GAP3
guid: 3e78a29c-9fd1-46f4-9ea4-23753308ee9e
kind: gap
targets: [d7680c89-357a-4b5b-a077-8aac4b2fa311]
---

# GAP3 - A folder cannot say what may change in it

**Current (main):** nothing says which types of change a folder allows; whether a path is a protected space is only the reader's knowledge.

**Target:** `<folder>/.kaal/config/changes.conf` lists the allowed types (`standard:wire`, `emergency`, `normal`); the nearest file decides, and the base governs a delivery.
