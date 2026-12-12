---
id: GAP2
guid: 532eeb06-bb3b-43bc-b0c2-c0d0c6377f31
---

# GAP2 - the rows run TESTS through the declared entry

**Current (main):** `kaal-tests.yml` and `kaal-guides.yml` (sources) run `node packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs`.

**Target:** both obtain the entry from `tests-bin.sh` and run TESTS only through it, each call keeping the shape `kaal-tests verify|observe`; no literal source path of TESTS is left.

A declaration only: no status and no Test Case pointer.
