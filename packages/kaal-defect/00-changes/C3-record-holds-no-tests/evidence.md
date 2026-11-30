# C3 evidence

The PLAN of defect/C3 observes its RED against the tree it is based on. It cites nothing that is not on `main`.

## Provenance

- Method: each Test Case's `run()` is called in the tree of this PLAN after `npm ci` and the Hosting build. No job executes them yet. Node 22 on Linux.

## Result

| Test Case | Tests | In the tree of this PLAN |
| --- | --- | --- |
| T1992 | F1 | RED: a record with a `tests` list is not named as a stray |
| T1993 | F1 | RED: the claim is not reported as a stray (the Defect is still `unknown`, as wanted) |
| T1994 | F1 | RED: the disagreement is not reported (the state already comes from the Cases) |

3 RED-observed, 0 error, 0 green. Every Test Case fails on its own assertion, not on a missing package.

## Can each Test Case pass

In a throwaway copy of the repository with `draft/` laid over the script, T1992, T1993 and T1994 were green and the existing Cases T1211 to T1218 stayed green.

## What this shows and does not show

They show that a `tests` list on a record is reported and never counted, and that the Case header alone gives the state. They do not show the migration of any record, a gate over strays, or any CI wiring.
