# DO CHG8 - BOOTS adopts the SHARES command contract

## What changed

- `13-source/kaal.ts` builds every result and every help text through `@kaihacksai/kaal-shares` (`createResult`, `serialize`, `exitCodeOf`, `helpText`). A success prints one PASS result line with the written path; a refusal on a finding (different standard or Skill present, package lacks the Skill, symlink) is FAIL with a `REFUSED` diagnostic; misuse (unknown command, bad arguments, unusable paths) is ERROR with a `USAGE` diagnostic. Statuses come from the library, not from this package.
- SHARES is bundled: `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz` (packed from main by PACKAGES Pick and Pack), referenced by the plain version `0.0.1-rc.0` in `package.json` with `bundleDependencies`, and by `file:vendor/...` in `package-lock.json` (the pattern of PACKAGES `shares-dependency.md`). `13-source/shares.d.ts` declares the library types because SHARES ships none.
- README, AGENTS.md and the Skill point to SHARES for result lines, exit statuses and `help`; none restates the contract.
- Rehearsal `20-learnings/rehearsals/RH1/runs/261206-01` records one fresh Sonnet agent working from the installed Skill only, against the digest of the shipped Skill.

## Evidence

TC1 to TC4, TC15, TC17 to TC20 and TC23 pass. The Cases build BOOTS through the PACKAGES of main (CHG14, Pick carries bundled dependencies); the collector's own `kaal-packages` does not yet carry CHG14, so I ran them with main's `kaal-packages` copied over the collector's, and did not commit that copy. They need a freshness SYNC of main into the collector to pass in CI.
TC21 and TC22 read Observer reports of the SHARES Cases and stay UNKNOWN without them. Exit statuses of the rehearsal were re-run by the author (FAIL exit 1, ERROR exit 3).

## Open

- Freshness SYNC of main (PACKAGES CHG14) into the collector before CI can show TC1 to TC4 GREEN.
- The rehearsal agent did not run `kaal-shares check` on the lines; a possible Skill refinement, not a requirement.
