# DO CHG8 - BOOTS adopts the SHARES command contract

## What changed

- `13-source/kaal.ts` builds every result and every help text through `@kaihacksai/kaal-shares` (`createResult`, `serialize`, `exitCodeOf`, `helpText`). A success prints one PASS result line with the written path; a refusal on a finding (different standard or Skill present, package lacks the Skill, symlink) is FAIL with a `REFUSED` diagnostic; misuse (unknown command, bad arguments, unusable paths) is ERROR with a `USAGE` diagnostic. Statuses come from the library, not from this package.
- SHARES is bundled: `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz` (packed from main by PACKAGES Pick and Pack), referenced by the plain version `0.0.1-rc.0` in `package.json` with `bundleDependencies`, and by `file:vendor/...` in `package-lock.json` (the pattern of PACKAGES `shares-dependency.md`). `13-source/shares.d.ts` declares the library types because SHARES ships none.
- README, AGENTS.md and the Skill point to SHARES for result lines, exit statuses and `help`; none restates the contract.
- Rehearsal `20-learnings/rehearsals/RH1/runs/261206-02` records one fresh Sonnet agent working from the installed Skill only, against the digest of the shipped Skill.

## Evidence

Observer report of `kaal-tests verify packages/kaal-boots` on this branch after SYNC #4150 (collector and main's PACKAGES CHG14 as merged, no copied or substituted PACKAGES, Node 24, `npm ci` in kaal-tests): `kaal-tests/observer@1`, 10 Cases GREEN (TC1 to TC4, TC15, TC17 to TC20, TC23), 2 UNKNOWN (TC21 and TC22, the supplier blocks, which read Observer reports of the SHARES Cases that nobody supplied; UNKNOWN is kept), report incomplete, exit 2. The report is attached to the PR thread.

The CI job "KAAL tests - verify packages" still shows these Cases as RED/UNKNOWN: its `kaal-tests` fails with "Cannot find package '@kaihacksai/kaal-shares'" before running any Case (the job does not install the TESTS dependencies), so the failure is the job's, not a verdict on BOOTS. The same crash applies to any package the job verifies.

The Skill rehearsal (RH1 run 261206-02) was made with the BOOTS tarball packed by the synchronized collector's own PACKAGES.

## Open

- The CI verify job needs the TESTS dependencies installed (Engineering's wiring, a WIRE needing Kai's go) before it can show these Cases.
- The rehearsal agent did not run `kaal-shares check` on the lines; a possible Skill refinement, not a requirement.
