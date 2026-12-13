---
id: CHG55
guid: 6f1b2f0e-7c2c-4b53-9a52-0c8e7a5d4e11
---

# PLAN - the route check explains itself: routes, split, and where to start governing

## Why

The Owner (12-12): the route check says PASS or FAIL per path, and a failed delivery leaves the reader to work out which route its paths follow and what to do. He asked for one line per route (`route | paths`), a clear statement when routes conflict, and a hint where governing could start. Game plan (12-12/13): Engineering first. Gaps found on the way are prototyped inside Engineering before any capability is asked to change.

## From

`route-line.sh` writes one line to the job summary and the same verdict as JSON to the job output. Per-path reasons exist only as diagnostics in the verdict line; no table, no word on what to do with a mixed delivery, nothing about paths that no config governs.

## To

`route-line.sh` (Engineering, source `engineering/13-source/github/scripts/`) reads what the RELEASES command already returns (`detail.paths`: path, config, route, verdict, reason) and adds, below the unchanged verdict line:

1. A table `route | paths`: one row per route (the route as its config states it, the count of paths) and, when there are any, one row `ungoverned | <n>`.
2. One route, FAIL: one line, "this delivery belongs on a branch matching `<the route's own step>`". A PASS adds the table only.
3. Two or more routes, FAIL: "Split this delivery: one pull request per route", then one line per route with its path count and branch step. The verdict, exit status and reasons stay the package's; the check never turns a FAIL into a PASS and never repairs a delivery.
4. Ungoverned paths: a hint, never a failure. One line per highest folder holding ungoverned paths: `start governing: add <folder>/.kaal/config/release.conf (<k> paths)`. It says where a config is missing, never which route to use.
5. Per-path detail (`path | route | verdict`) goes to the job log (standard error), never into the table. The `result` output gains `routes` and `ungoverned` from the same value as the summary.
6. UNKNOWN and ERROR get no table and no hint.

## Because

The data is the package's and already sufficient: no RELEASES change and no block. Engineering formats it for its own consumer, the row. The wording tells a reader what to do next without deciding for them; the hint names the place, not the route, so governing stays a deliberate act. A config that is missing is information, so it is a hint and the verdict does not move.

## Test Cases

[TC655](gaps/GAP1-one-route-is-stated.case.test.ts) verifies [GAP1](gaps/GAP1-one-route-is-stated.md); [TC656](gaps/GAP2-mixed-delivery-is-split.case.test.ts) verifies [GAP2](gaps/GAP2-mixed-delivery-is-split.md); [TC657](gaps/GAP3-ungoverned-is-a-hint.case.test.ts) verifies [GAP3](gaps/GAP3-ungoverned-is-a-hint.md); [TC658](gaps/GAP4-verdict-and-detail-stay-put.case.test.ts) verifies [GAP4](gaps/GAP4-verdict-and-detail-stay-put.md); [TC674](gaps/GAP5-equivalent-routes-are-one-group.case.test.ts) verifies [GAP5](gaps/GAP5-equivalent-routes-are-one-group.md) (added by Amendment 2). They cover the four outcomes (one route PASS, one route FAIL, mixed FAIL, ungoverned hint) and that nothing else moves. They run the real `route-line.sh` against the real RELEASES command in a temporary main checkout with two governed folders and several ungoverned ones (the environment is faked, not the behaviour). RED today (8 of 10 tests; the two that pass state behaviour that must not change: the verdict text and UNKNOWN without a table).

## Order

The collector `kaal/engineering/route-summary` is cut from main. The DO changes the source script only. One WIRE follows (the corrected `.github/scripts/route-line.sh`), with the Owner's go on its exact PR.

## Prototypes instead of blocks (game plan)

None needed for this Change. For CHG54, three RELEASES blocks are open; which can be prototyped in Engineering is for its amendment, not decided here.

## Out of scope

Any WIRE, ruleset or required-check change; a change to the RELEASES command or its result; choosing a route for ungoverned folders; a failing mode for ungoverned paths (Owner approval, separate).

## Amendment 2 - the grouping follows the complete-route set (CPO hold on the promotion)

The summary grouped paths by the raw route JSON, so two folders whose configs state the same routes in a different order, or with a repeated line, were shown as two routes and a FAIL advised a split that would change nothing. RELEASES CHG12 (one delivery, one complete route) defines a route as the set of its lines. The summary now groups by that set: the lines are compared by value, order and repeats are ignored, and a line's own step order stays significant. A group is shown once, as the route string the package itself states in `detail.routes` (RELEASES CHG12, on main now); when the package states none, the lines of the group deduplicated and sorted. Engineering presents, RELEASES judges: the verdict, the exit and the reasons are untouched. One Case is added, TC674 (GAP5), RED against the DO as it stands. A second change to an existing Case: TC656 pinned the exact text of one reason, and the package's reasons now also say how many complete routes a delivery carries (RELEASES CHG12); TC656 therefore asserts the start of the reason and the line's shape (one line, ending in the skill pointer) and no longer the package's whole sentence, which is the package's to word. The CPO's review of the amendment adds two requirements, both Case changes made here and not in the DO: the fourth TC674 assertion no longer accepts any FAIL reason (it asserts the package's own refusal for the different route, on one line), and a literal pipe inside a route is escaped in the Markdown table so a multi-line route renders as one cell (TC674 expects the escaped form). The other Cases are unchanged.
