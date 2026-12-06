# DO CHG8 - BOOTS adopts the SHARES command contract

## What changed

- `13-source/kaal.ts` builds every result and every help text through `@kaihacksai/kaal-shares` (`createResult`, `serialize`, `exitCodeOf`, `helpText`). A success prints one PASS result line with the written path; a refusal on a finding (different standard or Skill present, package lacks the Skill, symlink) is FAIL with a `REFUSED` diagnostic; misuse (unknown command, bad arguments, unusable paths) is ERROR with a `USAGE` diagnostic. Statuses come from the library, not from this package.
- SHARES is bundled: `vendor/kaihacksai-kaal-shares-0.0.1-rc.0.tgz` (packed from main by PACKAGES Pick and Pack), referenced by the plain version `0.0.1-rc.0` in `package.json` with `bundleDependencies`, and by `file:vendor/...` in `package-lock.json` (the pattern of PACKAGES `shares-dependency.md`). `13-source/shares.d.ts` declares the library types because SHARES ships none.
- README, AGENTS.md and the Skill point to SHARES for result lines, exit statuses and `help`; none restates the contract.
- Rehearsal `20-learnings/rehearsals/RH1/runs/261206-02` records one fresh Sonnet agent working from the installed Skill only, against the digest of the shipped Skill.

## Evidence

1. Supplier evidence. `kaal-tests verify packages/kaal-shares` on main b6916c9d (SHARES built, Node 24) gives an Observer report in which SHARES TC301 `d1bc0005-e98c-4c74-9c0c-e89f28c4cc50`, TC302 `2380de1b-e90c-4dbf-bbf2-f761082c26be` and TC308 `1ee08847-558a-4328-ad90-83e79bc1dc1e` are GREEN and succeeded (the report holds 7 other RED SHARES Cases of unrelated Changes and is complete).
2. Integrated BOOTS evidence. `kaal-tests verify packages/kaal-boots` on this branch, with the collector's own content after SYNC #4169 (no copied or substituted PACKAGES) and the report above passed in through `BOOTS_CHG8_BLK1_REPORT` and `BOOTS_CHG8_BLK2_REPORT`: `kaal-tests/observer@1`, complete, 12 of 12 Cases GREEN (TC1 to TC4, TC15, TC17 to TC20, TC21, TC22, TC23), exit 0. Without the supplier reports, TC21 and TC22 are UNKNOWN and the report is incomplete (exit 2); that is what the CI job shows, because nothing passes the reports in there.
3. CI. After WIRE #4160 the job "KAAL tests - verify packages" installs BOOTS' dependencies and draws no verdict from a failed install; its remaining UNKNOWN on this PR is only TC21 and TC22, which need the supplier reports. It also prints `Cannot find package '@kaihacksai/kaal-shares'` from `kaal-tests.mjs`, a TESTS-side dependency problem outside this Change.
4. Rehearsal RH1 run 261206-02 (Sonnet, N=1, Skill only) against the digest of the shipped Skill, with the tarball packed by the collector's own PACKAGES. The agent read all four statuses correctly and ran `kaal-shares check` on the unknown-command result and on the install FAIL (both PASS), as the SHARES Skill describes. It named `help` as the exception to structured output. I also re-ran the FAIL (exit 1) and ERROR (exit 3) results myself.

The reports are in `/mnt/project-files/boots/chg8/`.

## Open

- CI will show TC21 and TC22 UNKNOWN until Engineering passes the supplier reports into the job; UNKNOWN is not GREEN.
