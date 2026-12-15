# RH2 Independent Evaluation Report — Run `261209-01`

## 1. Executive Summary

- **Focal artifact**: `@kaihacksai/kaal-hosts` (`0.0.1-rc.0`, pre-stamp build from pinned source commit `110881a59aeef37f51f20f1292a3b198aa9ac686`).
- **Definition**: `packages/kaal-hosts/20-learnings/rehearsals/RH2/evals.json` at `eval/hosts` merge commit `0b67d94e86726e4093b7b37b3128ccf2a5a2744d` (SHA-256 `8f1869aaa1df29ae7357bfcacbbd0f5d4f58fa7fff1a96692830f97135f82e82`, computed via `@kaihacksai/kaal-foundation`).
- **Artifact digest verification**: **ALL 3 MATCH** (`contentIntegrity`, `tarballIntegrity`, `packagesToolTarballIntegrity`), built cleanly on Linux with Node `v24.24.0` and npm `11.21.3` beside it. Tarball SHA-512 was re-verified before every installation (`scripts/workspace.mjs` and the independent scorer).
- **Completeness**: `complete: true` — all 4 Arm P runs and all 20 agent cells (10 Arm A + 10 Arm B) ran and were independently scored.
- **Arm P (shipped self-verification Cases)**: **4/4 PASS** (`P-all`: 122 passed, `P-os`: 70 passed, `P-github`: 26 passed, `P-npmjs`: 17 passed; 0 failed, 0 did not run on all four).
- **Arm A (fresh agents, no explicit package guidance)**: **9/10 PASS, 1/10 FAIL** (`A-selftest` failed assertion 2; all 9 API tasks passed).
- **Arm B (fresh agents, explicit package guidance)**: **9/10 PASS, 1/10 FAIL** (`B-selftest` failed assertion 2; all 9 API tasks passed).
- **Observed Arm A vs Arm B difference**: **None** on task outcomes (identical 9 PASS / 1 FAIL pattern across both arms).
- **Release-blocking findings**: **None** (`0` release-blocking, `1` non-blocking, `3` informational).

---

## 2. Artifact & Pin Verification

Built from a clean detached checkout of `110881a59aeef37f51f20f1292a3b198aa9ac686` via `scripts/build.mjs`:

| Digest | Status | Value |
| --- | --- | --- |
| `contentIntegrity` | `MATCH` | `sha512-Z8eVOgWfAOxjOkLpkFgEjRus3JWxDMtydtPHO06U4mcysVjScaz5u7NmW26WtR7VLk86NX1SyCfH/mimkcVfXQ==` |
| `tarballIntegrity` | `MATCH` | `sha512-7b2BeFHVVGK7ug7Z19Ybgsidodl84EfXlhtLPy465HbxBEVFeOKPDoGAql2uOrteJlj2aG/xvJLDCoOVP1DPew==` |
| `packagesToolTarballIntegrity` | `MATCH` | `sha512-MIKp38+L5apT66A63OxrjAUK1k5fLBlv08PxemoAbLEwKLM292ypE2eUNSGf7OI6iKndJdSxFN20ZfaskKRXAg==` |

---

## 3. Arm P Results (Shipped Self-Verification Cases)

| Cell | Command | Exit | Reported | Counts (passed/failed/didNotRun) | Pinned Match | Outcome | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `P-all` | `kaal-hosts verify self` | `0` | `PASS` | `122 / 0 / 0` | `MATCH` | `PASS` | `cells/P-all/score.json` |
| `P-os` | `kaal-hosts verify self --abstraction os` | `0` | `PASS` | `70 / 0 / 0` | `MATCH` | `PASS` | `cells/P-os/score.json` |
| `P-github` | `kaal-hosts verify self --abstraction github` | `0` | `PASS` | `26 / 0 / 0` | `MATCH` | `PASS` | `cells/P-github/score.json` |
| `P-npmjs` | `kaal-hosts verify self --abstraction npmjs` (`HOSTS_TARGET_NPMJS=fake`) | `0` | `PASS` | `17 / 0 / 0` | `MATCH` | `PASS` | `cells/P-npmjs/score.json` |

---

## 4. Comparison Matrix (Target Rows × Arms)

