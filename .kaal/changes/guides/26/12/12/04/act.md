# ACT - GUIDES CHG22, the package delivers its own consumer AGENTS.md

This retrospective closes CHG22 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4976](https://github.com/Kai-Hacks-AI/KAAL/pull/4976), the DO [#4984](https://github.com/Kai-Hacks-AI/KAAL/pull/4984) and PLAN amendment 1 [#4988](https://github.com/Kai-Hacks-AI/KAAL/pull/4988), all approved by the CPO. It ran no eval, wired nothing and published nothing.

## Liked

- **PACKAGES' adoption request fitted as a small Change of its own.** The manifest declares `kaalBuild.agents.source` (`13-source/agents/AGENTS.md`), Pick delivers it unchanged as `dist/AGENTS.md` (the packed file equals the source byte for byte), and the root `AGENTS.md` is now only the development file.
- **Each file's links resolve where its reader finds it.** The consumer file points into the delivered package, the development file into the source package.
- **The CPO's note at the DO closed the loop:** change Cases die with their Change, so REQ6 must not keep pointing at them. Amendment 1 said so first (no change without red), and this ACT does it.

## What this ACT does

- **TC83** (`11-requirements/test-cases/TC83-consumer-agents.test.ts`, verifying REQ6) holds all four assertions of TC80 and TC81 unchanged in what they assert. It is GREEN, 4 of 4.
- **TC80 and TC81 are retired** (`02-changes/CHG22/retired.md`, with their guids), their Case files removed.
- **REQ6** links TC83 in place of TC80 and TC81. No product code changes.

## Learned

1. **A requirement must never link a change Case.** A DO that links one leaves a dangling link at ACT. Put the permanent Case in the PLAN, with the temporary one beside it.
2. **Two different readers need two different files.** One `AGENTS.md` cannot serve both agents that work on the package and agents that use it, because its links resolve differently.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| RH2's digests pin the artifact before CHG22 | stale | a re-pin by GUIDES in its own PR, with the Owner's authorization, before any run |
| TC64's RH1 test | RED, accepted by the Owner | RH1 replaced by RH2, then TC64 reconciled |
| TC46, TC47, TC55 | UNKNOWN by design | their blocks' evidence (parked) |

## Longed For

The promotion of this collector to main. No run, evaluator or publication is authorized.
