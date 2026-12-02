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

## Amendment (ART): Known RED

Method: each Case's `run()` is called in the tree of this amendment after the Hosting build. Node 22 on Linux.

| Test Case | Tests | In the tree of this amendment |
| --- | --- | --- |
| T2256 | F5 | RED: `--known` prints no `known` line |
| T2257 | F5 | RED: no `known` line beside a Case that is RED |
| T2258 | I2 | RED: `--accepted` is still read and exits 0 |

3 RED-observed, 0 error, 0 green. On a throwaway copy that holds `draft/`, T2256 to T2258 were green. The existing Cases T1219, T1246 to T1249 still assert the old words and are renamed in the DO.

## Amendment 2 (CPO review of 093bb085)

| Test Case | Tests | In the tree of this amendment |
| --- | --- | --- |
| T2263 | F5 | RED: a Case redirected to another valid Defect is not refused as redirected |
| T2264 | F5 | RED: plain entries are not accepted as the list |

T2256 to T2258 now use the plain entries array and stay RED on their own assertions. T2256 to T2258, T2263 and T2264 are all GREEN on a throwaway copy that holds the updated `draft/`. T1248 and T1249 are not touched here.