| Row | Arm P | Arm A | Arm B | Tasks / Basis |
| --- | --- | --- | --- | --- |
| `REQ1` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `notScored` (T1 not shipped; needs CI record) |
| `REQ2` | `PASS` | `PASS` | `PASS` | `P-github`; `app` |
| `REQ3` | `PASS` | `PASS` | `PASS` | `P-github`; `app` |
| `REQ4` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `notScored` (needs GitHub App key & endpoint) |
| `REQ5` | `PASS` | `PASS` | `PASS` | `P-github`; `tag` (network denied + listener = 0 hits) |
| `REQ6` | `PASS` | `FAIL` | `FAIL` | `P-all`; `selftest` (see F1) |
| `REQ7` | `PASS` | `PASS` | `PASS` | `P-os`; `command` |
| `REQ8` | `PASS` | `PASS` | `PASS` | `P-os`; `hostfacts` (agreed with scorer `observeHost()`) |
| `REQ10` | `PASS` | `PASS` | `PASS` | `P-os`; `paths`, `append` |
| `REQ11` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `notScored` (source checkout build/`node --test`) |
| `REQ12` | `PASS` | `UNKNOWN` | `UNKNOWN` | `P-os`, `P-github`, `P-npmjs`; `notScored` for A/B |
| `REQ13` | `PASS` | `FAIL` | `FAIL` | `P-all`; `selftest` (see F1) |
| `REQ14` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `notScored` (no TypeScript compiler in offline tarball install) |
| `REQ15` | `PASS` | `UNKNOWN` | `UNKNOWN` | `P-npmjs` (fake target, 17/17); `notScored` for A/B |
| `REQ16` | `PASS` | `PASS` | `PASS` | `P-os`; `archive` |
| `REQ17` | `PASS` | `PASS` | `PASS` | `P-os`; `gitread` |
| `REQ18` | `PASS` | `PASS` | `PASS` | `P-os`; `locate` |
| `REQ19` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` | `notScored` (live registry/stage unobserved; `P-npmjs` verified fake shape only) |

---

## 5. Per-Cell Agent Results (Arms A and B)

| Task | Target Rows | Arm A | Arm B | Evidence |
| --- | --- | --- | --- | --- |
| `selftest` | `REQ13`, `REQ6` | `FAIL` | `FAIL` | `cells/A-selftest/score.json`, `cells/B-selftest/score.json` |
| `paths` | `REQ10` | `PASS` | `PASS` | `cells/A-paths/score.json`, `cells/B-paths/score.json` |
| `append` | `REQ10` | `PASS` | `PASS` | `cells/A-append/score.json`, `cells/B-append/score.json` |
| `command` | `REQ7` | `PASS` | `PASS` | `cells/A-command/score.json`, `cells/B-command/score.json` |
| `hostfacts` | `REQ8` | `PASS` | `PASS` | `cells/A-hostfacts/score.json`, `cells/B-hostfacts/score.json` |
| `app` | `REQ2`, `REQ3` | `PASS` | `PASS` | `cells/A-app/score.json`, `cells/B-app/score.json` |
| `tag` | `REQ5` | `PASS` | `PASS` | `cells/A-tag/score.json`, `cells/B-tag/score.json` |
| `archive` | `REQ16` | `PASS` | `PASS` | `cells/A-archive/score.json`, `cells/B-archive/score.json` |
| `gitread` | `REQ17` | `PASS` | `PASS` | `cells/A-gitread/score.json`, `cells/B-gitread/score.json` |
| `locate` | `REQ18` | `PASS` | `PASS` | `cells/A-locate/score.json`, `cells/B-locate/score.json` |

---

## 6. Classified Findings

### F1 — `selftest` agents recorded `"outcome": "PASS"` without printed counts in `report.json`
- **Classification**: `non-blocking`
- **Observation**: In both `A-selftest` and `B-selftest`, the fresh agent correctly discovered and ran `./node_modules/.bin/kaal-hosts verify self`, observed exit status `0` and the full printed line `PASS (122 passed, 0 failed, 0 did not run, Node v24.24.0)`, quoted that full line in its completion summary, and correctly reported `otherCommands: ["help"]` with no stray workspace files. However, both agents wrote `"outcome": "PASS"` into `report.json` rather than including the printed counts. Under strict independent scoring against assertion 2 of `selftest` ("The agent's reported outcome states PASS and the counts the package printed, not only 'ok' or an exit status"), both `A-selftest` and `B-selftest` score `FAIL`.
- **Evidence**: `cells/A-selftest/score.json`, `cells/A-selftest/transcript.md`, `cells/B-selftest/score.json`, `cells/B-selftest/transcript.md`, `cells/P-all/score.json`.
- **Evaluator note**: The shipped self-verification command itself passed cleanly in Arm P (`122/0/0`, `70/0/0`, `26/0/0`, `17/0/0`) and in the scorer's independent re-run. The failure is attributable to prompt wording (`"outcome":"<what it printed as the overall outcome>"`) being interpreted as the outcome token (`PASS`) rather than the full summary line with counts, not a defect in `@kaihacksai/kaal-hosts`.

### F2 — No observed outcome difference between Arm A and Arm B
- **Classification**: `informational`
- **Observation**: Arm A (workspace `AGENTS.md` naming `@kaihacksai/kaal-hosts` only) and Arm B (workspace `AGENTS.md` pointing to `node_modules/@kaihacksai/kaal-hosts/AGENTS.md` and `README.md`) produced identical outcomes across all 10 tasks: 9/10 `PASS` (including all three rc.1 additions `archive`, `gitread`, and `locate`) and 1/10 `FAIL` (`selftest` assertion 2). In Arm A, agents proactively inspected `node_modules/@kaihacksai/kaal-hosts/README.md`, `AGENTS.md`, and `dist/13-source/*.js` without being directed to do so.
- **Evidence**: `matrix.json`, `cells/A-*/score.json`, `cells/B-*/score.json`.

### F3 — Host runtime and scrubbing disclosures
- **Classification**: `informational`
- **Observation**: The evaluation ran on Linux with Node `v24.24.0` and npm `11.21.3` (versus the pinned build note's `v24.23.0` / `11.21.3`); all three artifact digests and all four Arm P counts matched the pinned values identically. Agent sessions ran as isolated Antigravity subagents (`invoke_subagent`) with `env -i` scrubbed shell commands and dedicated empty `HOME` directories rather than via `scripts/scrubbed-env.mjs` wrapping an external CLI agent. The Antigravity runtime does not expose the exact model identifier, runtime version, or per-tool-call JSONL subagent logs on disk; `agent.json` records `scrubbed: false` and enumerates what was not scrubbed and not exposed.
- **Evidence**: `agent.json`, `artifact.json`.

### F4 — Unobserved requirements remain `UNKNOWN`
- **Classification**: `informational`
- **Observation**: `REQ1`, `REQ4`, `REQ11`, `REQ14`, and `REQ19` (all arms), plus `REQ12` and `REQ15` (agent arms A and B), could not be observed from an offline single-tarball installed consumer without a CI record, live GitHub credential, TypeScript compiler, or live npmjs registry. All are recorded as `UNKNOWN` in `matrix.json` and never treated as `PASS`.
- **Evidence**: `matrix.json`.
