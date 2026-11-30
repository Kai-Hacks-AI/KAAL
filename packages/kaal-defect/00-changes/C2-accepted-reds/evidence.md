# C2 evidence

The PLAN of defect/C2 observes its RED against the tree it is based on. It cites nothing that is not on `main`.

## Provenance

- Method: each Test Case's `run()` is called in the tree of this PLAN. No job executes them yet. Node 22 on Linux.

## Result

| Test Case | Tests | In the tree of this PLAN |
| --- | --- | --- |
| T1247 | I2 | RED: the Skill does not say that a pointer is not acceptance |
| T1219 | F5 | RED: the script has no `--accepted` and prints no `accepted` line |
| T1246 | F5 | RED: a refused entry does not exit as a clean check |

3 RED-observed, 0 error, 0 green. Every Test Case fails on its own assertion.

## Can each Test Case pass

In a throwaway root outside the repository, holding the package of `main` with `draft/skills/kaal-defect/` laid over it, all three were green, the nine Cases of C1 stayed green, and Core's own size and layout judge reads the draft Skill as `ok` (199 words, no layout finding).

## What this shows and does not show

They show that a pointer alone accepts nothing, that an accept entry is valid only for a recorded Defect and a runnable Case that points at it, that each accepted Case's own outcome stays visible, that refused and unverified entries are named with their reason and never hide a valid one, and that the script writes nothing and knows no path of the list. They do not show how the adopter's control reduces the list for the ratchet, how Controls judges it, or any CI wiring.
