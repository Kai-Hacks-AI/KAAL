# ACT - PACKAGES commands follow the common command contract for help and misuse (CHG15)

This retrospective covers the PLAN [#4211](https://github.com/Kai-Hacks-AI/KAAL/pull/4211) and the DO [#4236](https://github.com/Kai-Hacks-AI/KAAL/pull/4236) on the collector `kaal/engineering/kaal-packages-chg15`. It answers a finding of the SHARES conformance eval (RH2, #4086): `help`, `--help`, `pick`, `pack` and an unknown command all exited 2 with a Usage line on stderr and no result.

## Liked

The Change stayed small and kept domain behaviour untouched. `help`, `--help` and `-h` for the command and for each of Pick, Pack, Ship and Confirm print plain help from the SHARES library, exit 0, and print no result. A wrong invocation prints a conforming ERROR result (diagnostic code `USAGE`) with the exit code the library gives it. TC32 (the change Case) went from RED 2 of 2 to GREEN, and REQ14 got its enduring target Case TC35, which tests through the installed command and asks the SHARES library for what conforms.

## Learned

- The CPO asked that full SHARES conformance, Pick and Pack included, be stated as the target, and that the migration of the Pick and Pack reports be tracked as its own Change rather than left as an exception. REQ14 and the PLAN now say so.
- Rejecting an option-like target had been done for Pick and Pack only. Ship and Confirm reported it as an unreadable receipt, a failure of the subject. The CPO caught the inconsistency in review. TC35 now covers all four commands and asserts the `USAGE` code, and it was shown RED for Ship and Confirm before the fix.
- A PLAN that adds a requirement can carry its target Case in the DO, since the change Case dies with the Change.

## Lacked

- The migration of the Pick and Pack reports. They still print bare JSON on stdout, which many Cases and consumers read. It needs its own PLAN that lists every consumer of that shape, keeps the report unchanged in `detail`, and ends with a target Case. It is recorded in project memory and in the PLAN, and it is not started.
- Integrated evidence on main. The whole suite on Node 24 on the DO's first head was 50 tests, 49 pass, 0 fail, 1 skipped (TC18, UNKNOWN by design): `/mnt/project-files/packages/chg8/full-suite-chg15-do-2026-12-07.txt`. The review amendment re-ran only TC32, TC35, T4 and T5 (all GREEN), since it touched one guard in the dispatcher and one Case. The CHG10 and CHG17 DOs edit the same dispatcher, so the first SYNC will need `bind` and `list` added to the command table by hand.

## Longed For

The promotion of this collector, a SYNC that merges CHG10 and CHG17 with it, and then the Pick and Pack report migration.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
