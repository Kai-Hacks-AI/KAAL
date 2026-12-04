---
id: G1
guid: a0c0f4af-637b-42a0-bc27-deb2019160a4
targets: [7385451f-fb02-42b7-82d7-941bf189ea0c, 8d149bb0-4873-4d7c-8d6d-b2afe2706572, 342beafc-b62a-4bc0-81a8-3eab76edc331, 44399bc1-697d-4ab8-9681-415757825dae]
---

# G1 - no change container standard

**Current (main):** No container standard exists. Each package places its Change as its author chose; the specimens [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807), [#3808](https://github.com/Kai-Hacks-AI/KAAL/pull/3808) and [#3809](https://github.com/Kai-Hacks-AI/KAAL/pull/3809) differ (the whole intent, requirements and architecture inside the Change, target Cases inside the Change, Change content under `.kaal/`, elements without id and guid).

**Target:** `references/change.md` declares the container, and the conformance Cases K1 to K3 are GREEN on a conforming package.

**Delivery:** the minimal reference that declares `change-container` is delivered by C2 (guid 11809b0b-4af1-4878-a259-1d7ac34ebe09) ahead of this Change; this gap closes only when the full standard exists and K1 to K3 are GREEN.

**Blocked by:** B2 (what the planning content states)
