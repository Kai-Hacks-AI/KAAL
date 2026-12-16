---
id: CHG69
guid: 29281908-4e9a-471c-a560-7339034b2a0b
---

# PLAN - the Engineering workflow is a tree of three roots: plan, change, observe

## Why

Kai (2026-12-15): Engineering has three modes of work, *plan*, *change* and *observe*, and the third is when Engineering looks at its own products. Today `kaal-engineering.yml` is a flat list of rows under one `identify engineering impact`: information rows, the gate and the judging rows are mixed, so a person cannot read from the graph which rows ask "what is planned", which ones decide "does this PR change Engineering" and which ones look at what is on main. Kai also asked that the tree be a real tree (a skipped root skips its rows), that names stay unique across all workflows, and that a row for plans exist as a placeholder that goes green and says it waits for PLANS.

Read on main: the source `engineering/13-source/github/workflows/kaal-engineering.yml` has the rows `identify engineering impact`, `open engineering releases|changes|workflows`, `proto engineering`, `prepare engineering`, `verify engineering standard`, `verify engineering workflows`, `active engineering change` and `verify engineering change`. `proto engineering` always reports PASS with `prototypes: 0` and nothing reads it. The lanes of CHG47 are for packages: Engineering is not a package, has no version and, by STD1 item 11, its own rows have one source and no lane.

## From

One flat set of rows hung under `identify engineering impact`; the rows that look at what is on main wait for the identify decision as if they judged the delivery; no row stands for plans; a row that does nothing (`proto engineering`) is in the graph.

## To

1. **Three root jobs**, each a real job that its rows `needs`, so a skip cascades as a real tree:
   - `plan engineering` (always runs, information, never blocks): rows `open engineering plans`, `open engineering releases`, `open engineering changes`.
   - `change engineering` (decides whether the delivery changes Engineering itself, with the decision of today's `identify engineering impact` and the identification of the active Change of today's `active engineering change`, both as steps with the same outputs `changed`, `judge`, `change_runs` and the same summary and JSON): rows `prepare engineering` and `verify engineering change`, which run only if the decision says so.
   - `observe engineering` (always runs, looks at Engineering's products on main, whatever the delivery changes): rows `observe engineering standard` (today's `verify engineering standard`, the same Cases) and `observe engineering workflows` (today's `open engineering workflows` and `verify engineering workflows` as one row: the list of Engineering's workflows and the judgement, with the artifact `workflow-judgement`, from one value).
2. **A job cannot decide its own skip.** `change engineering` therefore always runs as a job; it states in its summary whether this delivery changes Engineering and why, and its rows skip by `if:` on its outputs, each with the reason. This is the same decision as today, moved from a root named `identify` to a root named for what it decides.
3. **`open engineering plans` is a placeholder.** It goes green, and says in its summary and in its `result` that it waits for PLANS (the capability) to steer what it shows. It reads nothing and decides nothing.
4. **`proto engineering` is removed.** It holds nothing; the lanes belong to the packages' workflows (CHG47).
5. **Names are unique across all workflows.** Every job `name` in every file of `.github/workflows` and of the source folder is unique (a required check is its name), and the new names are the longer ones: `plan engineering`, `change engineering`, `observe engineering`, `open engineering plans`, `observe engineering standard`, `observe engineering workflows`.
6. **Nothing else changes.** No row is required, no ruleset or conf is touched, the judgement of `kaal-engineering.yml` by the workflow judge gains no finding, and the contents of the artifacts and summaries (`workflow-judgement`, the decision lists) are the same.

**Interim by design.** What Engineering builds in these rows is thin consumer logic that is replaced later by a capability function: observation by TESTS and judgement by CONTROLS (and, for the workflow judge, a capability of its own once one exists). Engineering only composes; nothing here becomes a second implementation of a capability.

## Because

A tree that reads as plan, change and observe tells a person and an agent which question each row asks, lets a skip mean "this PR does not change Engineering" without hiding what main looks like, and gives the later Changes (the defects model, the observe rows for rulesets and installation) a place to land. It uses the same decisions as today, so it moves nothing.

## Test Cases

Change Cases, each RED now because the source has the flat shape, die with the Change; the standing Cases that name the old rows are updated by this PLAN's DO (named here, so the DO adds nothing unnamed):
- [TC752](gaps/GAP1-the-workflow-is-a-tree-of-three-roots.case.test.ts) verifies [GAP1](gaps/GAP1-the-workflow-is-a-tree-of-three-roots.md); [TC753](gaps/GAP2-plan-engineering-always-runs-and-waits-for-plans.case.test.ts) verifies [GAP2](gaps/GAP2-plan-engineering-always-runs-and-waits-for-plans.md); [TC754](gaps/GAP3-change-engineering-decides-and-its-rows-skip-with-a-reason.case.test.ts) verifies [GAP3](gaps/GAP3-change-engineering-decides-and-its-rows-skip-with-a-reason.md); [TC755](gaps/GAP4-observe-engineering-always-runs-and-holds-the-products.case.test.ts) verifies [GAP4](gaps/GAP4-observe-engineering-always-runs-and-holds-the-products.md); [TC756](gaps/GAP5-names-are-unique-and-nothing-else-changes.case.test.ts) verifies [GAP5](gaps/GAP5-names-are-unique-and-nothing-else-changes.md).
- Cases updated by the DO because they name the old rows or job ids (named here, so the DO adds nothing unnamed): the standing TC734 (`judge-row.case.test.ts`) and TC743 (`judgement-render.case.test.ts`) follow `verify engineering workflows` to `observe engineering workflows`; the Change Cases of CHG39 (TC620, TC622) and of CHG66 (TC729, TC730, TC731, TC732, TC735) follow the new names. TC45 (CHG26), TC635 (CHG46) and TC618 (CHG39 BLK1) read the same source file and must stay GREEN without change; the DO shows it. Every updated Case keeps what it proved, under the new names, and none is weakened.

## Order

PLAN, then DO (source only), then ACT, then promotion, then ONE WIRE of `kaal-engineering.yml` with Kai's own go. The WIRE changes check names: no ruleset requires an Engineering row today (50 - promoting and 20 - collecting require `check code`, `prepare hosts` and `route` only), which the DO confirms from the live rulesets before the WIRE is raised.

## Out of scope

- The known-defects model (D1 in `15-defects`, the defect Case, `open engineering defects`, `observe engineering standard` judged against known defects): the next Change, CHG70.
- `observe engineering rulesets` and `observe engineering installation`: a later Change.
- The finding-count ceiling (ratchet): a separate decision of Kai.
- Lanes of any kind for Engineering.
