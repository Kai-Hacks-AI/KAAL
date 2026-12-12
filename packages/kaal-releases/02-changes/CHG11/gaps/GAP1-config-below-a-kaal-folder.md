---
id: GAP1
guid: 3856808f-40fb-497d-8e99-e4c055085380
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - a route config below a `.kaal` folder is never discovered

**Current:** discovery reads `<folder>/.kaal/config/release.conf` and never descends into a `.kaal` folder, so a config at `.kaal/changes/<cap>/.kaal/config/release.conf` is not found and the ACT files of a capability cannot be governed.

**Target:** REQ3 amended: discovery also finds a config in a folder below a `.kaal` folder (not inside its `config` folder), and a path under that folder is governed by it, nearest first.

A declaration only: no status and no Case pointer.
