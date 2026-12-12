---
id: CHG56
guid: 7a3f0c52-9b1e-4d6a-8e47-5c2d1f9a0b36
---

# PLAN - Engineering prototype: a collector name has exactly three segments, and a no-op SYNC is stated

## Why

Kai's rule: a collector is exactly `kaal/<capability>/<name>`; any other layout is forbidden. CHG54 (BLK3) needs RELEASES to let a route step name exactly one segment, because `*` matches `/`. Kai's game plan (12-12/13): gaps are prototyped in Engineering first, and maybe driven into the capability later. The name rule is deterministic from the two branch names alone, so Engineering can enforce it now, in its own row, without waiting.

## From

`route-line.sh` passes the branches to RELEASES and states its verdict. A delivery from or into `kaal/a/b/c`, `kaal/releases/a/b` or `kaal/x` is judged only by the confs, and a step `*` matches `/` too, so a deeper or shorter name passes wherever a conf allows it.

## To

`route-line.sh` (source `engineering/13-source/github/scripts/`) refuses, before it asks RELEASES, a delivery whose from or into branch starts with `kaal/` and is not exactly `kaal/<capability>/<name>`: three non-empty segments. As a pull request, as a promotion and as the target of a SYNC. The line is `route: FAIL (<branch>: a collector is named exactly kaal/<capability>/<name>) → skill kaal-releases`, exit 1, and the `result` output states the same FAIL. It adds a refusal and never a PASS: every other branch (`feature/x`, `wire/x`, `eval/<cap>`, `hotfix/x`, `main`) and every three-segment collector reach RELEASES unchanged.

Second, a proven SYNC that changes nothing (CPO hold on RELEASES #5030: `route` with an empty path list stays UNKNOWN, `NO_PATHS`, with or without `--sync`): `route-line.sh --sync` with an empty list of changed paths prints `route: PASS (0 paths, a SYNC that changes nothing)` (exit 0, `result` PASS with zero counts) without asking RELEASES. The caller has already established the SYNC identity from Git (`sync-fact.sh`), and there is nothing to judge; the name rule above still applies first. Without `--sync` an empty list stays UNKNOWN.

## Because

It closes the layout hole with one deterministic rule that sits where the delivery is already judged. It is a prototype: the name shape belongs to the route language, so when RELEASES answers BLK3 this check is removed from `route-line.sh` (a later Change) and TC654 of CHG54 judges the same behaviour from the package. Until then TC654 is GREEN through `route-line.sh`, which is the very script its Cases call.

## Test Cases

[TC659](gaps/GAP1-a-collector-has-exactly-three-segments.case.test.ts) verifies [GAP1](gaps/GAP1-a-collector-has-exactly-three-segments.md): six bad names (`kaal/a/b/c`, `kaal/releases/a/b`, `kaal/x`, `kaal/`, `kaal//x`, `kaal/a/`) are refused as the source of a promotion with the exact line, and a bad name is refused as the target of a pull request and of a SYNC. RED today (7 tests).

[TC660](gaps/GAP2-every-other-delivery-is-judged-as-before.case.test.ts) verifies [GAP2](gaps/GAP2-every-other-delivery-is-judged-as-before.md): three-segment collectors and `wire/x`, `eval/<cap>` pass, `feature/x` into main is still refused by RELEASES and not by the name rule. These pass today (2 tests) and must stay GREEN.

[TC661](gaps/GAP3-a-sync-that-changes-nothing-is-stated.case.test.ts) verifies [GAP3](gaps/GAP3-a-sync-that-changes-nothing-is-stated.md): a `--sync` with no changed path is the stated PASS; without `--sync` an empty list stays UNKNOWN; a bad collector name is still refused first. RED today (2 tests).

All run the real `route-line.sh` and the real RELEASES command with a permissive conf (`kaal/**`), so only the name rule can refuse. Validated GREEN (11/11) against a throwaway check, then removed.

## Order

The collector `kaal/engineering/collector-names` is cut from main. The DO changes the source script only. One WIRE follows (the corrected `.github/scripts/route-line.sh`), with Kai's go on its exact PR; the WIRE of CHG55 changes the same file and the two WIREs are separate, so whichever lands second carries the other's change (SYNC first).

## Needs (stated)

- Open collectors under old names (`kaal/<name>`, `kaal/<area>/<name>`) fail `route` once the WIRE is on main; CHG54's transition note applies and listing them is the first step of the WIRE.
- BLK1 (a SYNC into a collector refused by the reserved step, when main changed other packages) cannot be prototyped here: judging those paths otherwise would repeat RELEASES' work. It stays a RELEASES need, as does BLK2. Only the empty case is Engineering's, stated in GAP3.

## Out of scope

Any WIRE, ruleset or variable; the package confs of CHG54; the capability part of the name (any non-empty capability passes the name rule; the confs decide which capabilities exist); removal of the check when RELEASES answers BLK3.
