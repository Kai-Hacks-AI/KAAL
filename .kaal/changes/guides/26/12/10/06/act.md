# ACT - GUIDES CHG8, `kaal-guides verify self`

This retrospective closes CHG8 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4736](https://github.com/Kai-Hacks-AI/KAAL/pull/4736), its amendments [#4743](https://github.com/Kai-Hacks-AI/KAAL/pull/4743) and [#4751](https://github.com/Kai-Hacks-AI/KAAL/pull/4751), and the DO [#4748](https://github.com/Kai-Hacks-AI/KAAL/pull/4748), on the verify-self collector. Nothing is published or wired.

## Liked

Following CHANGES' shipped self-check meant GUIDES invented no mechanism. The two Test Cases that make the answer trustworthy, UNKNOWN for a missing file and for one missing title, were written red first and drove the expected-title list.

## Learned

Two reviews each found a real hole that the first plan did not name. A placed copy of the Skill cannot resolve SHARES without a `node_modules` beside it (amendment 1). A title list alone does not make a run complete: a `todo` Test Case, and a runner that exits non-zero, still print `ok` titles, and Node reports the abnormal file as a failed entry named by its path, which is not an observed failure of a Test Case (amendment 2). Conformance is SHARES' own `interpretRun`, not our own field assertions.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| The shipped self-check works in the packed artifact installed from a registry | unproven | the rc.0 release Test Case (CHG15) runs `verify self` on the packed artifact |
| `verify self` is run by CI | not GUIDES' | Engineering decides the row; every WIRE needs the Owner's go |
| The local `shares.d.ts` is gone | open | the CHG15 dependency migration removes it and uses the published SHARES types |

## Longed For

Promotion of this collector, then the GUIDES eval Change (CHG16) and the rc.0 release record.
