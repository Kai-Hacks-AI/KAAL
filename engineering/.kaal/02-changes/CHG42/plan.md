---
id: CHG42
guid: 52e5c4db-ec6f-43ae-b64f-c10d68c83c11
---

# PLAN - the route row's header says what the row now is

## Change

The header comment of `kaal-releases.yml` (the workflow source, and its WIRE copy) says the `route` row "is quiet and not required". Since 2026-12-11 07:14 (+01:00) `route` is the fourth required check of the default-branch ruleset (24951062, Kai's go). The comment is now false.

## From

`engineering/.kaal/wiring/workflows/kaal-releases.yml` states: "It is quiet and not required."

## To

The header states what holds: the row is required on the default branch by the ruleset (an Owner decision, not by this file), a pass is one quiet line, a refusal names the paths, UNKNOWN and a row that cannot run block, and its command, scripts and configs are read from main, never from the delivery. Only the header comment changes: no job, step, trigger or permission. The WIRE of the corrected file to `.github/workflows/` is separate and needs the Owner's go.

## Because

A comment that contradicts the ruleset misleads the next reader into thinking a failing route can be ignored. It is corrected on touch, as a Change of its own, and nothing else is bundled with it (the common follow-up that a failure before the line script writes no `result` output is not part of this Change).

## Test Cases

[TC627](gaps/GAP1-the-header-states-that-route-is-required.case.test.ts) verifies [GAP1](gaps/GAP1-the-header-states-that-route-is-required.md). RED today: the header says the row is not required. It reads the workflow source and asserts that the header does not call the row `not required` and states that the default-branch ruleset requires it, and that the `route` job is unchanged in what it runs (it still calls the line script from the main checkout).

## Out of scope

The WIRE of the corrected file, the common `result`-output follow-up, any change to the ruleset.
