---
id: GAP2
guid: 86641c1f-dc13-4a02-9876-272d0b102598
targets: [6ef75799-2098-4c39-8576-57a237286e62]
---

# GAP2 - A Case sets up only what its target needs

**Current:** Most Cases call `setup()` of `fixtures/pick-pack.mjs`, which runs `npm ci`, `npm pack` and an install, and the independent install T6 runs with the everyday Cases.

**Target:** `setup()` is imported only by Cases in `11-requirements/e2e/`. Every other Case imports the fixture of its tier. T6 is in `11-requirements/e2e/`.

A declaration only: no status and no Case pointer.
