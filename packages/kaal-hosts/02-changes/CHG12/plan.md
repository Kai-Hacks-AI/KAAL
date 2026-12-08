---
id: CHG12
guid: d43be601-b3cd-40df-affa-78700796e6da
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: bb793178-1c71-4a6a-b437-06b0ea37b410
    kind: planned
    reason: GAP1 - HOSTS depends on SHARES; RED until the CHG12 series removes the dependency
  - guid: 5460db28-a9ee-4644-8913-a74abdeec8ac
    kind: planned
    reason: TC45 (REQ6) - HOSTS still depends on and imports SHARES; RED until the CHG12 series removes it
---

# PLAN - HOSTS is a library and depends on no KAAL package

## Why

Kai (2026-12-07): every package may depend on SHARES and HOSTS, SHARES may depend on HOSTS, and HOSTS depends on nothing from KAAL; SHARES and HOSTS sit at the bottom. HOSTS is a library, or a set of libraries, and nothing more. No package calls the `kaal-hosts` commands, so there is nothing to hand over: a future consumer that wants a command builds it with SHARES in its own package. A PLAN only: no DO, WIRE or publication.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-depends-on-shares.md) | `package.json` depends on and bundles `@kaihacksai/kaal-shares` and declares a `bin`; the `kaal-hosts` commands print and exit through the SHARES library. | No `bin`, no command layer, no `@kaihacksai/*` dependency or import. REQ6 says so. |

## What the DO does

1. Re-aim the Cases of REQ3, REQ4, REQ5, REQ8 and REQ9 at the exported functions through the public library interface, one requirement at a time. Each re-aimed Case is a narrow amendment before its DO, as the Case discipline asks.
2. Remove the command layer (`13-source/kaal-hosts.ts` and the `bin`), the SHARES dependency, TC11 and the SHARES conformance requirement.
3. TC44 and TC45 turn GREEN.

The classification of results (FAIL for an established negative, UNKNOWN for what cannot be established, ERROR for what cannot be reached) stays, as the vocabulary of the functions' return values; only the envelope, the exit codes and the help leave HOSTS.

## Effect on the HOSTS rc.0 release (CHG9, CHG10)

HOSTS no longer waits for SHARES on npmjs. CHG9 BLK2 and BLK3 and CHG10 GAP1 (the bin's shebang) are withdrawn in this PLAN; CHG10 GAP3 becomes "nothing bundled".

## Verification

TC45 is the enduring target Case of REQ6: no `bin`, no dependency field and no source import names a `@kaihacksai/*` package. TC44, the change Case of GAP1, reads `package.json` only. Both are RED today.

## Not here

Any consumer command, any change to SHARES, and anything that publishes.
