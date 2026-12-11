# ACT - Engineering CHG38: portfolio evals have a home

This retrospective covers [CHG38](../../../../../../../engineering/.kaal/02-changes/CHG38/plan.md): PLAN [#4719](https://github.com/Kai-Hacks-AI/KAAL/pull/4719) and DO [#4741](https://github.com/Kai-Hacks-AI/KAAL/pull/4741). `engineering/20-learnings/` now exists, outside `.kaal`, with a README that states what the home is for, the folder layout (`rehearsals/RH<n>/`, marker `RH<n>.md`, optional `evals.json` and `run-spec.json`, `runs/<YYMMDD-NN>/`) and who owns what: Engineering the layout, GUIDES the eval standard, LEARNS the kinds of learning. TC617 went from RED to four of four GREEN. No eval, definition or run was added, and nothing in the folder ships.

## Liked

- The CPO review narrowed TC617 to the folder layout. Engineering provides the home, and the content of `evals.json` stays GUIDES' to validate, so no parallel standard was created.

## Learned

- The first draft of TC617 demanded a per-rehearsal run record that no package declares: a Test Case that invents a layout is a second standard. It was reconciled to what the packages already declare on main, then reduced to the layout alone.

## Lacked

- Main is inconsistent about what a rehearsal folder holds (some only `evals.json`, and the GUIDES reference mentions `definition.json`). That is GUIDES' to settle; this Change does not.

## Longed For

The first portfolio eval, as its own PLAN, following the eval PDCA and the GUIDES standard as they stand on main.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No evaluation run, WIRE or ruleset change is authorized.
