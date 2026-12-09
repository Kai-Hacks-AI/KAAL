---
id: GAP1
guid: a81b5a37-5424-41fa-9d11-3345c6673ccc
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - RELEASES cannot tell whether a delivery fits its route

**Current:** no route declaration, no resolution, no command.

**Target:** REQ3: a folder declares its route in `.kaal/config/release.conf`, the nearest config wins and may only tighten its ancestor, steps a route names are reserved to its paths on both hops, an unconfigured path is ungoverned, and `kaal-releases route` answers PASS, FAIL or UNKNOWN for a delivery (from, into, paths) under the SHARES contract.

A declaration only: no status and no Case pointer.
