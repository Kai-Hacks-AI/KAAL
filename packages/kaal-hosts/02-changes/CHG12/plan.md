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

# PLAN - HOSTS depends on no KAAL package

## Why

Kai (2026-12-07): every package may depend on SHARES and HOSTS, SHARES may depend on HOSTS, and HOSTS depends on nothing from KAAL; SHARES and HOSTS sit at the bottom and are worked in parallel. HOSTS today depends on SHARES for the command contract (result, exit codes, help). That makes HOSTS sit above SHARES. A PLAN only: no DO, WIRE or publication.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-depends-on-shares.md) | `package.json` depends on and bundles `@kaihacksai/kaal-shares`; the commands print and exit through its library. | HOSTS names no `@kaihacksai/*` package in any dependency field. REQ6 is amended to say so. |

## Decision this PLAN carries (option A, as read from Kai's answer)

HOSTS offers functions that return plain data; the command contract (result envelope, exit codes, help) is not HOSTS' to implement. The `kaal-hosts` command layer therefore leaves HOSTS and belongs to a consumer that may use SHARES. HOSTS does not restate the contract (Kai, 2026-12-05).

## Scope and order, stated plainly

Requirements REQ3, REQ4, REQ5, REQ8 and REQ9 and their Cases are verified today through the `kaal-hosts` commands. Moving the command layer out means each of those Cases is re-aimed at the public functions (or at the consumer's command) in a narrow amendment, one requirement at a time, and TC11 (conformance of every command to the contract) moves with the command layer. That is a series of small amendments, not one step, and each needs its own PLAN before its DO. This PLAN fixes only the direction and the first red: the dependency itself. It does not rewrite those Cases.

The first DO removes the dependency only once the series has re-aimed the Cases, so no Case is left testing a command that no longer exists. Until then the dependency stays and TC44 stays RED.

## Continuity of the existing commands

Nothing is removed until it is carried. The `kaal-hosts` commands (`github-app check|create-tag`, `publisher identity`, `run`, `host`, `destination read|retrieve`) are used today only by HOSTS' own Cases; no other package calls them yet, so there is no owner to name from the repository, and [N1](needs/N1-a-consumer-owns-the-command-layer.md) asks the CPO to name one per command. The order is fixed: (1) a consumer takes the command layer with the same behaviour, its Cases GREEN; (2) HOSTS Cases are re-aimed at the functions, one requirement at a time; (3) only then the dependency is removed and TC44 and TC45 turn GREEN. Until step 3 the dependency and TC11 stay, and rc.0 can ship with the dependency if the series is not ready, as CHG9 BLK2 and BLK3 say.

## Effect on the HOSTS rc.0 release (CHG9, CHG10)

HOSTS no longer waits for SHARES rc.0 on npmjs (CHG9 BLK3), and CHG10 GAP3 (SHARES bundled) is restated as "no bundled dependency". The `bin` of CHG10 GAP1 depends on where the command layer lands, which is decided in the first amendment of the series.

## Verification

TC45 is the enduring target Case of REQ6 (it outlives this Change): no dependency field and no source import names a `@kaihacksai/*` package. TC44, the change Case of GAP1, reads `package.json` only. Both are RED today.

## Not here

The consumer that takes over the command layer, any change to SHARES, and anything that publishes.
