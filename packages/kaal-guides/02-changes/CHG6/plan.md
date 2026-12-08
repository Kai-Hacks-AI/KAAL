# PLAN - GUIDES adopts SHARES' `verify result`

## Intent

GUIDES judges whether its own command conforms to the shared contract by asking SHARES, never by its own mapping ([REQ3](../../11-requirements/req3.md)). SHARES CHG4 renames that question: `kaal-shares check <file>` becomes `kaal-shares verify result [--exit <code>]` and reads one result from standard input, with no alias and no file handling. GUIDES keeps its dependency on SHARES and moves to the new verb, so nothing of GUIDES' behaviour changes, only how its Cases and pointers ask SHARES. It is promoted together with SHARES CHG4, as one step (Owner, 8 December), so that main never holds one without the other: GUIDES' Cases would read "unknown command check" against the new SHARES, and SHARES' consumers would break.

## Current and target

Current: GUIDES bundles SHARES as a vendored tarball (`vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz`). That copy knows `check <file>` and not `verify result`. The Cases' conformance helper (`11-requirements/test-cases/fixtures/command.mjs`) writes the command's result to a file and runs `check`.

Target ([REQ3](../../11-requirements/req3.md), unchanged): conformance is judged by the bundled SHARES, now through `verify result`.

- The vendored SHARES tarball is the one built from SHARES CHG4. Its version stays `0.0.1-rc.0`. `package.json` and `package-lock.json` follow.
- The conformance helper gives SHARES the command's last stdout line on standard input and the exit code, and reads its verdict. GUIDES does the file handling that SHARES no longer does, as before.
- Every pointer that names the old verb (README, AGENTS.md, the Skill's references, Case comments) names `verify result`. Where a pointer only refers to the contract it stays a reference.
- Nothing about `verify skill`, the rules, the Skill's Done section or any diagnostic changes. No new command, no new dependency, no wiring.

## Gap

| Id | What | Case |
|---|---|---|
| GAP1 | the bundled SHARES does not know `verify result` | TC24 |

TC24 runs the bundled `kaal-shares` with `verify result --exit <code>` on a conforming GUIDES result from standard input and expects the matching outcome. It is RED today (the bundled copy answers wrong usage) and GREEN once the vendored tarball is the one built from SHARES CHG4. The existing behavioural Cases (TC7, TC12 to TC18) stay GREEN through the move.

## No block, one promotion

Supplier work counts only once on main, and that rule stands. GUIDES therefore declares no block on SHARES CHG4: the two Changes are promoted together, SHARES CHG4 and GUIDES CHG6 as one step, and neither reaches main without the other. The DO builds against a tarball Picked and Packed from SHARES CHG4's DO head, with its digest recorded in the DO record; the vendored file in the DO is what the joint promotion carries. SHARES' Case for `verify result` (TC320) is evidence for the joint promotion, not a block Case here. Status: not blocked; the DO may start once this PLAN is merged and SHARES CHG4's DO has a built tarball.

## DO

Refresh the vendored tarball from Pick and Pack of SHARES CHG4's DO head (digest recorded in the DO record), update `package.json` and the lock, change the helper to `verify result` on standard input, update the pointers, and run all GUIDES Cases against the refreshed package.

## Scope

GUIDES' use of SHARES. SHARES' command and its tarball are SHARES'. How CI runs the Cases is Engineering's. CHG5 (TypeScript) is independent; this Change goes first because SHARES' promotion needs it.
