---
id: GAP3
guid: bdf5485f-80f0-4642-9f40-fcd5babec006
targets: [f1df2337-9151-4eb1-bbbc-e3b6db438b65]
---

# GAP3 - Every Case file is classified fast or slow

**Current:** Nothing says which Case files are cheap, so every change runs the whole suite.

**Target:** `11-requirements/suite.json` lists each Case file in the package exactly once under `fast` or `slow`. A fast file does not import the build fixture and does not start npm. `npm run test:fast` runs the fast files.

A declaration only: no status and no Case pointer.
