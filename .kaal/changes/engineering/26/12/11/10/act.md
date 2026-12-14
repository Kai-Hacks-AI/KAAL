# ACT - Engineering CHG56: a collector is named exactly `kaal/<capability>/<name>`, and a proven no-op SYNC is SKIPPED

This retrospective covers [CHG56](../../../../../../../engineering/.kaal/02-changes/CHG56/plan.md): PLAN [#5031](https://github.com/Kai-Hacks-AI/KAAL/pull/5031) and DO [#5040](https://github.com/Kai-Hacks-AI/KAAL/pull/5040). It is an Engineering prototype of two things the package routes (CHG54) need. First, `route-line.sh` refuses a from/into branch under `kaal/` that is not `kaal/<capability>/<name>` (`route: FAIL (... a collector is named exactly kaal/<capability>/<name>) -> skill kaal-releases`) before asking RELEASES. Second, `--sync --no-change`: when the caller computed the paths successfully and the head tree equals the base tree, the line is `route: SKIPPED (a proven SYNC that changes nothing ...)`, exit 0, never PASS; an empty list alone stays UNKNOWN, and `--no-change` without `--sync` or with paths is ERROR. TC659 to TC661 are GREEN 12/12, and CHG54's TC654 passes 3/3 against this script. Nothing is installed.

## Liked

- The CPO hold changed the no-op case from PASS to SKIPPED with proof from Git; the result keeps "nothing to route" distinct from "routed and fits".
- Prototyping in Engineering cleared CHG54 BLK3 without waiting for RELEASES, and says plainly it retires when RELEASES owns exact segment matching.

## Learned

- Asking RELEASES for an empty path list gives UNKNOWN (`NO_PATHS`) even with `--sync`; the only no-op Engineering may call is one it proved from Git itself. BLK1 for non-empty SYNCs into a collector stays a RELEASES need.
- SKIPPED is a new outcome: aggregate consumers must treat it as neither PASS nor FAIL.

## Lacked

- The row that passes `--no-change` (`kaal-releases.yml`) is not written; it is its own Change and WIRE.
- Collectors with old names still exist; they must be migrated or resolved BEFORE the WIRE (CPO requirement), or the name rule would refuse their promotions.
- CHG55 changes the same script; whichever WIRE lands second carries the other's change.

## Longed For

Promotion, then one WIRE of `route-line.sh` with Kai's own go on that exact PR, after the old-name collectors are migrated. Retire the name rule when RELEASES supports an exact one-segment step.

## Closed

The Change is closed on its collector `kaal/engineering/collector-names`. Nothing is claimed about `main` before the promotion.
