# DO - GUIDES retires the old block Cases that read UNKNOWN

The DO is on the CHG12 PLAN [#4574](https://github.com/Kai-Hacks-AI/KAAL/pull/4574) and its amendment 1 [#4576](https://github.com/Kai-Hacks-AI/KAAL/pull/4576) (TC11), merged as [#4575](https://github.com/Kai-Hacks-AI/KAAL/pull/4575). Behaviour of the command, the rules and the workflow does not change.

## What changed

- **Retired.** TC23 (CHG5 BLK1), TC32 (CHG7 BLK1) and, by the amendment, TC11 (CHG3 BLK1), each with its block file. TC16 (CHG4 BLK1) stays: the workflow supplies its report.
- **Kept.** `02-changes/CHG12/retired.md` records each Case's id and guid, its block and guid, what it checked, and the last commit on main that holds it (`82e4b366`). CHG7's runner files, the closed PLANs and all permanent requirement Cases are untouched.
- **TC48** asserts all three retired, by guid, and that `retired.md` names them by guid and the CHG7 runners still exist. RED before, GREEN after.

## Verified

`verify kaal-guides` GREEN on the DO (head `02b6563b`); every Case in its report GREEN. After `npm ci` locally, `test:changes` passes 25 of 25 with 1 todo (TC16). Eight failures seen earlier in a container without the locked `@types/node` had that one cause and are not defects.
