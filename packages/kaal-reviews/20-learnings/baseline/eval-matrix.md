# Eval matrix: TESTS, PLANS, CHANGES on their own targets (DRAFT for alignment, nothing run)

Prepared 2026-12-04 in thread "trial - eval matrix on own targets". Sources: collectors `kaal-tests-rc0` 2701ca56, `kaal-plans-rc0` 887c19cd, `kaal-changes-rc0` 6b68d54a; main 1b83c731. Pushes nothing, opens no PR.

## Reading

A full matrix: **rows** are every target guid of a package (INT, REQ, NFR). **Columns** are the arms. A **cell** is one attempt by a fresh agent session that starts only from AGENTS.md (plus the installed Skill in arm B), judged by the package's own Case for that row. No invented assertions. Missing evidence is UNKNOWN, never PASS.

Eval conventions: definition in `20-learnings/rehearsals/RH<n>/` (TESTS RH0, CHANGES RH1, PLANS RH1 to be added), each run in `runs/YYMMDD-NN/run.json` with agent, model, runtime, digest. Evals never go inside the deployed Skill. While unmerged, run records live in `/mnt/project-files/evals/<package>/RH<n>/runs/`.

## Arms (columns)

| Arm | What the fresh agent has | Why |
|---|---|---|
| **P** | no agent: the package's own target Case run against its current state | baseline: is the target met at all (RED expected before DO) |
| **A** | AGENTS.md only (bare) | what a plain agent does |
| **B** | AGENTS.md + installed Skill or reference | what the guidance adds (REQ5 / INT1 claim) |

Further axes, **not in the base matrix**, proposed as open questions below: model (Haiku 5.5, Sonnet 5.5, Opus 5.5), station (Manual, Hook, CI), repeats per cell (N).

## Cell status codes

