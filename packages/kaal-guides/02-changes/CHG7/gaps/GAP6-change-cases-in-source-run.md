---
id: GAP6
guid: 2a25e6e9-2a51-4ddc-b24f-9740ffb714e8
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP6 - Change Cases are mixed into the source run

**Current:** the gap Cases and the block Cases of a Change sit in the same run as the package's own Cases. The block Cases that wait for a supplier's Observer report (CHG3 BLK1 and CHG4 BLK1 on main) read UNKNOWN among the passing Cases, and nothing says they are a different kind of evidence.

**Target:** the split is the folder (Kai, 8 December, refined twice), and a package declares three scripts that together account for every Case once:

- `test:source` is strict: it runs every Case except those under `**/gaps/**` and `**/blocks/**`. It judges what a checkout of the package alone can judge.
- `test:changes` runs only the Cases under `**/gaps/**`, for a non-required `planned guides changes` row.
- `test:releases` runs only the Cases under `**/blocks/**` (the release blocks that wait for a supplier), for a non-required `planned guides releases` row.

Nothing is left out by a list, only by where a Case lives. Each script passes the runner's arguments through (the row adds `--test-reporter=junit`). The plain `test` stays `node --test` (GAP3). The `skill-rules` suite (which needs `KAAL_SKILL_LOCATION`) belongs to the installed Skill rows and is in none of them.
