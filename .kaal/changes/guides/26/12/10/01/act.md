# ACT - GUIDES CHG13, `verify skill` is the standard row and knows no target

This retrospective closes CHG13 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4622](https://github.com/Kai-Hacks-AI/KAAL/pull/4622) and the DO [#4639](https://github.com/Kai-Hacks-AI/KAAL/pull/4639), on a collector cut from main. Nothing is published or wired.

## Liked

The line between capability and consumer was clean: GUIDES decides what it judges and how it answers, Engineering decides which locations. One gap was enough, and "knows no target" went into the permanent requirement Case instead of a RED gap that would have been manufactured.

## Learned

An argument-count check hides intent: a second location used to fail as a usage error, so a Case for "an unjudgeable location is an ERROR" passed for the wrong reason until it asserted the diagnostic code. One `test:changes` run failed once right after `test:source` rebuilt `dist` and passed on two re-runs; a race between rebuilds is the likely cause and is not established.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| `guides.conf`, its resolution, the `verify guides standard` row and the active-change branch | not GUIDES' | Engineering's PLAN and the Owner's go for any WIRE |
| The one-off `test:changes` failure after a rebuild | unexplained | a second occurrence, or a look at concurrent `npm run build` in `fixtures/built.ts` |

## Longed For

Promotion of this collector to main, then the CHG11 DO once Engineering CHG30 and PACKAGES CHG28 are on main, and CHG8 (`verify self`).
