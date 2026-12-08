# PLAN - GUIDES adopts SHARES' `verify result`

## Intent

GUIDES judges whether its own command conforms to the shared contract by asking SHARES, never by its own mapping ([REQ3](../../11-requirements/req3.md)). SHARES CHG4 renames that question: `kaal-shares check <file>` becomes `kaal-shares verify result [--exit <code>]` and reads one result from standard input, with no alias and no file handling. GUIDES keeps its dependency on SHARES and moves to the new verb, so nothing of GUIDES' behaviour changes, only how its Cases and pointers ask SHARES. It must land before SHARES CHG4 is promoted, or GUIDES' Cases read "unknown command check" against the new SHARES.

## Current and target

Current: GUIDES bundles SHARES as a vendored tarball (`vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz`). That copy knows `check <file>` and not `verify result`. The Cases' conformance helper (`11-requirements/test-cases/fixtures/command.mjs`) writes the command's result to a file and runs `check`.

Target ([REQ3](../../11-requirements/req3.md), unchanged): conformance is judged by the bundled SHARES, now through `verify result`.

- The vendored SHARES tarball is the one built from SHARES CHG4. Its version stays `0.0.1-rc.0`. `package.json` and `package-lock.json` follow.
- The conformance helper gives SHARES the command's last stdout line on standard input and the exit code, and reads its verdict. GUIDES does the file handling that SHARES no longer does, as before.
- Every pointer that names the old verb (README, AGENTS.md, the Skill's references, Case comments) names `verify result`. Where a pointer only refers to the contract it stays a reference.
- Nothing about `verify skill`, the rules, the Skill's Done section or any diagnostic changes. No new command, no new dependency, no wiring.

## Gaps and blocks

| Id | What | Case |
|---|---|---|
| GAP1 | the bundled SHARES does not know `verify result` | TC24 |
| BLK1 | SHARES delivers `verify result` | TC25 |

TC24 runs the bundled `kaal-shares` with `verify result --exit <code>` on a conforming GUIDES result from standard input and expects the matching outcome. It is RED today (the bundled copy answers wrong usage). TC25 reads a supplied Observer report for SHARES' Case of `verify result` (TC320, guid `85e0a8a4-c536-487d-a998-629bfa91f4ca`). It is GREEN only when the report is complete and shows that Case GREEN with a succeeded execution, and the report is bound to a commit (`KAAL_OBSERVED_COMMIT`) that is on the supplier ref (`KAAL_SUPPLIER_REF`, default `origin/main`) and still holds that Case. Missing, incomplete or unbound evidence is UNKNOWN; a bound commit that is not on the ref or lacks the Case is RED. The existing behavioural Cases (TC7, TC12 to TC18) stay GREEN through the move.

Status: BLOCKED until BLK1 is GREEN.

## Open question for the Owner

The break must be fixed before SHARES CHG4 is promoted, but BLK1 on `origin/main` can only be met after it. The sequence that fits is: the DO starts when TC25 is GREEN against SHARES' collector (`KAAL_SUPPLIER_REF=origin/kaal/engineering/kaal-shares-chg4`) with SHARES' DO built, GUIDES' Change lands on its own collector and is promoted, then SHARES' promotion follows. Which supplier ref counts for BLK1 is a PROMOTION order decision. This PLAN assumes the collector, and does not change the rule that a supplier counts only once on main for anything else.

## DO

Refresh the vendored tarball from SHARES CHG4's Pick and Pack (digest recorded in the DO record), update `package.json` and the lock, change the helper to `verify result` on standard input, update the pointers, and run all GUIDES Cases against the refreshed package.

## Scope

GUIDES' use of SHARES. SHARES' command and its tarball are SHARES'. How CI runs the Cases is Engineering's. CHG5 (TypeScript) is independent; if both are open, this Change goes first because it is a SHARES prerequisite.
