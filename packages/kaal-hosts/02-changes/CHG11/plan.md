---
id: CHG11
guid: 8c2c806a-e1b7-4e7b-9fa2-224dd059f279
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 5d42d9c7-a29c-4362-b7f7-e66f30d999a1
    kind: planned
    reason: GAP1 - HOSTS has no file-system and path functions; RED until the CHG11 DO
  - guid: 757cb402-6dd6-4016-9069-7c0910c733bb
    kind: planned
    reason: TC42 (REQ10) - the ten functions do not exist yet; not GREEN until the CHG11 DO
---

# PLAN - HOSTS provides the file-system and path work that packages need

## Why

Kai (2026-12-07): there is no operating-system handling in BOOTS or SHARES; it lives only in HOSTS, and a package reaches files, paths and locks through HOSTS. BOOTS named ten functions (its CHG9 BLK15, PR #4282) that today live in `kaal.ts`. HOSTS owns the signatures and delivers them in rc.0 scope. A PLAN only: the DO follows, and BOOTS adopting HOSTS is a separate BOOTS Change.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-has-no-file-functions.md) | The public library of HOSTS holds only `runCommand`. | REQ10: the ten functions, the same on every operating system. |

## Scope and order

The ten functions are one requirement because they share one decision: what differs between hosts is decided in HOSTS. The DO may land them one function at a time, each with its own part of TC42. Nothing here publishes, tags, wires or changes a ruleset. HOSTS rc.0 (CHG9) counts BLK7 (the package is complete) as open until the library carries them: the change Case TC43 is part of BLK7's supplier list.

## Verification

REQ10 is verified by TC42 through the public library only, which is RED today because the functions do not exist: one test per function, with the refusals and the misuse told apart, atomicity and nothing left behind, CRLF and LF kept, a held lock refused and released, and `/` separators. Symbolic links in Cases are made as directory links (`junction` on Windows, which needs no privilege), so the Case never depends on a privilege of the host. The change Case TC43 tests the delta: the library exposes the ten names. Both are RED today.

## Not here

BOOTS' own adoption (a BOOTS Change), the Publisher (CHG8), and anything that publishes.

## Amendment 1 - placeTree leaves nothing behind

CPO review of the DO: REQ10 promises that `placeTree` leaves nothing behind on any failure, which includes the missing parent directories it created. REQ10 is unchanged. The DO removes the parents it created when a later step fails, and TC42 gains a case for a failure after the missing parents exist (a target name too long to stage beside). A directory that was already there is never removed, and cleanup is never recursive over parents: it removes only the empty directories this call created, so content it did not place is never deleted (CPO, second finding). TC42 also holds a file in an existing parent through a failing call.
