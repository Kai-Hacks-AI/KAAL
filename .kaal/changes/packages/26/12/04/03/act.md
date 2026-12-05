# ACT - Conform PACKAGES to the Case standard

This retrospective covers [PACKAGES C4](../../../../../../../packages/kaal-packages/02-changes/C4/plan.md): the PLAN [#3868](https://github.com/Kai-Hacks-AI/KAAL/pull/3868), the dependency SYNC [#3940](https://github.com/Kai-Hacks-AI/KAAL/pull/3940) and the DO [#3949](https://github.com/Kai-Hacks-AI/KAAL/pull/3949), which replaced [#3881](https://github.com/Kai-Hacks-AI/KAAL/pull/3881).

## Liked

The Case standard now holds in the package itself. Requirement Cases sit beside their requirements with TC ids and unchanged GUIDs, targets carry an id and a guid, nothing stores a Case reference, and the change Cases TC14 to TC17 are executable and each test only their own gap. The supplier block B1 is met through evidence: TC18 reads the TESTS Observer report of TC47 and nothing else.

## Learned

- The first DO waited for TC47 on main and went stale: the collector gained C5 and C6 test changes, the head could not be force-pushed, and a rename-heavy diff conflicted. Replaying the same DO as plain commits on a synced collector was cheaper than resolving it.
- A Case that consumes evidence must say what is UNKNOWN. TC18 treats a missing, unreadable, incomplete or failed observation as skipped, and is RED only for a complete, successful observation that the supplier Case failed.
- A Case that only describes a check in Markdown is not evidence. The CPO asked for executable Cases, and an executable one is also easy to read.
- T6 and T8 stopped reaching into tarball internals once C5 supplied `pick --compiler`, so no separate Change was needed.

## Lacked

TC4, TC5 and TC9 are still described Cases and read UNKNOWN: Ship, Confirm and the conformance report have no body. The `check-test-cases` scan still lists `unverified-target` for REQ4, REQ5, REQ8 and for gaps and blocks of closed Changes.

## Longed For

Promote C4, then plan package identity with its own Case for BOOTS, and continue with Ship and Confirm.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
