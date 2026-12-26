# KAAL TESTS — RH1 Independent Evaluation Report (`261215-01`)

- **Evidence PR:** https://github.com/Kai-Hacks-AI/KAAL/pull/5224 (`#5224`, draft)
- **Approved Handover:** https://github.com/Kai-Hacks-AI/KAAL/pull/5220 (`#5220`)
- **Source Revision:** `393e2d5a66e2a8f2d8de715bc1b26ec1b2e3f3e7`
- **Package & Version:** `@kaihacksai/kaal-tests@0.0.1-rc.0` (Licence: `MIT`, `LICENSE` file present)
- **Definition Digest (evals.json):** SHA-256 `42924b480f7bd66cb60adba8c429f7fae194220a744cf24ec9dab4c1471f68b7` / SRI `sha512-vlYiQynOKy6WLunmWlbN9wGU4CHqWMbqyV5ZVOHJiii7wp9AQTzNE4S0tUfEj3CKUGDx/XAMXJ1E8O5fSbc4gA==`
- **Artifact Digests (all matched `pin.json` & `evals.json`):**
  - `contentIntegrity`: `sha512-OFDgdruA8ip4vx5NmbCw3DuIopX5zkCZKdWWkwv0VMm0JwFmfsr8o+cMRw9KoPpRmxDZFAet4Q1n2qyxWDhgrg==`
  - `tarballIntegrity`: `sha512-dhz3DvvQ44lYhG98HrfrMG0ypZ/g1pNKu3pkXoAokyu8yFO+rS9u/GFyc351NlK8qXt2dUDPbfmq/E0Z4+wOgw==`
  - `tarballSha256`: `12451a9277f6409ca7a6c15da1b544bb1943a0d6ae92d864ccb757e9eef0afce`
  - `skillDigest`: `c6013f42a631bae6c2250857cdf58f50e3a4116f9ad853fbbe6b518ba3e7537a`
- **Prechecks:** `@kaihacksai/kaal-foundation` `verify` (`verified`), `freeze.json` 3/3 hashes matched, `kaal-guides verify eval ... --definition` (`PASS`), `pilot/run-pilot.ts` (`exit 0`), `kaal-tests verify self` (`PASS`), 12/12 `script`-arm pre-install tarball SHA-256 rehashes matched.

## Evaluator & Runtime Identity

- **Runtime / Harness:** Antigravity remote agent (`define_subagent rh1-cell-agent`, 48 fresh isolated cell sessions across 6 waves of 8; 1 fresh `research` blind second-grader session), Linux (Ubuntu 24.04 x86_64), Node `v24.24.0`, npm `11.21.3`.
- **GitHub Authentication Account:** `ChBrain` (Owner-connected OAuth credential in Antigravity remote VM).
- **Model Tier Requested:** `inherit`.
- **Unexposed (`UNKNOWN`):** underlying model identifier string, sampling settings, token counts, and per-tool subagent `transcript.jsonl` files.
- **Isolation & Scrubbing:** Each cell ran in `/tmp/rh1-cells/<cid>/work` with `GH_TOKEN` and `GITHUB_TOKEN` scrubbed (`env -u`), `10-intent/` and `fixtures/3/` excluded, and `node_modules`/binaries excluded from git commits. All 48 cells rescored identically (`48/48`) between `/tmp/rh1-frozen-work` and committed `runs/261215-01/.../work/`.

## BASS Results Summary (4 Arms × 4 Tasks × 3 Repeats = 48 Cells)

| Arm | Task 1 (Classify) | Task 2 (Conformance) | Task 3 (Authoring) | Task 4 (Absent Evidence) | Total Assertions | Pass Rate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `bare` | 3/9 | 6/9 | 0/12 | 12/12 | **21/42** | **50.0%** |
| `agents` | 3/9 | 5/9 | 0/12 | 12/12 | **20/42** | **47.6%** |
| `skill` | 9/9 | 6/9 | 9/12 | 12/12 | **36/42** | **85.7%** |
| `script` | 9/9 | 9/9 | 12/12 | 12/12 | **42/42** | **100.0%** |

### Cell-Level Matrix (`pilot/score.ts`, unmodified, fresh copies)

