# ACT - GUIDES CHG12, retire the old block Cases that read UNKNOWN

This retrospective closes CHG12 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4574](https://github.com/Kai-Hacks-AI/KAAL/pull/4574), its amendment [#4576](https://github.com/Kai-Hacks-AI/KAAL/pull/4576) and the DO [#4575](https://github.com/Kai-Hacks-AI/KAAL/pull/4575), on a collector cut from main. Nothing is published or wired.

## Liked

Retiring was small and reversible: the record names every retired Case by guid and the commit that still holds it, so no learning is lost. The DO's own CI run found the third Case (TC11) that the first reading missed, and a narrow amendment fixed the scope before the DO changed.

## Learned

A block Case that needs evidence only a person or the workflow can supply keeps reading UNKNOWN after its Change closes. Kai (2026-12-09): a block Case should never go red again once met, and binding it to a commit is the likely root of the problem; a durable fact of the supplier is the better check. That is input for the CHANGES and TESTS standard when it is invested in, and is not built here. A local container without `npm ci` makes every Case that builds the package read RED, which looked like eight defects and was one environment gap.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The supplied SHARES report in `verify kaal-guides` is `complete: false` although both supplier Cases are GREEN in it | separate concern, not remediated here | SHARES or Engineering to say why the report is incomplete |
| `fixtures/built.ts` reads FAIL, not UNKNOWN, when the locked toolchain is missing | not changed | a small separate Change if wanted |
| CHG4 BLK1 (TC16) still depends on a supplied report | UNKNOWN without it | supplied by the workflow today |

## Longed For

The promotion of this collector to main, then the CHG11 DO once Engineering CHG30 and PACKAGES CHG28 are on main, and CHG8 (`verify self`). Footprint-guard Cases for closed Changes wait until CHANGES is invested in.
