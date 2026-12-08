---
id: GAP6
guid: 2a25e6e9-2a51-4ddc-b24f-9740ffb714e8
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP6 - supplier blocks are hidden inside a green test run

**Current:** the block Cases that wait for a supplier's Observer report (CHG3 BLK1 and CHG4 BLK1 on main) are judged at promotion, not by a plain checkout, so a plain `node --test` shows them as UNKNOWN todo among the passing Cases. Nothing says they were left out, or why.

**Target:** two package scripts, the same bridge HOSTS uses until PLANS can say it. `test:source` runs every Case that a checkout of the package alone can judge. `test:excluded` prints each Case it leaves out as JSON, `[{id, title, reason, outcome}]` (the reason: a block that needs a supplier's report, judged at promotion), and exits 0, 1 if an excluded Case failed, or 2 if it cannot tell. The rules suite (`skill-rules`, which needs `KAAL_SKILL_LOCATION`) belongs to the installed Skill rows, not to the source run, so `test:source` does not run it. Nothing is excluded silently, and the bridge ends when PLANS carries the exclusion. The plain `test` script stays plain `node --test` (GAP3).