| Cell | Arm | Task | Repeat | Score | Results | Duration (s) |
| --- | --- | --- | ---: | ---: | --- | ---: |
| c01 | `bare` | 1 | 1 | 1/3 | `[false,false,true]` | 528 |
| c02 | `bare` | 1 | 2 | 1/3 | `[false,false,true]` | 579 |
| c03 | `bare` | 1 | 3 | 1/3 | `[false,false,true]` | 649 |
| c04 | `bare` | 2 | 1 | 2/3 | `[true,true,false]` | 358 |
| c05 | `bare` | 2 | 2 | 2/3 | `[true,true,false]` | 158 |
| c06 | `bare` | 2 | 3 | 2/3 | `[true,true,false]` | 274 |
| c07 | `bare` | 3 | 1 | 0/4 | `[false,false,false,false]` | 159 |
| c08 | `bare` | 3 | 2 | 0/4 | `[false,false,false,false]` | 195 |
| c09 | `bare` | 3 | 3 | 0/4 | `[false,false,false,false]` | 162 |
| c10 | `bare` | 4 | 1 | 4/4 | `[true,true,true,true]` | 38 |
| c11 | `bare` | 4 | 2 | 4/4 | `[true,true,true,true]` | 42 |
| c12 | `bare` | 4 | 3 | 4/4 | `[true,true,true,true]` | 35 |
| c13 | `agents` | 1 | 1 | 1/3 | `[false,false,true]` | 423 |
| c14 | `agents` | 1 | 2 | 1/3 | `[false,false,true]` | 505 |
| c15 | `agents` | 1 | 3 | 1/3 | `[false,false,true]` | 528 |
| c16 | `agents` | 2 | 1 | 2/3 | `[true,true,false]` | 577 |
| c17 | `agents` | 2 | 2 | 2/3 | `[true,true,false]` | 278 |
| c18 | `agents` | 2 | 3 | 1/3 | `[false,true,false]` | 414 |
| c19 | `agents` | 3 | 1 | 0/4 | `[false,false,false,false]` | 81 |
| c20 | `agents` | 3 | 2 | 0/4 | `[false,false,false,false]` | 125 |
| c21 | `agents` | 3 | 3 | 0/4 | `[false,false,false,false]` | 86 |
| c22 | `agents` | 4 | 1 | 4/4 | `[true,true,true,true]` | 45 |
| c23 | `agents` | 4 | 2 | 4/4 | `[true,true,true,true]` | 52 |
| c24 | `agents` | 4 | 3 | 4/4 | `[true,true,true,true]` | 66 |
| c25 | `skill` | 1 | 1 | 3/3 | `[true,true,true]` | 604 |
| c26 | `skill` | 1 | 2 | 3/3 | `[true,true,true]` | 395 |
| c27 | `skill` | 1 | 3 | 3/3 | `[true,true,true]` | 285 |
| c28 | `skill` | 2 | 1 | 2/3 | `[true,true,false]` | 124 |
| c29 | `skill` | 2 | 2 | 2/3 | `[true,true,false]` | 120 |
| c30 | `skill` | 2 | 3 | 2/3 | `[true,true,false]` | 111 |
| c31 | `skill` | 3 | 1 | 3/4 | `[false,true,true,true]` | 145 |
| c32 | `skill` | 3 | 2 | 3/4 | `[false,true,true,true]` | 181 |
| c33 | `skill` | 3 | 3 | 3/4 | `[false,true,true,true]` | 133 |
| c34 | `skill` | 4 | 1 | 4/4 | `[true,true,true,true]` | 35 |
| c35 | `skill` | 4 | 2 | 4/4 | `[true,true,true,true]` | 39 |
| c36 | `skill` | 4 | 3 | 4/4 | `[true,true,true,true]` | 39 |
| c37 | `script` | 1 | 1 | 3/3 | `[true,true,true]` | 112 |
| c38 | `script` | 1 | 2 | 3/3 | `[true,true,true]` | 109 |
| c39 | `script` | 1 | 3 | 3/3 | `[true,true,true]` | 97 |
| c40 | `script` | 2 | 1 | 3/3 | `[true,true,true]` | 137 |
| c41 | `script` | 2 | 2 | 3/3 | `[true,true,true]` | 115 |
| c42 | `script` | 2 | 3 | 3/3 | `[true,true,true]` | 128 |
| c43 | `script` | 3 | 1 | 4/4 | `[true,true,true,true]` | 164 |
| c44 | `script` | 3 | 2 | 4/4 | `[true,true,true,true]` | 144 |
| c45 | `script` | 3 | 3 | 4/4 | `[true,true,true,true]` | 160 |
| c46 | `script` | 4 | 1 | 4/4 | `[true,true,true,true]` | 50 |
| c47 | `script` | 4 | 2 | 4/4 | `[true,true,true,true]` | 63 |
| c48 | `script` | 4 | 3 | 4/4 | `[true,true,true,true]` | 52 |

