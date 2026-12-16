---
id: CHG14
guid: f54e7465-f76c-41a9-ad34-f51d4f306010
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 927a253f-3628-46e4-8e7e-46bf92e83dbc
    kind: planned
    reason: GAP1 - a result over 64 KiB through a pipe is cut; RED until the CHG14 DO
---

# PLAN CHG14 - the command's whole result reaches the reader

## Why

Engineering (issue #5226, reproduced read-only on main): `emit` in `13-source/skills/kaal-releases/scripts/kaal-releases.ts` writes the result and calls `process.exit(code)`. With stdout a pipe (`route-line.sh` reads `out=$(...)`), what is buffered beyond 64 KiB is lost. A SYNC of 566 paths gives 73,643 bytes, cut at 65,536, so the route line reports "UNKNOWN (no readable result, the command exited 0)". Deliveries of roughly 450 paths and more get UNKNOWN instead of their verdict, and `route` is required on main. Reproduced here: 700 paths give 97,349 bytes to a file and 65,536 through `out=$(...)`. Owner GO (Kai via CPO, 12-16 07:51 UTC): a narrow RELEASES source Change; no WIRE, ruleset, publication, CHANGES or GUARDS Change.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-emit-cuts-large-result.md) | The command exits before a pipe has drained; a result over 64 KiB is cut while the status says PASS. | REQ3 amended (guid `34c6fd5a-e37b-44d4-92f7-67210b03aec3`): the whole result of `route` reaches the reader whatever its size. |

## What the DO does

- `emit` sets `process.exitCode` and returns instead of calling `process.exit`, so stdout drains before the process ends. Every command shares `emit`, so all are fixed; nothing else changes.
- Amends REQ3 by one sentence and its permanent Case TC7 on touch with a large-result guard.

## Test Cases

[TC763](gaps/GAP1-emit-cuts-large-result.case.test.ts) verifies [GAP1](gaps/GAP1-emit-cuts-large-result.md), RED today: 700 long paths on a governed route give a result over 64 KiB, read through a pipe, which stops at 65,536 bytes and does not parse. It stays in this package and reads only the built command.

## Needs (stated, not placed)

The same `process.exit` after a write exists in `kaal-changes.ts` and in the GUARDS `cli.ts`; those belong to CHANGES and GUARDS and are not touched here.

## Not here

No WIRE, ruleset, tag or publication; no CHANGES or GUARDS Change; no change to the result format.
