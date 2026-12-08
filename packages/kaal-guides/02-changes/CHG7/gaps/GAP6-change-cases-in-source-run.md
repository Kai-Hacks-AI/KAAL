---
id: GAP6
guid: 2a25e6e9-2a51-4ddc-b24f-9740ffb714e8
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP6 - Change Cases are mixed into the source run

**Current:** the gap Cases and the block Cases of a Change sit in the same run as the package's own Cases. The block Cases that wait for a supplier's Observer report (CHG3 BLK1 and CHG4 BLK1 on main) read UNKNOWN among the passing Cases, and nothing says they are a different kind of evidence.

**Target:** the split is whole folders (Kai, 8 December, refined three times; it follows Engineering's CHG26 amendment 5). Change Cases and solution Cases are distinct kinds of evidence, and a package declares three scripts that together account for every Case once:

- `test:changes` runs every Case under `02-changes/` (later `03-changes/`), for a non-required `planned guides changes` row.
- `test:releases` runs every Case under `02-releases/`, for a non-required `planned guides releases` row. GUIDES has no `02-releases/` folder yet, so the scope may be empty; the workflow counts the files itself, so no marker is needed.
- `test:source` is strict: it runs every Case outside those two folders. It judges what a checkout of the package alone can judge.

Nothing is left out by a list, only by where a Case lives. Because the split is by folder, no solution Case may live inside a Change folder: everything under `02-changes/` is a gap or block Case, and each solution Case sits next to what it verifies (`11-requirements/test-cases/`). Each script is `node <runner>.ts` over one shared `discover.ts`, as HOSTS does on main (`run-source.ts`, `run-changes.ts`, `run-releases.ts` in this Change's `blocks/` folder, a temporary bridge): the runner's own discovery split by the first path folder, exit 2 when discovery is unfinished, an empty scope said with exit 0. Each passes the runner's arguments through (the row adds `--test-reporter=junit`). The plain `test` stays `node --test` (GAP3). The `skill-rules` suite (which needs `KAAL_SKILL_LOCATION`) belongs to the installed Skill rows and is in none of them.
