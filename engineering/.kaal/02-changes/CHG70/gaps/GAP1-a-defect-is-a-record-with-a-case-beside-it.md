---
id: GAP1
guid: bbfbdbec-68b0-46c0-b154-5caf642f967b
---

# GAP1 - a defect is a record with a Case beside it

**Current (main):** Engineering has no `15-defects` folder and no defect record; the one known red Case (TC725, the live workflows follow the workflow standard) is only a declared debt in comments, and `observe engineering standard` is red on every Engineering PR.

**Target:** `engineering/.kaal/15-defects/` holds the defect D1 (a record `D1-live-workflows-violate-the-standard.md` with `id`, `guid` and `affects: [5e0a19e5-6504-465a-8994-3b9291d03d45]`, the target it is a defect against, here the workflow standard STD1; it names no Case and no remedy Change) and, beside it, a defect Case `D1-live-workflows-violate-the-standard.case.test.ts` whose `verifies` holds the guid of D1 and which states the correct behaviour (the live workflows follow the standard), so it is RED while D1 exists. TC725 stays unchanged, RED and verifying the standard (STD1): it is known through D1 (see GAP2), without an exception and without a change to it. `engineering/.kaal/config/engineering.conf` names the folder with `defects = engineering/.kaal/15-defects`.

A declaration only: no status and no Test Case pointer.
