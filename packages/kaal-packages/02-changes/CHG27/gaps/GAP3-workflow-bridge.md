---
id: GAP3
guid: 5c2a8e76-0b94-4d13-a7e5-9f6d1b3c8a40
targets: [b85d7f20-4e13-4c9a-8b62-0a1e3d5c7f96]
---

# GAP3 - The package answers the workflow standard

**Current:** One script runs every Case.

**Target:** `test:source`, `test:changes` and `test:releases` are declared and together account for every Case, none twice. They are strict, and exit 2 when a scope cannot be told.
