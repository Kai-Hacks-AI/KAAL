# PLAN - GUIDES adopts SHARES' `verify result`

## Intent

GUIDES judges whether its own command conforms to the shared contract by asking SHARES, never by its own mapping ([REQ3](../../11-requirements/req3.md)). SHARES CHG4 renames that question: `kaal-shares check <file>` becomes `kaal-shares verify result [--exit <code>]` and reads one result from standard input, with no alias and no file handling. GUIDES keeps its dependency on SHARES and moves to the new verb, so nothing of GUIDES' behaviour changes, only how its Cases and pointers ask SHARES. It follows SHARES CHG4 on main and is promoted on its own (Owner, 8 December: the joint promotion is superseded). Main never breaks in between: the conformance helper (GUIDES CHG10, on main) asks `verify result` first and falls back to `check`, so it works against either SHARES.

## Current and target

Current: GUIDES bundles SHARES as a vendored tarball (`vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz`). That copy knows `check <file>` and not `verify result`. The Cases' conformance helper (`11-requirements/test-cases/fixtures/command.mjs`) asks `verify result` first and falls back to writing the result to a file and running `check` (CHG10, expand-and-contract).

Target ([REQ3](../../11-requirements/req3.md), unchanged): conformance is judged by the bundled SHARES, now through `verify result`.

- The vendored SHARES tarball is the one Picked and Packed from SHARES CHG4 as it is on main. Its version stays `0.0.1-rc.0`. `package.json` and `package-lock.json` follow.
- The conformance helper asks `verify result` only: the `check` fallback and its file handling are deleted (the contract step of CHG10's expand-and-contract), since the bundled SHARES now knows the verb.
- Every pointer that names the old verb (README, AGENTS.md, the Skill's references, Case comments) names `verify result`. Where a pointer only refers to the contract it stays a reference.
- Nothing about `verify skill`, the rules, the Skill's Done section or any diagnostic changes. No new command, no new dependency, no wiring.

## Gap

| Id | What | Case |
|---|---|---|
| GAP1 | the bundled SHARES does not know `verify result` | TC24 |
| GAP2 | the conformance helper still falls back to `check` | TC44 |

TC24 runs the bundled `kaal-shares` with `verify result --exit <code>` on a conforming GUIDES result from standard input and expects the matching outcome. It is RED today (the bundled copy answers wrong usage) and GREEN once the vendored tarball is the one built from SHARES CHG4. The existing behavioural Cases (TC7, TC12 to TC18) stay GREEN through the move.

TC44 (GAP2, amendment 8 December) is the contract step of CHG10's expand-and-contract: against a SHARES that knows only `check` the helper gives no verdict and never asks `check`; against one that knows `verify result` it asks only that. It is RED today (the helper still falls back) and GREEN once the fallback is deleted. CHG10's Case TC42 asserts the fallback itself, so its test "the helper still uses a SHARES that knows only `check`" is retired by this Change with the fallback; the other TC42 tests (a `verify result` verdict is used, a FAIL is final, a SHARES that knows neither gives no PASS) stay and stay GREEN. Nothing else of TC42 changes.

## Block and promotion

BLK1: SHARES CHG4 is on main (promotion #4495, `35f4e987`). That is a normal block, met today; the Case for it is SHARES' own TC320 on main, not a Case here. GUIDES CHG6 is promoted on its own, after SHARES CHG4 and after GUIDES CHG10 (both on main). The earlier "promoted together" wording is withdrawn. The collector is `kaal/engineering/kaal-guides-verify-result-collector`, cut from main, holding only this Change. CHG5 (TypeScript) is not a prerequisite: it merges main later and ports the helper change into `command.ts` at that SYNC.

## DO

Refresh the vendored tarball from Pick and Pack of SHARES CHG4 on main (digest recorded in the DO record), update `package.json` and the lock, remove the `check` fallback so the helper only asks `verify result` on standard input, update the pointers, and run all GUIDES Cases against the refreshed package.

## Scope

GUIDES' use of SHARES. SHARES' command and its tarball are SHARES'. How CI runs the Cases is Engineering's. CHG5 (TypeScript) is independent.
