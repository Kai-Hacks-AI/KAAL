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
  - guid: 9ddd7eeb-a41c-4d82-89d5-077e3f8cc1d5
    kind: planned
    reason: TC2 (REQ2) - re-aimed at checkGitHubApp; not GREEN until the CHG12 DO adds it
  - guid: 25d17dd1-4185-4634-94f6-06be29a4a415
    kind: planned
    reason: TC3 (REQ3) - re-aimed at publisherIdentity; not GREEN until the CHG12 DO adds it
  - guid: 94d0199e-39b5-4d70-aacf-7009d87a951a
    kind: planned
    reason: TC6 (REQ3) - re-aimed at publisherIdentity; not GREEN until the CHG12 DO adds it
  - guid: 969f0534-2bc7-4c3e-9828-53d580792b59
    kind: planned
    reason: TC7 (REQ4) - re-aimed at the exported createReleaseTag; not GREEN until the CHG12 DO exports it
  - guid: d468c69c-4eb0-4fc6-ae6e-cbfc8b09f489
    kind: planned
    reason: TC8 (REQ5) - re-aimed at the exported createReleaseTag; not GREEN until the CHG12 DO exports it
  - guid: fbc93e52-044b-4d63-9c25-57b287b6236b
    kind: planned
    reason: TC14 (REQ7) - re-aimed at runCommand only; the CHG12 DO makes it GREEN with the rest
  - guid: d83d77d8-fb20-45a6-8921-2b280d434bb3
    kind: planned
    reason: TC17 (REQ8) - re-aimed at observeHost; not GREEN until the CHG12 DO adds it
  - guid: a91c6e03-48d7-4f25-b3e0-5d27c8f1b6a4
    kind: planned
    reason: TC20 (REQ9) - re-aimed at the exported readDestination and retrieveDestination; not GREEN until the CHG12 DO exports them
  - guid: 447d488e-a08e-44cf-a3dd-a62b41a9da2d
    kind: planned
    reason: TC4 (CHG2 GAP1 - checkGitHubApp); re-aimed at the library, not GREEN until the CHG12 DO
  - guid: 10287abd-081f-4fbe-b547-8f18dfb385ac
    kind: planned
    reason: TC5 (CHG2 GAP2 - checkGitHubApp); re-aimed at the library, not GREEN until the CHG12 DO
  - guid: 2347835c-d77e-453b-b539-1c6447075ff3
    kind: planned
    reason: TC15 (CHG4 GAP1 - runCommand); re-aimed at the library, not GREEN until the CHG12 DO
  - guid: ac06e308-449b-4b64-b941-2dbdf6d53c62
    kind: planned
    reason: TC18 (CHG5 GAP1 - observeHost); re-aimed at the library, not GREEN until the CHG12 DO
  - guid: 7d3a5c10-92e4-4b6f-8a1d-e40f6b2c9d57
    kind: planned
    reason: TC19 (CHG6 GAP1 - readDestination and retrieveDestination); re-aimed at the library, not GREEN until the CHG12 DO
  - guid: b6732ded-0107-43ea-93d2-9d5c5b26e7db
    kind: planned
    reason: TC21 (CHG7 GAP1 - publisherIdentity); re-aimed at the library, not GREEN until the CHG12 DO
---

# PLAN - HOSTS is a library and depends on no KAAL package

## Why

Kai (2026-12-07): every package may depend on SHARES and HOSTS, SHARES may depend on HOSTS, and HOSTS depends on nothing from KAAL; SHARES and HOSTS sit at the bottom. HOSTS is a library, or a set of libraries, and nothing more. No package calls the `kaal-hosts` commands, so there is nothing to hand over: a future consumer that wants a command builds it with SHARES in its own package. A PLAN only: no DO, WIRE or publication.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-hosts-depends-on-shares.md) | `package.json` depends on and bundles `@kaihacksai/kaal-shares` and declares a `bin`; the `kaal-hosts` commands print and exit through the SHARES library. | No `bin`, no command layer, no `@kaihacksai/*` dependency or import. REQ6 says so. |

