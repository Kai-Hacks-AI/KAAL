---
id: CHG36
guid: c1988d7a-c990-4097-a529-d6c5a2ff1023
---

# PLAN - the publishing decision step runs

## Why

The first dispatch of `kaal-publishing.yml` (HOSTS 0.0.1-rc.1, run 48537868019) failed in the guard step, before anything could write to the registry: the jq program that builds the decision does not compile (a misplaced parenthesis in the `stage publishing` row, `else "…") end)`). The step was never executed by any Case, so CHG30 and CHG32 shipped it untested.

## From

The guard step's decision is built by a jq program that does not compile. No Case runs the step.

## To

1. The jq program compiles: the `reason` of the `stage publishing` row is `(if $mode == "stage" then "…" else "…" end)`.
2. **A Case runs the whole guard step** (the text of the workflow, not a copy) in a temporary git repository that has the layout of the real one: the package, its authorization at the place of its version, `publishing.json`, a source commit and a later commit. It runs it in stage mode and in confirm mode and asserts: exit 0, a decision JSON with the three rows, `runs` true only for the rows of the mode, and the release folder. A step that fails to compile or run is RED.
3. **validate kaal-publishing.yml against Workflow Standard (CHG35).** Result, one line per finding, nothing swept: the failure messages of the guard are already one line, verdict first (`FAIL: <cause>`). The `run:` blocks of the guard, preflight, pack, stage and confirm steps carry comment lines that the log prints. Only the guard step is touched here, so only its comments move to a YAML comment above the step; the other steps are left, by the no-sweep rule, for the Change that touches them.
4. Changes `engineering/.kaal/wiring/workflows/kaal-publishing.yml` and adds the Case. One WIRE replaces `.github/workflows/kaal-publishing.yml` and needs the Owner's own go on its exact pull request; the next dispatch needs it again. No ruleset or required-check change.

## Evidence

The DO runs the whole decision step locally against the real authorization on main (`packages/kaal-hosts/02-releases/0/0/1/rc.1/authorization.json`) and shows its output, before any WIRE.

## Because

A guard that cannot run cannot refuse; the first live use must not be the first run.

## Cases

[TC613](gaps/GAP1-the-guard-step-runs.case.test.ts) verifies [GAP1](gaps/GAP1-the-guard-step-runs.md). RED today: the decision jq program does not compile.

## Out of scope

The other steps of the workflow, any dispatch, the WIRE, any ruleset or required check.
