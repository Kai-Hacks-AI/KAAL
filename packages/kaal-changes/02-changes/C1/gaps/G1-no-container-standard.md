---
id: G1
guid: a0c0f4af-637b-42a0-bc27-deb2019160a4
case: [55084f06-fffb-4e8f-8f41-b6f93fa7fd84, 1274065c-96f5-4774-b8e6-62830d362f67, b543c311-85fc-49a5-911e-c7f7ec7c8234]
---

# G1 - no change container standard

**Serves:** REQ1 to REQ4

**Current (main):** No container standard exists. Each package places its Change as its author chose; the specimens [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807), [#3808](https://github.com/Kai-Hacks-AI/KAAL/pull/3808) and [#3809](https://github.com/Kai-Hacks-AI/KAAL/pull/3809) differ (the whole intent, requirements and architecture inside the Change, target Cases inside the Change, Change content under `.kaal/`, elements without id and guid).

**Target:** `references/change.md` declares the container, and the conformance Cases K1 to K3 are GREEN on a conforming package.

**Delivery:** the minimal reference that declares `change-container` is delivered by C2 (guid 11809b0b-4af1-4878-a259-1d7ac34ebe09) ahead of this Change; this gap closes only when the full standard exists and K1 to K3 are GREEN.

**RED Cases (turn GREEN when closed):** [K1](../../11-requirements/test-cases/K1.test.ts) to [K3](../../11-requirements/test-cases/K3.test.ts). RED until the standard exists.

**Case lives in:** `11-requirements/test-cases/` (tests the target, outlives the Change)

**Blocked by:** B2 (what the planning content states)
