# ACT - Engineering CHG59: the planning scope becomes visible on GitHub (prototype)

This retrospective covers [CHG59](../../../../../../../engineering/.kaal/02-changes/CHG59/plan.md): PLAN [#5059](https://github.com/Kai-Hacks-AI/KAAL/pull/5059), DO [#5068](https://github.com/Kai-Hacks-AI/KAAL/pull/5068) (CPO approved) and SYNC [#5230](https://github.com/Kai-Hacks-AI/KAAL/pull/5230) (CPO approved), all merged on the collector `kaal/engineering/plans-prototype`.

## Test results

- TC668 to TC671 (Change Cases) went RED to GREEN on the DO (15 of 15 tests), running the real `plans-facts.sh` against throwaway trees.
- The only red check on the DO was `observe engineering standard`, the known TC725 debt, which is not required and is not caused by this Change.
- The SYNC brought the collector level with `main` (60 commits) before the DO merged. Nothing newer was removed, and the CHG59 PLAN is preserved.

## Liked

- One reader serves both surfaces (the CI row and the cron report), so they cannot drift, and there is one thing to retire.
- Every output line says `plans (provisional):`. It states facts only: a Case file `exists` or is `missing`, and no line reads as readiness. When it cannot run it says UNKNOWN and exits 0.

## Learned

- A collector can fall far behind `main` unnoticed when no SYNC PR is open: it was 60 commits behind. The exchange overview should name the SYNC PR for every collector that is behind.
- The CPO's condition holds: exit 0 is informational. A consumer must never read it as a passing verification gate.

## Lacked

- No workflow runs the reader yet. The `KAAL plans` row and the cron report are each their own Change and WIRE with the Owner's own go. Making the row required is a ruleset change, also with the Owner's go.
- Case and block state (GREEN/RED) is not read, by design. If wanted, it comes from TESTS through the Observer report, never from Engineering.

## Longed For

Promotion by Promoting, then the row and cron Changes when the Owner says so. The reader is retired in the Change that makes the row call `kaal-plans verify`.

## Closed

The Change step is closed on its collector `kaal/engineering/plans-prototype`. Nothing is claimed about `main` before the promotion. No WIRE and no ruleset write is made by it.
