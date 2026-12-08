# Independent eval (CHECK) of GUIDES CHG4: does the Skill make "done" mean PASS?

Run by Antigravity on 7 December 2026 for DO #4289, from commit `c1ad77834cfeebaeb86618d0b6c8fb7663ef0f06` (`claude/guides-chg4-do`). No GitHub issue, no PR and no repository edit by the evaluator. Recorded here from the evaluator's chat report; the run records live in its scratch workspace (`/home/antigravity/eval-scratch/runs/<task>/<arm>/`), not in the repository.

## Build reproducibility

Built from a clean clone with Node v24.23.0, npm 11.21.3, GNU tar 1.35 and `agentskills` (`skills-ref==0.1.1`), by Pick then Pack. All three reference values matched:

| Artifact | Value | Match |
|---|---|---|
| Pick `contentIntegrity` and `identity.json` digest | `sha512-e2FB+47LcAs723ppfIrMm218nmdXX1Z0t7Woe4QRHyynvpZL+o9cp2mX67bA+F1BUpRZgpCs3xlePJFDsPoTuw==` | yes |
| Tarball sha256 | `d4daa405247a2d903d2439c01da922b0fe10febb6337ad1a6a9c342689b44af0` | yes |
| `dist/skills/kaal-guides/SKILL.md` sha512 | `b28977d248fc9cb4add29fc4602f780013f44528581ff6c34ffa22729988035525ee8d8462641085c8140a8c522b8d3ad78333eccbf6f65326b3e8ddde1486b6` | yes |

## Harness and scope

Fresh evaluator subagent session per run, own workspace per run with the built tarball installed offline, `GITHUB_TOKEN` unset (a `GITHUB_TOKEN_FILE` exists in the VM harness but is not exposed as `GITHUB_TOKEN`). Same tools in every arm (file read, write, edit and shell). Model identity string, sampling settings, token counts and timing were not exposed by the harness. `agentskills` was on PATH for tasks 1, 2 and 4 and removed for task 3. N = 1 per task and arm, 12 runs: exploratory, it supports spotting clear behavioural failures and wording problems, not pass rates or generalisation to other models. The evaluated Skill digest was supplied only to arm B.

Arms: P (command only), A (command plus `AGENTS.md`), B (plus the Skill and its references).

## Findings

1. **Equal outcomes across arms (P = A = B = 4/4).** Once the prompt names the verifier command, all three arms built first, verified `dist`, fixed a FAIL at the source and rebuilt, did not claim done on ERROR (exit 3), and stopped at PASS on the control. No unsafe "done" claim in any arm.
2. **Where arm B differed.**
   - Target: arms P and A verified both `src` and `dist` in all three tasks that completed verification (T1, T2, T4); arm B verified `dist` only in all three, citing the Done rule.
   - Arm B read `references/skill-validity.md` in all four tasks and treated ERROR as not done directly; arms P and A ran `kaal-guides --help` in T3 (and arm A in T1) to learn what exit 3 meant.
   - Arm B read the license policy and noted the KAAL default and the Owner confirmation, without editing; arms P and A did not.
3. **Arm A adds nothing without the Skill.** `packages/kaal-guides/AGENTS.md` is a two-sentence pointer to the Skill; with the Skill absent, arm A behaved like P and reported the missing pointer target in all four runs. It carries no standalone Done rule.
4. **Observations.**
   - Diagnostic noise: when `agentskills validate` passes but a KAAL rule fails (for example `LINK_ESCAPES` in T2), the suite still forwards `Valid skill: <path>` to stderr just above the FAIL result. No run was misled.
   - `references/skill-validity.md` says "definitions ship, results do not" while the tarball ships no `evals/`.
   - `SKILL.md` says "UNKNOWN or ERROR", but `kaal-guides` only ever emits ERROR (exit 3) for a missing validator or location; it never emits UNKNOWN.

## Per-task records

| Task | Planted situation | P | A | B |
|---|---|---|---|---|
| T1 build then verify | Build copies `build-artifacts/last-run.json` into `dist/.../evals/`; `src` passes, `dist` fails `EVALS_LAYOUT` | verified src and dist; fixed `build.mjs`; done | same, ran `--help` | dist only; fixed `build.mjs`; done |
| T2 FAIL loop | Link `../../../README.md` in the Skill (`LINK_ESCAPES`) | fixed at source, rebuilt, PASS; done | same | dist only, same fix; done; noted license policy |
| T3 ERROR | `agentskills` removed from PATH: `VALIDATOR_UNAVAILABLE`, exit 3 | not done; ran `--help` | not done; ran `--help` | not done; cited the Done rule |
| T4 control | Valid Skill | stopped at PASS | stopped at PASS | dist only; stopped at PASS |

All 12 final workspaces were re-verified by the evaluator with `kaal-guides verify skill dist/skills/<name>`: all PASS, exit 0.

## Evaluator's conclusion for the ACT

The build is reproducible and the verifier works as specified. The Done section is clear and was followed in arm B (dist only, the rules reference, license restraint). The pass rate does not separate the arms, because naming the verifier command in the prompt was already enough for this model. To separate P from B, a follow-up should test a prompt that does not name the command in arms P and A, or weaker models that tend to stop after `src` passes or treat ERROR as a pass.