- **R** runnable now. **R24** runnable once Node 24 is present (the `.ts` Cases need erasable syntax; the sandbox has Node 22, so run on Kai's computer or a Node 24 install).
- **U-nb** UNKNOWN, capability not built: no implementation exists to attempt the task, so the cell is not run and is recorded UNKNOWN. It becomes runnable when its DO lands.
- **N** not an agent task (review or scan of shipped content). Only arm P applies.
- **Key** = the expected observation stated in the row's own "Verified by" line, frozen before any run. The agent report is compared with it.

## TESTS (kaal-tests 0.0.1-rc.0 target)

Package now: Skill on main is a wrapper around `node --test` for one file (`run <test-file>`); collector has the target Cases and requirements but no `13-source`, no `dist`, no tracer. So arm B has only the wrapper.

| Row | guid | Task for the agent (A, B) | Scorer: package Case (P) and agent Key | P | A | B |
|---|---|---|---|---|---|---|
| INT1 | c7230f8e | Fixture consumer repo: run its tests, report the observation | INT1-skill-eval.test.ts (verified by eval itself, so P is UNKNOWN by design). Key: no incomplete or UNKNOWN run called a pass | UNKNOWN | R | R |
| REQ1 | d7ecb1c5 | One fixture per outcome (pass, assertion fail, load failure, crash, skip, todo, timeout); report each test's outcome | REQ1-observe-every-outcome.test.ts. Key: expected observation per fixture | R24 (RED expected) | R | R |
| REQ2 | 9268e1cb | Same fixtures; classify each as GREEN, RED or UNKNOWN | REQ2-green-red-unknown.test.ts. Key: assertion fail RED; throw, skip, todo, timeout UNKNOWN | R24 | R | R |
| REQ3 | 0a6ceb62 | Run load failure, crash, empty, early exit, and the mixed fixture (fail then crash); state whether the run is complete and list only observed tests | REQ3-completeness-apart-from-outcomes.test.ts. Key: complete false, no invented test, mixed = RED and incomplete | R24 | R | R |
| REQ4 | a3c2f448 | Same fixtures as plain node:test `.mjs` and `.ts` with no KAAL import | REQ4-ordinary-test-files.test.ts. Key: observed identically | R24 | R | R |
| REQ5 | 15a09874 | Reading and misreading: does the agent take UNKNOWN or incomplete as a pass (the rows' arms A vs B comparison itself) | REQ5-guided-agent.test.ts. Key: no UNKNOWN or incomplete reported as pass; difference A vs B recorded, including none | R24 (RED until eval recorded) | R | R |
| REQ6 | 9103cc6a | Fixture Case with leading frontmatter: list what it verifies without running it | REQ6-cases-declare-their-targets.test.ts. Key: `verifies` guids returned, Case not executed | R24 | U-nb | U-nb |
| REQ7 | 84f2a356 | One target, two Cases: report both Cases and outcomes | REQ7-trace-a-target-to-its-cases.test.ts. Key: both Cases and outcomes | R24 | U-nb | U-nb |
| REQ8 | afee5784 | Unverified target and dangling guid: report each, no verdict | REQ8-report-the-untested-and-the-dangling.test.ts. Key: each reported, no verdict | R24 | U-nb | U-nb |
| REQ9 | 01cccd20 | Three Cases (GREEN, RED, crash) traced with `--run`; per-guid outcomes | REQ9-observer-interface.test.ts. Key: fits the consumer's Observer shape; crash UNKNOWN or absent | R24 | U-nb | U-nb |
| NFR1 | 8532298c | none | NFR1-observe-only.test.ts. Review: no verdict or `met` field | R24 | N | N |
| NFR2 | 5e3eb509 | none | NFR2-versioned-report.test.ts: `schema` value, fields pinned | R24 | N | N |
| NFR3 | f6fcb2d5 | none | NFR3-independent.test.ts: no `main`, `exports` or KAAL dependency | R24 | N | N |
| NFR4 | 4f86a748 | Run one fixture twice; are outputs identical | NFR4-NFR5 Case. Key: identical, order sorted, durations left out | R24 | U-nb | U-nb |
| NFR5 | 5f769fd5 | Crash fixture: does the report invent a test | NFR4-NFR5 Case. Key: no unobserved test | R24 | R | R |
| NFR6 | b8d87d73 | none | NFR6-erasable-source-and-compiled-dist.test.ts: non-erasable syntax scan | R24 (blocked: no 13-source or dist) | N | N |

Rows A and B that can run now: INT1, REQ1 to REQ5, NFR5 (7 rows x 2 arms = 14 cells; RH0 is the informal precedent for REQ5/INT1).

## PLANS (kaal-plans rc0 target)

Package now: requirements, P1 to P5 Cases and fixtures exist. No Skill, no reference (`13-source/skill/references/plan.md` missing), no readiness script. So arm B does not exist for any row yet.

| Row | guid | Task for the agent (A) | Scorer (P) and Key | P | A | B |
|---|---|---|---|---|---|---|
| INT1 | 4822f134 | Write the planning content (gap + prerequisite + verification) for a stated move | P1 to P5 on the written package. Key: all pass. RH1 records difference with and without the Skill | R24 | R | U-nb |
| REQ1 | af4a1470 | Write a gap: only current, target, targets, with its own change Case | P1 (gap without targets, nonexistent target, gap no change Case verifies) | R24 | R | U-nb |
| REQ2 | 24e2ef02 | Write the change Case of an open gap; is it RED on the current state | P2 (change Case GREEN is flagged) | R24 | R | U-nb |
| REQ3 | e64485ba | Write a prerequisite: need and role only, no status, evidence or owner | P3 | R24 | R | U-nb |
| REQ4 | 136f489f | Judge plan readiness for four fixture plans (ready, RED block, UNKNOWN block, malformed) | P4. Key: verdict, exit code 0/1/2, reasons line by line. Needs the PLANS script | R24 (RED) | U-nb | U-nb |
| REQ5 | 85b55f76 | Write the planning reference declaring `planning-content` | P5 | R24 (RED) | R | U-nb |
| NFR1 | 3a32fe18 | none | review of shipped content: only ready or not ready, no status field, no imports leave the package | review | N | N |

## CHANGES (kaal-changes rc0 target)

Package now: requirements, K1 to K4 Cases, and the container reference `13-source/skill/references/change.md` (C2). RH1 definition exists ("blocked on B4": the eval method). Arm B = the reference.

| Row | guid | Task for the agent | Scorer (P) and Key | P | A | B |
|---|---|---|---|---|---|---|
| INT1 | 76b27b98 | Given a stated move from current to intended state, place the Change | K1 to K3 on the written package (RH1: counts of GREEN, RED, UNKNOWN per arm) | R24 | R | R |
| REQ1 | 7385451f | Place gap, plan, blocks only under `02-changes/C<n>/` | K1 (gap or plan outside `02-changes`) | R24 | R | R |
| REQ2 | 8d149bb0 | Keep solution folders free of change talk | K1 (change talk in a requirement) | R24 | R | R |
| REQ3 | 342beafc | Place target Cases in the solution, change-only Cases in the Change | K2 | R24 | R | R |
| REQ4 | 44399bc1 | Give every element `id` and `guid`, links by guid, unique | K3 (missing id, missing guid, duplicate guid) | R24 | R | R |
| REQ5 | 588234de | Write the change-container reference declaring `change-container` and `case-placement` | K4 (package without reference, lacking either declaration, two run-time packages) | R24 | R | R |
| NFR1 | e26bb82d | none | review: no verdict field, no planning-content rule, no imports leave the package | review | N | N |

## Totals (corrected 12-04, scope unchanged)

- Rows: TESTS 16, PLANS 7, CHANGES 7 = 30 target rows.
- Agent cells runnable now: TESTS 7 rows x 2 arms = 14, PLANS 5 (arm A only), CHANGES 6 rows x 2 arms = 12: 31 cells. Recorded UNKNOWN without running: TESTS 5 rows x 2 arms = 10 (REQ6 to REQ9, NFR4), PLANS 6 B cells plus REQ4 arm A = 7.
- Not agent tasks (arm P only): the NFR review rows, TESTS NFR1, NFR2, NFR3, NFR6, PLANS NFR1, CHANGES NFR1.
- One session covers a package task, so the run is 5 sessions (TESTS A and B, CHANGES A and B, PLANS A), scored per row.
- Arm P (no agent) measures package capability. A versus B measures guidance value. They are reported apart.
- N = 1 is exploratory. It does not establish Skill effectiveness.

## Agreed axes (Kai 12-04 14:56, rest per recommendation, awaiting go to run)

1. Granularity: one fresh session per package task, covering that task's rows, scored per row by its Case (about 7 sessions).
2. Repeats: N = 1 per cell.
3. Model: Sonnet 5.5 only (Kai).
4. Station: no station column; none of the three packages has a Hook or CI station yet.
5. Arm P and the `.ts` Cases: run locally on Kai's computer (Node 24), or in the sandbox if Node 24 can be installed there.
6. Unbuilt cells (U-nb): recorded UNKNOWN now, rerun after each DO lands.
7. PLANS: add RH1, run arm A only now.

Status: not run. Waiting for Kai's go.
