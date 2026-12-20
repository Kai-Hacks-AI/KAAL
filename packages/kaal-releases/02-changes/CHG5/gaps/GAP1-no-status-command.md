---
id: GAP1
guid: 0842a220-5dbb-42b7-8104-89d2b9e4e9c6
targets: [0f65a503-e83f-4204-a51d-2c6194909879]
---

# GAP1 - nothing derives where a release stands from the Cases that verify it

**Current:** releases exist as objects, with no derived state.

**Target:** REQ5: `kaal-releases status --root <package> --report <file>` maps the observed results of the Cases that verify each release (roles `tag`, `referenced`, `outstanding`) to `not-started`, `open`, `ready`, `closed` or `unknown`, with findings on `closed`; missing evidence is `unknown`, except that a proven valid tag is `closed` with the missing work evidence as a finding.

A declaration only: no status and no Case pointer.
