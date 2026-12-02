# C321 change

Asked by the CPO on #3279 (2 Dec): separate the Hosting Node reclassification Case where appropriate. Order: Hosting C219, then Core C51, then Engineering C56, each independently deliverable.

## What this Change does

Moves F117 and T1888 (`engineering/placement/02-requirements/F117-hosting-is-typed-by-core/`) from engineering/C56 into this Change, byte for byte, still `.red.mjs`. The Case, its id and its assertions are unchanged: Hosting's Node (`kaal/Hosting.md`, or `13-source/kaal/Hosting.md` after the layout migration, failing if both exist) must be typed `KAAL Capability`, with a type id equal to the SHA-256 of the exact bytes of Core's `KAAL-Capability.md`. It is RED on main today (Hosting is typed `KAAL Extension`) and goes GREEN when Hosting's C219 is on main. Nothing here needs Core C51.

## Order and dependency

- **DO:** renames T1888 to `.test.mjs` and nothing else; it lands after Hosting C219 is on main, never before. No dependency on Core C51 or on C56.
- **C56:** a narrow amendment removes T1888 and F117 from its PLAN (its collector holds them as a draft). C56 then needs only Core C51 on main, for the redelivery.

## Not in this Change

Any change to Hosting's Node, Core's Definition or the Case's assertions; a WIRE; a release.
