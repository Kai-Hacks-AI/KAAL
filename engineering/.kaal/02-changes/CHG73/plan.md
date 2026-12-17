---
id: CHG73
guid: 66a16ec9-28e5-47db-b830-0a9d92254871
---

# PLAN - kaal-hosts.yml takes the capability shape of the standard (stage 1: conf, identify, fixed row names, test rows)

## Why

The workflow judge on main (bee707df, after the two Engineering WIREs) reports for `kaal-hosts.yml`: no conf `.github/.kaal/config/hosts.conf` (item 9), and four item findings: item 2 (the identify row does not state its decision from an impact conf), item 8 (no `test:source`, `test:changes`, `test:releases` rows by those names), item 9 (the rows of the capability shape are not all present by their fixed names) and item 11 (lane rows). The Owner has approved the order HOSTS first, then RELEASES and GUIDES, then the eight missing workflows (Kai: "Yes").

HOSTS needs no change of its behaviour: the workflow already builds the one tarball, verifies the source, reports the changes and releases Cases and runs the installed self tests (`verify OS (Linux|Windows|macOS)`, `verify GitHub (fake)`, the bounded exception of item 6). What it lacks is the shape: names, a conf, and an identify row that decides impact from a conf read from main.

Item 11 (lanes behind `KAAL_HOSTS_LANES`, the aggregate row and the shared helper `derive-verdict.sh`) is a separate Change after this one: it needs a helper that no capability has yet, and one WIRE per Change keeps each step small.

## From

`kaal-hosts.yml` decides "changed" with a path filter written into the workflow (`packages/kaal-hosts/`), has no conf, names its rows `identify hosts change`, `verify hosts`, `planned hosts changes`, `planned hosts releases`, and runs the Cases of the three scopes without the names of the standard.

## To

1. A conf source `engineering/13-source/github/config/hosts.github.conf`, installed later by a WIRE as `.github/.kaal/config/hosts.conf` (a path under `.github/` reaches main only through a wire branch). It names the folders Engineering watches for HOSTS the way `engineering.conf` does.
2. `identify hosts impact` replaces `identify hosts change`. It decides impact with `impact.sh --capability hosts` from the confs read from main (never from the delivery), states the decision as data (`changed`, `files`, `rows`, with the Change contexts of the delivery) and in the job summary from the same value, and fails with UNKNOWN when the impact cannot be decided. Only the filter may answer "no".
3. The rows carry the fixed names of item 9: `identify hosts impact`, `prepare hosts`, `verify hosts standard` (the full solution test on source, was `verify hosts`), `open hosts releases` and `open hosts changes` (were `planned hosts releases` and `planned hosts changes`; information only, never required). `verify OS (...)` and `verify GitHub (fake)` keep their names and their item 6 exception.
4. The three scopes run by the names of item 8: `test:source`, `test:changes`, `test:releases`, each with its runner exit code deciding the verdict (item 7).

Nothing else changes: not the trigger, permission, the Pick/Pack of `prepare hosts`, the digest binding of the installed rows, the self test, any package folder, any ruleset or required check. `prepare hosts` stays the only required row of the workflow, so the renames touch no required check.

## Needs (not Engineering's to place)

For the production identify to cover package paths, a conf `packages/kaal-hosts/.kaal/config/hosts.conf` must exist on main (the nearest conf above a path decides, and `.github/` does not lie above `packages/`). That file belongs to HOSTS. This PLAN states the need; the HOSTS thread places it. Until it exists on main, `impact.sh` finds no conf for a HOSTS path and `identify hosts impact` reports "no impact", so the WIRE must wait for it.

## Because

The standard is one for all capabilities (items 2, 8, 9). A workflow that follows it is judged by the same judge and read the same way by a person and by an agent. HOSTS is the first capability brought to the shape, and what is learnt here is reused for RELEASES and GUIDES.

## Test Cases

[TC767](gaps/GAP1-the-conf-source-decides-impact.case.test.ts) verifies [GAP1](gaps/GAP1-the-conf-source-decides-impact.md); [TC768](gaps/GAP2-identify-states-its-decision.case.test.ts) verifies [GAP2](gaps/GAP2-identify-states-its-decision.md); [TC769](gaps/GAP3-the-judge-finds-the-shape.case.test.ts) verifies [GAP3](gaps/GAP3-the-judge-finds-the-shape.md).

## Amendment 1 - the Cases that pin the old names are updated, not weakened

Found at the start of the DO: three existing Cases pin the names this Change replaces, so renaming the rows would turn them RED for the wrong reason. They are named here so that the DO may change them, and only by the new names:

- TC47 (permanent, `engineering/13-source/github/workflows/kaal-hosts.case.test.ts`) and the same assertions of the closed Change CHG26 (`CHG26/gaps/GAP1-required-rows-have-fixed-names-and-positive-evidence.case.test.ts`): `name: planned hosts changes` / `planned hosts releases` become `open hosts changes` / `open hosts releases`; the rows of the decision and the `result.row` values follow; the call count of `planned-check.sh` (2) stays.
- CHG27 GAP1 (`CHG27/gaps/GAP1-identify-judges-the-change-not-the-lag.case.test.ts`): it runs the old identify step (a path filter, no main-checkout). It is re-pointed at the new identify step with a fixture main; the property it proves stays (the decision is taken on the verified revision, never the submitted head; a merge group is judged against its base) and every assertion of it is kept.

No assertion is removed or loosened: the same properties are proven under the new names. The new Cases TC767-769 are unchanged.

## Order

The collector `kaal/engineering/hosts-workflow-shape` is cut from main. PLAN, then DO (source files under `engineering/13-source/github/` only, nothing wired), then ACT. The WIRE (kaal-hosts.yml and hosts.conf, one WIRE for the Change) is a separate PR that waits for the package conf of HOSTS on main and for the Owner's own go. Nothing is published and no ruleset changes.
