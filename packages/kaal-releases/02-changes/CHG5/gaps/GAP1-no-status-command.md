---
id: GAP1
guid: 0842a220-5dbb-42b7-8104-89d2b9e4e9c6
targets: [0f65a503-e83f-4204-a51d-2c6194909879]
---

# GAP1 - RELEASES cannot say whether a release is not started, open or closed

**Current:** releases exist as `02-releases/.../release.md`, with no derived status.

**Target:** REQ5: `kaal-releases status --root <package> --changes <file>` gives each release object `not-started`, `open`, `closed` or `unknown` by two generic Tests (Started: a Change targets it; Delivered: all targeting Changes are delivered), under the SHARES contract.

A declaration only: no status and no Case pointer.
