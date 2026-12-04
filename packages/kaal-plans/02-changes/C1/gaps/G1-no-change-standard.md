---
id: G1
guid: f11abba6-d6f5-4f30-8e50-87a312c81a9d
case: [270e56b4-acfd-481f-826c-2c715dd03170, 710d50bf-f014-4a6d-957a-383437f7bc35, 52a1271e-e229-41c0-967b-21654bbbd211, 345d54eb-2f2e-4b7c-9917-f0b92ccca0f1, 7303c527-6baa-4a43-9ff7-e8e712979c83, 9fa5ba4e-8d56-4f92-9bb4-745a26cafbe9]
---

# G1 - no change standard

**Serves:** REQ1 to REQ6

**Current (main):** No planning standard exists. A package's `02-changes` is whatever its author wrote; the specimens [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807) and [#3808](https://github.com/Kai-Hacks-AI/KAAL/pull/3808) already differ (gaps without ids or Case links, Cases inside the Change that test the target, Change content under `.kaal/`).

**Target:** `references/change.md` states the standard, and the conformance Cases P1 to P6 are GREEN on a conforming package.

**RED Cases (turn GREEN when closed):** [P1](../../11-requirements/test-cases/P1.test.ts) to [P6](../../11-requirements/test-cases/P6.test.ts). RED until the standard exists.

**Case lives in:** `11-requirements/test-cases/` (tests the target, outlives the Change)

**Blocked by:** none
