---
id: GAP2
guid: f739a15e-eb2b-469f-a4df-533a93815111
targets: [6b623947-a2d2-4354-9009-c4a28396ea4c]
---

# GAP2 - PACKAGES builds itself to the same content

**Current:** PACKAGES has no build, so nothing is built from its source.

**Target:** Running the TypeScript source with Node, Pick builds PACKAGES. Running the built package, Pick builds it again from the same source. The two builds give the same content, and the built command runs. The artifact that Pack packs from that build holds JavaScript and no TypeScript implementation source (declaration files are allowed).

A declaration only: no status and no Case pointer.
