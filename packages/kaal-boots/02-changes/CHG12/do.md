# DO CHG12 - The BOOTS Cases reach PACKAGES through its public command entry

## What changed

The shared fixture `11-requirements/fixtures/boots-build.ts` reads the PACKAGES command from the `bin` entry `kaal-packages` of the installed PACKAGES manifest. No BOOTS Case or fixture names a file of PACKAGES' scripts, so CHG25's move of those scripts to TypeScript does not touch BOOTS. One import and one line of the fixture; no BOOTS source change.

## Evidence

TC47 (GAP1) is GREEN (it was RED on the PLAN). Pick and Pack of BOOTS run through the new `bin` lookup against PACKAGES as it is on main (Node 24). TC1 and TC2 still fail on this collector, and only on the known defect that this collector, cut from main, does not carry CHG10 (CHG10 is a different Change on its own collector): the packed BOOTS cannot find `@kaihacksai/kaal-shares` (`dist/kaal.js` is outside the Skill). They were not made GREEN here. The same fixture is part of the CHG10 DO's tree, where TC1 and TC2 are GREEN with the old path; the `bin` lookup was not run on that tree.

## Open

Not observed against PACKAGES after CHG25: it is not on main. The `bin` entry is the contract that Change keeps (its PLAN says `bin` points at the built JavaScript), so the fixture needs no further change; this stays UNKNOWN until CHG25 lands.
