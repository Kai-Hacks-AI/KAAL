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

Nothing is left out by a list, only by where a Case lives. Each script passes the runner's arguments through (the row adds `--test-reporter=junit`). A scope can be empty: when `test:changes` or `test:releases` finds no Case file, it exits 0 and prints exactly one line on stdout and nothing else, `{"schema":"kaal-tests/empty-scope@1","scope":"changes","files":0,"empty":true}` (`scope` is `changes` or `releases`, matching the script), which the workflow reads as PASS with no Case. A bare exit 0 with no report and no such line is an ERROR to the workflow. Messages for humans go to stderr. The three scripts run through one small TypeScript tool in `13-source`, `scope.ts`, which takes the scope and the runner's arguments (and, for testing, a `--root` folder), so the empty scope is behaviour that can be run, not only a string in a manifest. The plain `test` stays `node --test` (GAP3). The `skill-rules` suite (which needs `KAAL_SKILL_LOCATION`) belongs to the installed Skill rows and is in none of them.
