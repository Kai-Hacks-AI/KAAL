---
id: GAP1
guid: 0842a220-5dbb-42b7-8104-89d2b9e4e9c6
targets: [0f65a503-e83f-4204-a51d-2c6194909879]
---

# GAP1 - RELEASES cannot say which of its releases are open

**Current:** releases exist as `02-releases/.../release.md`, with no way to list the ones not yet delivered.

**Target:** REQ5: `kaal-releases open --root <checkout> --report <observer-report>` lists the releases whose verifying Cases are not all GREEN, under the SHARES contract.

A declaration only: no status and no Case pointer.
