---
id: CHG3
guid: f5a12037-d6f2-458e-a8aa-348ab774c73d
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 607902e0-032a-43a1-ad2d-73eb1e30fca9
    kind: planned
    reason: GAP1 - kaal-releases has no route command and REQ3 does not exist; RED until the CHG3 DO
---

# PLAN CHG3 - a delivery travels the route its paths declare

## Why

Everything reaches `main` through some chain of branches. Which chain is right depends on what is delivered: a change under `.github/` must travel through `wire/*`, a package change travels any branch. Today nothing declares that, and a mixed delivery (both kinds in one PR) cannot be told apart from a plain one. RELEASES ships, so it owns the route: a folder declares its route, one deterministic command answers whether a delivery fits it.

## The minimum

- **Route**: a chain of branch steps that always ends at `main`, written on one line: `any -> wire/* -> main`. `any` is any branch; a step may be a glob (`wire/*`). Routes are pure shipping: no gates, any length.
- **Config**: `<folder>/.kaal/config/release.conf` holds the route as its one non-comment line. Resolution is bottom-up from the changed path: the nearest config wins. A path with no config anywhere is **ungoverned**: it may travel any branch to `main`, which is today's behaviour, and reads "no route", never UNKNOWN or FAIL.
- **Main only**: the configs are read from a checkout of `main`, never from the delivery under judgement. A rule change is itself a delivery and travels the old route first.
- **Reserved steps** (Owner/CPO, 12-09): every step a governed route names other than `any` and `main` (for example `wire/*`) is reserved **exclusively** for the paths whose route includes it, on both hops: the one into the step and the one out of it. A delivery whose source or target matches a reserved step may carry only paths whose route includes that step. An ungoverned path cannot use a reserved step. The reserved steps are the union over all configs in the main checkout.
- **Exclusivity is derived**: a delivery goes from a source branch into a target branch. A path fits when source and target match two consecutive steps of its route **and** every reserved step the delivery touches belongs to that route. So `.github/` rides `kaal/x -> wire/x` and `wire/x -> main` but not `kaal/x -> main`, and a `packages/` file (ungoverned) rides neither `wire` hop, nor does a `.github/` file ride a plain delivery next to it.
- **Nested configs tighten, never weaken**: a config below another may add steps, but must keep every step of its nearest ancestor config, in order. A nested config that drops an ancestor step is invalid: the command answers UNKNOWN and names it, never PASS, so a nested folder cannot bypass its ancestor's restriction.
- **Command**: `kaal-releases route --root <main-checkout> --from <branch> --into <branch> <path>...`. Result, exit codes and help are the common SHARES contract. PASS (exit 0): every path fits or is ungoverned. FAIL (exit 1): lists each path that does not fit with its route. UNKNOWN (exit 2): a config cannot be read or parsed, a nested config weakens its ancestor, or no path is given. ERROR (exit 3): usage problem. Evidence in `detail`: per path its config, route and verdict (`fits`, `ungoverned`, `refused`).
- **Skill**: the `kaal-releases` Skill gets a short section on splitting a mixed delivery: run `route`, move the listed paths into their own delivery on their own route, ship the rule change first if the route itself changes.

Left out until needed: exclusivity markers, placeholders, shared steps, gates, a root config.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-route-command.md) | `kaal-releases` only has `composition`; no route, no config, no way to refuse a mixed delivery. | REQ3 (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`, the target the gap names) and the `route` command as above, with its Cases beside REQ3. |

## What the DO does

- Adds REQ3 with its permanent Case (the What through the public command, fixtures in a temp folder), the `route` command in `13-source`, and the Skill section. The first real config is **not** placed here.
- The change Case of the gap (TC6) is RED until then and dies with the Change.

## Needs on other capabilities (stated, not placed; each WIRE or ruleset step needs the Owner's own go)

**Engineering**
- `identify` decides whether the PR touches a governed path or sits on a governed step; otherwise the row skips quietly.
- A `route` row in the `KAAL releases` workflow runs the command **from main** (command and configs), not from the PR head, so a PR cannot loosen its own rule. It starts as a visible check.
- `.github/.kaal/config/release.conf` containing `any -> wire/* -> main`, installed by one WIRE. Engineering owns that file's content.
- Making `route` required is a later ruleset step.

**HOSTS**: probably nothing. A "changed paths between two revisions" read is a need only if the DO shows it missing.

**Other packages**: nothing; they stay ungoverned until someone gives them a config.

## Not here

Enforcement, the WIRE, the ruleset, any config file, shared steps, gates, tags, publication.