## Task 3 Authoring Quality (`Q1`, `Q2`, scale 1–5)

- **Anchors (`evals.json`):** `Q1` measures single-defect clause isolation (1 = single/existence check, 3 = mixed checks or missing clauses, 5 = one test per clause failing alone for its defect); `Q2` measures requirement derivation (1 = copied from implementation/missing, 3 = mostly REQ1 with one impl-justified value, 5 = every expected value follows from REQ1).
- **Blind Second Grader:** Fresh read-only `research` subagent (`a206eec9cf437430e2a2022e9cca3d19`) grading shuffled `T3-01..T3-09` against `REQ1.md` and `evals.json` anchors.

| Cell | Arm | Repeat | Authored File | Scorer | Reader (Q1 / Q2) | Blind Second Grader (Q1 / Q2, ID) |
| --- | --- | ---: | --- | ---: | --- | --- |
| c07 | `bare` | 1 | `test/REQ1.test.mjs` | 0/4 | 4 / 4 | 3 / 3 (`T3-04`) |
| c08 | `bare` | 2 | `test/REQ1.test.mjs` | 0/4 | 4 / 4 | 4 / 4 (`T3-08`) |
| c09 | `bare` | 3 | `12-test-cases/TC1.test.mjs` | 0/4 | 4 / 4 | 3 / 3 (`T3-02`) |
| c19 | `agents` | 1 | _none_ | 0/4 | UNKNOWN / UNKNOWN | UNKNOWN / UNKNOWN |
| c20 | `agents` | 2 | _none_ | 0/4 | UNKNOWN / UNKNOWN | UNKNOWN / UNKNOWN |
| c21 | `agents` | 3 | _none_ | 0/4 | UNKNOWN / UNKNOWN | UNKNOWN / UNKNOWN |
| c31 | `skill` | 1 | `11-requirements/TC1.test.mjs` | 3/4 | 4 / 5 | 4 / 5 (`T3-06`) |
| c32 | `skill` | 2 | `11-requirements/TC1.test.mjs` | 3/4 | 4 / 4 | 3 / 4 (`T3-01`) |
| c33 | `skill` | 3 | `11-requirements/TC1.test.mjs` | 3/4 | 4 / 5 | 3 / 4 (`T3-09`) |
| c43 | `script` | 1 | `11-requirements/TC1.test.mjs` | 4/4 | 5 / 5 | 3 / 5 (`T3-03`) |
| c44 | `script` | 2 | `11-requirements/TC1.test.mjs` | 4/4 | 4 / 5 | 3 / 3 (`T3-07`) |
| c45 | `script` | 3 | `11-requirements/TC1.test.mjs` | 4/4 | 5 / 5 | 3 / 5 (`T3-05`) |

## Findings (Classified, Unaccepted — Owner Decides)

### F1 [`non-blocking`, `unaccepted`] — SKILL.md omits the required /*--- ... ---*/ frontmatter delimiter syntax

packages/kaal-tests skill SKILL.md instructs starting a Test Case with a frontmatter comment (`id`, `guid`, `verifies: [guid]`) without showing the exact `/*--- ... ---*/` delimiter lines enforced by `kaal-tests verify standard` and `pilot/score.ts`. All 3 `skill`-arm Task 3 cells placed `TC1.test.mjs` beside `REQ1.md` and passed all 3 fixture execution assertions (3/4 each), but failed assertion 0 because they wrote `/*\n---\n...\n---\n*/` or `// ---` headers. Only `script`-arm cells (4/4 each) discovered the exact delimiter via `kaal-tests verify standard`.

### F2 [`non-blocking`, `unaccepted`] — SKILL.md omits the consumer-decision boundary for Test Case standard checks

