---
id: GAP3
guid: 10be9d71-dcfd-48a9-82ae-f19f448378b6
---

# GAP3 - the tag ruleset is read twice, with two different rules

**Current (main):** prepare publishing reads the tag rulesets in the `tag-protection` block (`curl`) and again in the protection block (`gh api`), which writes `protection.json` as `{verified: true}`.

**Target:** one read. `protection.json` is derived from the observation: `verified` only when the observation's outcome is PASS.

A declaration only: no status and no Test Case pointer.
