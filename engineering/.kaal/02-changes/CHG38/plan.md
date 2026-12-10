---
id: CHG38
guid: 801752f0-e460-4d4d-8481-8ab67e65ad02
---

# PLAN - a home for portfolio evals: `engineering/20-learnings/`

## Why

A package's rehearsals live in its own `20-learnings/rehearsals/RH<n>/`. Some evals belong to no single package: they compare packages with each other or one package in two settings, for example the same supplier read from a repository path against installed from npmjs, counting how often an agent overreaches (the Owner's theory: the package boundary keeps agents honest). A package-owned eval would carry the home advantage such an eval is meant to avoid, and `packages/` holds only packages: Engineering is a mode, not a package. `engineering/.kaal/` is restrictive by design (configuration, wiring and Changes), so evals do not go there either. Today main has no learnings folder under `engineering/` (only per-package ones and `legacy/`).

## From

There is no place for an eval that spans packages.

## To

1. **`engineering/20-learnings/` is the home of portfolio evals**, outside `.kaal`. It mirrors the layout the packages already declare on main (SHARES REQ9 and REQ11, HOSTS RH1): `rehearsals/RH<n>/` holds the rehearsal's marker `RH<n>.md`, its eval definition `evals.json` (the agentskills.io form that GUIDES defines), a `run-spec.json` only where a run is commissioned against a pinned artifact, and `runs/<YYMMDD-NN>/` for each run. What a run records is the GUIDES evidence format and the run spec's own rule: this Change fixes neither and adds no standard of its own. Results are evidence recorded there; nothing in this folder ships.
2. **One short `README.md` at `engineering/20-learnings/`** says what the home is for (evals across packages, not owned by one), the layout above, and who owns what: GUIDES owns the eval standard, LEARNS the kinds of learning. It states no eval shape and invents no kind: it points to them.
3. **A layout Case** judges any `RH<n>` folder under `rehearsals/` only by what the declared layout fixes: the folder is named `RH<n>`, holds the marker `RH<n>.md`, each folder under `runs/` is named `<YYMMDD-NN>`, and an `evals.json`, where there is one, is judged by GUIDES' own rule (a JSON object whose `evals` is a non-empty list of items with a `prompt`). `run-spec.json` is optional and its content is never judged here, nor is what a run records. With no rehearsal yet the Case passes on the home alone.
4. Other kinds (`reviews`, `retros`, `baseline`) are not created: LEARNS opens them when a first one exists. No eval, definition or run is part of this Change: the first portfolio eval is its own PLAN, following the eval PDCA and the GUIDES standard as they stand on main.
5. Adds the folder, its README and the Case. No WIRE, no ruleset, no required-check change.

## Because

An eval across packages needs a home that no package owns, that follows the layout the packages already use, and that stays visible and unrestrictive.

## Cases

[TC617](gaps/GAP1-portfolio-evals-have-a-home.case.test.ts) verifies [GAP1](gaps/GAP1-portfolio-evals-have-a-home.md). RED today: `engineering/20-learnings/` and its README do not exist. It also judges the layout rule on temporary trees (a rehearsal with its marker passes, with or without `evals.json`, `run-spec.json` and runs; one without its marker, a run folder named otherwise, or an `evals.json` that GUIDES' rule refuses fails).

## Out of scope

Moves and cleanups of the other `engineering/` folders (known compliance issues, left for now), the first portfolio eval, the shape of an eval definition (GUIDES), the other kinds of learning (LEARNS), `legacy/`.