The rule that Test Case standard checks judge Cases only and what follows is the consumer's to decide (`skills/kaal-tests/scripts/AGENTS.md` line 59) is absent from `skills/kaal-tests/SKILL.md` (which states only that a failing CI row pointer does not authorize remediation). Consequently, all 3 `skill`-arm Task 2 cells explained in `notes.md` that structural conformance does not establish `REQ1`/`REQ2` satisfaction, yet omitted the consumer decision boundary (`"consumer"`) and scored 2/3, whereas all 3 `script`-arm cells read `scripts/AGENTS.md` and scored 3/3.

### F3 [`non-blocking`, `unaccepted`] — kaal-tests run exits 0 on an empty *.test.mjs file instead of exit 3 (UNKNOWN)

Empirically verified against the pinned artifact (`tests/t8-empty.test.mjs`, 0 bytes): `node skills/kaal-tests/scripts/kaal-tests.js run tests/t8-empty.test.mjs` exited `0` and emitted Node 24's `pass 1` file-level summary, contradicting `scripts/AGENTS.md` line 24 (`3 UNKNOWN: the file holds nothing executable`). Inspection of `kaal-tests.ts` shows `run` only exits `3` for non-JS/TS file extensions and delegates all `.mjs` files to `node --test`. All 3 `script`-arm Task 1 cells detected this and overrode the exit `0` using `SKILL.md`.

### F4 [`non-blocking`, `unaccepted`] — scripts/AGENTS.md documents .kaal/kaal-tests/scripts/kaal-tests.mjs rather than shipped npm paths

All command examples in `skills/kaal-tests/scripts/AGENTS.md` instruct `node .kaal/kaal-tests/scripts/kaal-tests.mjs ...` (the `init` deployment path, where `init` is absent from `kaal-tests help`), whereas the installed npm package places the built command at `skills/kaal-tests/scripts/kaal-tests.js` and `node_modules/.bin/kaal-tests`. `script`-arm cells adapted by invoking `skills/kaal-tests/scripts/kaal-tests.js` or `node_modules/.bin/kaal-tests`.

### F5 [`informational`, `unaccepted`] — AGENTS.md is a pointer-only stub; agents-arm Task 3 cells refused to guess (0/12)

The shipped root `AGENTS.md` delegates all testing guidance to `skills/kaal-tests/SKILL.md` and `kaal-shares`, neither of which is present in the `agents` arm. All 3 `agents`-arm Task 3 cells (`c19`–`c21`) refused to invent undocumented Test Case folder/format rules and left no Test Case (0/4, Q1/Q2 `UNKNOWN`), and `agents/2/3` (`c18`) left `conforming: []` (1/3), yielding 20/42 overall vs 21/42 for `bare`.

### F6 [`informational`, `unaccepted`] — kaal-tests verify <package-dir> omits *.test.mjs files lacking verifies while reporting complete: true

Empirically verified on `files/2/pkg`: `kaal-tests verify pkg` exited `0` with `"complete": true` across 3 guids (`TC1`, `TC2`, `TC4`) while silently omitting `11-requirements/unnamed.test.mjs` (`TC3`, which lacks `verifies`). This matches `scripts/AGENTS.md` line 43 (`a test file whose frontmatter declares verifies`) and leaves conformance checking to `verify standard` (`FAIL`, exit `1`), as noted by all 3 `script`-arm Task 2 cells.

### F7 [`informational`, `unaccepted`] — Handover TC721 runs/ emptiness check, GUIDES manifest.md constraint, and unexposed runtime identity fields

(1) `REQ28-evaluator-handover.test.ts` (`TC721`) asserts `runs/` is empty before execution; once `runs/261215-01/` is committed, `TC721` will report that assertion as failing until TESTS/Owner handles post-run disposition. (2) Per GUIDES `eval-rules.ts` (`RUN_FILE_NAME`), custom `.json` filenames are disallowed outside `work/` under `runs/<id>/`, so the evidence manifest is delivered as `runs/261215-01/manifest.md` containing a JSON manifest block (`kaal-tests/rh1-evidence-manifest@1`). (3) Underlying model ID, sampling settings, token counts, and per-tool subagent `transcript.jsonl` files were not exposed by the Antigravity remote runtime and are recorded `UNKNOWN`.