## What the DO does

1. Re-aim the Cases of REQ2, REQ3, REQ4, REQ5, REQ7, REQ8 and REQ9 at the exported functions through the public library interface, one requirement at a time. Each re-aimed Case is a narrow amendment before its DO, as the Case discipline asks (see Amendment 1).
2. Remove the command layer (`13-source/kaal-hosts.ts` and the `bin`), the SHARES dependency, TC11 and the SHARES conformance requirement.
3. TC44 and TC45 turn GREEN.

The classification of results (FAIL for an established negative, UNKNOWN for what cannot be established, ERROR for what cannot be reached) stays, as the vocabulary of the functions' return values; only the envelope, the exit codes and the help leave HOSTS.

## Amendment 1 - the library surface and the re-aimed Cases

Wording only: no behaviour changes. Each requirement says in its own words what its command said, now as a function of the public library (`@kaihacksai/kaal-hosts`). Each re-aimed Case calls that function instead of spawning `kaal-hosts`, and asserts the result's `outcome` (`PASS`, `FAIL`, `UNKNOWN`) where it asserted the exit code, and an `Unreachable` error where it asserted the execution error.

| Requirement | Command today | Function (public library) | Case |
| --- | --- | --- | --- |
| REQ2 | `github-app check <app>` | `checkGitHubApp({ app, declarations? })`: PASS with `verified`, or FAIL with `failed` and a `declaration-problem` for each problem | TC2 |
| REQ3 | `publisher identity` | `publisherIdentity({ declarations? })`: PASS with the report in `detail`, or FAIL | TC3, TC6 |
| REQ4, REQ5 | `github-app create-tag` | `createReleaseTag({ tag, app, sha, repo, pattern, declarations, api?, env? })` (it exists; the DO exports it) | TC7, TC8 |
| REQ7 | `run --cwd <folder> -- <line>` | `runCommand({ commandLine, cwd })` (exported); `InvalidInvocation` for an invalid invocation | TC14 |
| REQ8 | `host` | `observeHost()`: PASS, or UNKNOWN while any fact is unknown, the facts in `detail` | TC17 |
| REQ9 | `destination read` / `retrieve` | `readDestination({ destination, name, version, registry? })`, `retrieveDestination({ ..., out })` (they exist; the DO exports them) | TC20 |

A result is `{ outcome, diagnostics: [{ code, message }], detail? }`, defined by HOSTS itself, and a HOSTS operation that cannot reach what it asks throws `Unreachable`. REQ2 is added to the list of the PLAN, which named five requirements and missed it. REQ1 and REQ6 need no change. The re-aimed Cases are RED (or UNKNOWN through a missing export) until the DO, and are declared above as interim debt. The Cases of TC11 (SHARES conformance) leave with the command layer in the DO.

The Change Cases of CHG2, CHG4, CHG5, CHG6, CHG7 and CHG8 that spawned a command (TC4, TC5, TC15, TC18, TC19, TC21, TC22) are re-aimed at the same functions. CHG3 GAP3 (TC12, `kaal-hosts` answers help) and BLK1 (TC13), and CHG4 BLK1, served the SHARES command contract that HOSTS no longer uses: they are withdrawn with their declarations, and CHG3 and CHG4 say so.

## Effect on the HOSTS rc.0 release (CHG9, CHG10)

HOSTS no longer waits for SHARES on npmjs. CHG9 BLK2 and BLK3 and CHG10 GAP1 (the bin's shebang) are withdrawn in this PLAN; CHG10 GAP3 becomes "nothing bundled".

## Verification

TC45 is the enduring target Case of REQ6: no `bin`, no dependency field and no source import names a `@kaihacksai/*` package. TC44, the change Case of GAP1, reads `package.json` only. Both are RED today.

## Not here

Any consumer command, any change to SHARES, and anything that publishes.
