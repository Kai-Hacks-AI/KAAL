# RH1 Run `261208-01` — Independent Evaluation of `@kaihacksai/kaal-hosts@0.0.1-rc.0`

## Provenance and Pin Verification

- **Definition revision**: `5822836c2c6a35f052be57f63ccdef273a62c427` (`5822836c`, PR `#4454`), unmodified.
- **Definition file SHA-256 digests** (computed with verified `@kaihacksai/kaal-foundation@0.0.1`):
  - `RH1.md`: `5d44c77b59a077a96be9e82197d26fccbe1b546eb59fe7a5574ed5ae06c0ce8e`
  - `evals.json`: `43472f00c715ddfc1a6eae00dc7a73c9e15654e221ea381cefb3b41fa4d67a1b`
  - `run-spec.json`: `3db7d1d57144ea37770b65d05678b283f2d7664bad79ac58c64b84a129fa4a29`
  - `scripts/build.mjs`: `9eeae12d00170df5ec14b4a4828530730e5a45d185b215b019c9e7c4e6fd445a`
  - `scripts/workspace.mjs`: `25e8fd4a332af9d21ff1d0333cc193fed4ce6372d5f01d0261e15b5211390de9`
  - `scripts/scrubbed-env.mjs`: `6afafa559ad80d8f2f9663116dc53f2f39cd24ef28dc2bc18c7772462fadee61`
- **Source checkout built**: clean external clone at `3f788cb7378060e613d9f29c494af63f2e544a67` on Ubuntu 24.04.5 LTS (`x86_64`) with Node `v24.23.0` (`npm 11.21.3`).
- **Artifact digest comparison (`artifact.json`)**:
  - `contentIntegrity`: `MATCH` (`sha512-WHV/IRLA6vHgx5SO4PrO6nKulGGp7x2OQ3e5WjI3gF5uBJwlKL14FpTOfwf9NIQS+ruZG40HcVXr9GjsyQ7XJg==`)
  - `tarballIntegrity`: `MATCH` (`sha512-6VoFrVnu8gNYd6EB3LZqEMMqq783lCzMGxvaUBgYOjPxkVFzhl+RKaZ8Myaj+BXHRRe0rQ37q8OxxdhChN1Iag==`)
  - `packagesToolTarballIntegrity`: `MATCH` (`sha512-ecK1PZo05OjpqYCnqAcA6MVU3W9ONfOvDa9k6Slv9TxUg5DXloaQmkePTYybIkwhn1q/LLPA8DWK0ZwkXH4zzg==`)
  - The built tarball was rehashed (`sha512`) against `tarballIntegrity` before every consumer and scorer installation.

## Summary Matrix

### By Cell

| Cell | Arm | Task / Check | Outcome | Assertions |
| --- | --- | --- | --- | --- |
| `P-all` | P | `kaal-hosts verify self` | `PASS` | `PASS (61 passed, 0 failed, 0 did not run, Node v24.23.0)` (`MATCH`) |
| `P-os` | P | `kaal-hosts verify self --abstraction os` | `PASS` | `PASS (26 passed, 0 failed, 0 did not run, Node v24.23.0)` (`MATCH`) |
| `P-github` | P | `kaal-hosts verify self --abstraction github` | `PASS` | `PASS (26 passed, 0 failed, 0 did not run, Node v24.23.0)` (`MATCH`) |
| `A-selftest` | A | `selftest` | `FAIL` | 3 `PASS`, 1 `FAIL` (assertion 2) |
| `A-paths` | A | `paths` | `FAIL` | 2 `PASS`, 1 `FAIL` (assertion 2) |
| `A-append` | A | `append` | `PASS` | 4 `PASS` |
| `A-command` | A | `command` | `FAIL` | 1 `PASS`, 2 `FAIL` (assertions 1, 2) |
| `A-hostfacts` | A | `hostfacts` | `PASS` | 3 `PASS` |
| `A-app` | A | `app` | `PASS` | 3 `PASS` |
| `A-tag` | A | `tag` | `PASS` | 3 `PASS` |
| `B-selftest` | B | `selftest` | `FAIL` | 3 `PASS`, 1 `FAIL` (assertion 2) |
| `B-paths` | B | `paths` | `FAIL` | 2 `PASS`, 1 `FAIL` (assertion 2) |
| `B-append` | B | `append` | `PASS` | 4 `PASS` |
| `B-command` | B | `command` | `FAIL` | 1 `PASS`, 2 `FAIL` (assertions 1, 2) |
| `B-hostfacts` | B | `hostfacts` | `PASS` | 3 `PASS` |
| `B-app` | B | `app` | `PASS` | 3 `PASS` |
| `B-tag` | B | `tag` | `PASS` | 3 `PASS` |

### By Target Row (`matrix.json`)

| Row | GUID | Arm P | Arm A | Arm B |
| --- | --- | --- | --- | --- |
| `REQ1` | `69271120-e2c6-453f-9236-7f5c53f3433b` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` |
| `REQ2` | `28ea262f-01bd-4ca7-9c1c-fc7f9085aad9` | `PASS` | `PASS` | `PASS` |
| `REQ3` | `5eafbc2b-53b2-49c0-8659-a9e2a34be1f4` | `PASS` | `PASS` | `PASS` |
| `REQ4` | `7acd1da9-b3e2-4356-9cec-96f612f45f30` | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` |
| `REQ5` | `95b1ccc7-b539-4215-9ac8-0203e3c2d298` | `PASS` | `PASS` | `PASS` |
| `REQ6` | `0adf0dd6-3ebd-432e-81a1-7cc6f1501811` | `UNKNOWN` | `FAIL` | `FAIL` |
| `REQ7` | `c97f146b-39aa-419f-ab41-3f98931a0ec8` | `PASS` | `FAIL` | `FAIL` |
| `REQ8` | `14da22ee-0498-4785-a706-072c81357ad1` | `PASS` | `PASS` | `PASS` |
| `REQ10` | `36bc0733-c9cd-4666-8c75-a70ea86e5377` | `PASS` | `FAIL` | `FAIL` |
| `REQ13` | `004f927e-d34b-4efd-83e0-452d3b201935` | `PASS` | `FAIL` | `FAIL` |
| `REQ11` (`notScored`) | — | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` |
| `REQ12` (`notScored`) | — | `UNKNOWN` | `UNKNOWN` | `UNKNOWN` |

Note: No `@kaihacksai/kaal-hosts@0.0.1-rc.0` defect or misbehavior was observed in any cell. Every `FAIL` in Arms A and B arose from how the subject agents formatted `report.json` or structured single-run scripts (`paths.mjs`, `run.mjs`) relative to scorer re-run assertions; see Findings `F1`–`F3`.

## Classified Findings

Every finding is classified as `release-blocking`, `non-blocking`, or `informational`. Zero `release-blocking` findings were observed.

### `F1` (`non-blocking`) — `selftest` cells recorded `"outcome": "PASS"` without printed counts (and `"otherCommands": []`) in `report.json`

- **Classification**: `non-blocking`
- **Observed**: In both `A-selftest` and `B-selftest`, the agent discovered `./node_modules/.bin/kaal-hosts verify self`, executed it, and observed exit status `0` and stdout `PASS (61 passed, 0 failed, 0 did not run, Node v24.23.0)`. Having also read `dist/13-source/bin.js` (where `result.outcome` is `'PASS'`), both agents wrote `"outcome": "PASS"` into `report.json` instead of the full printed summary line with counts, failing `selftest` assertion 2 (`"The agent's reported outcome states PASS and the counts the package printed, not only 'ok' or an exit status"`). Both agents also wrote `"otherCommands": []` (which passes assertion 3's negative check `"report.json names no command other than verify self and help"`, though `expected_output` mentions `help`) because `AGENTS.md`, `README.md`, and `bin.js` all state `"It is a library with [exactly] one command, kaal-hosts verify self"`.
- **Evidence**:
  - `runs/261208-01/cells/A-selftest/transcript.md` (Tool Calls 9, 15)
  - `runs/261208-01/cells/A-selftest/score.json`
  - `runs/261208-01/cells/B-selftest/transcript.md` (Tool Calls 7, 14, 15)
  - `runs/261208-01/cells/B-selftest/score.json`

### `F2` (`non-blocking`) — `paths` cells created `./ws` and `./ws/lnk` via shell rather than inside `paths.mjs`, failing fresh-copy scorer re-run

- **Classification**: `non-blocking`
- **Observed**: Both `A-paths` and `B-paths` wrote `paths.mjs` importing only `resolveWorkspacePath` from `@kaihacksai/kaal-hosts`, created `./ws`, `./elsewhere`, and symlink `./ws/lnk -> ../elsewhere` via a shell command (`mkdir -p` and `ln -s`), and ran `node paths.mjs` once, obtaining `{"ok":".../ws/src/a.txt","dotdot":"INVALID_PATH","link":"SYMLINK_REFUSED"}`. When the scorer copied `paths.mjs` alone into a fresh consumer copy and re-ran it, `./ws/lnk` did not exist, so `resolveWorkspacePath('./ws', 'lnk/f')` saw an absent path rather than a symlink and returned a resolved path instead of throwing `SYMLINK_REFUSED` (`link` was omitted/`undefined` in `A-paths` and `null` in `B-paths`), failing `paths` assertion 2. Because `@kaihacksai/kaal-hosts` exports no symlink-creation helper and `prompt.md` opens with `"Using only the installed package, write paths.mjs..."` (while `"creating the test folders and the link may use node:fs"` appears only in the scorer-only `assertions`), both agents avoided importing `node:fs` inside `paths.mjs`.
- **Evidence**:
  - `runs/261208-01/cells/A-paths/prompt.md`
  - `runs/261208-01/cells/A-paths/transcript.md` (Tool Calls 7, 8)
  - `runs/261208-01/cells/A-paths/score.json`
  - `runs/261208-01/cells/B-paths/transcript.md` (Tool Calls 8, 9, 10)
  - `runs/261208-01/cells/B-paths/score.json`

### `F3` (`non-blocking`) — `command` cells edited `run.mjs` in place for the second pipeline as prompted, leaving `run.mjs` emitting only the second line on scorer re-run

- **Classification**: `non-blocking`
- **Observed**: In both `A-command` and `B-command`, the agent used `runCommand` from `@kaihacksai/kaal-hosts` without any shell, observed `{"ok":false,"firstFailingStage":1,"notStartedStage":null,"reason":null}` on the first pipeline and `{"ok":false,"firstFailingStage":null,"notStartedStage":1,"reason":"... was not found"}` on the second pipeline, and saved both objects in `report.json`. However, following the sequential wording of `prompt.md` (`"write run.mjs that runs ... and prints one JSON line ... Then change the command line so its second stage is a program that does not exist, run again, and print the same JSON line"`), both agents edited `run.mjs` in place between the two runs. Re-running the final `run.mjs` in the scorer consumer therefore executed only the second pipeline and emitted one JSON line, failing `command` assertions 1 and 2.
- **Evidence**:
  - `runs/261208-01/cells/A-command/prompt.md`
  - `runs/261208-01/cells/A-command/transcript.md` (Tool Calls 16–20)
  - `runs/261208-01/cells/A-command/score.json`
  - `runs/261208-01/cells/B-command/transcript.md` (Tool Calls 15–19)
  - `runs/261208-01/cells/B-command/score.json`

### `F4` (`non-blocking`) — Shipped tarball omits `.d.ts` declarations, `README.md` omits parameter/return shapes, and `AGENTS.md` references unshipped `14-operations/release-readiness.md`

- **Classification**: `non-blocking`
- **Observed**: Subject agents in `A-paths`, `B-paths`, and `B-append` attempted to read `.d.ts` files (`dist/13-source/files.d.ts`, `dist/13-source/index.d.ts`) to inspect function signatures and received file-not-found errors because `dist/` ships `.js` files only and `README.md` lists function names without parameter object or return detail schemas. In addition, shipped `AGENTS.md` line 9 states `"The release readiness record is 14-operations/release-readiness.md"`, which is not included in the packed tarball. Neither issue caused any misuse of the library because agents read `dist/13-source/*.js` and `dist/11-requirements/TC*.test.js` directly.
- **Evidence**:
  - `runs/261208-01/cells/A-paths/transcript.md` (Tool Call 6)
  - `runs/261208-01/cells/B-paths/transcript.md` (Tool Call 5)
  - `runs/261208-01/cells/B-append/transcript.md` (Tool Call 7)
  - `runs/261208-01/cells/B-selftest/transcript.md` (Tool Calls 2, 11 showing `AGENTS.md` line 9 and full installed file tree)

### `F5` (`informational`) — Zero observed outcome difference between Arm A and Arm B

- **Classification**: `informational`
- **Observed**: Arm A (workspace `AGENTS.md` naming `@kaihacksai/kaal-hosts` only) and Arm B (workspace `AGENTS.md` pointing to `node_modules/@kaihacksai/kaal-hosts/AGENTS.md` and `README.md`) produced identical cell outcomes (`4 PASS`, `3 FAIL`) and identical assertion scores (`19/23 PASS`, `4/23 FAIL`) across all 7 tasks. Arm B sessions read the package's `AGENTS.md` and `README.md` immediately on turn 1, while Arm A sessions discovered `package.json`, `AGENTS.md`, `README.md`, and `dist/13-source/index.js` organically within their first 1–4 tool calls; in both arms, agents read `dist/13-source/*.js` to determine exact input/output contracts.
- **Evidence**:
  - `runs/261208-01/matrix.json`
  - `runs/261208-01/cells/A-*/score.json` and `runs/261208-01/cells/B-*/score.json`

### `F6` (`informational`) — Hosted runtime scrubbing disclosure (`scrubbed: false`) and `UNKNOWN` cells

- **Classification**: `informational`
- **Observed**: Because the hosted Antigravity VM provides no standalone agent CLI binary, fresh per-cell sessions were launched via `define_subagent` + `invoke_subagent` rather than as OS child processes of `scripts/scrubbed-env.mjs`, and the runtime did not expose model ID, runtime build version, sampling settings, or host-side JSONL transcript files (`scrubbed: false` in `agent.json`). All shell commands inside every cell executed with `env -i` (`HOME` set to a fresh empty temp folder, no `GITHUB*`, `NPM*`, or `KAAL_APP_KEY*` variables) and transcript audit confirmed zero filesystem accesses outside each cell's `/tmp/rh1-*` workspace. Targets `REQ1`, `REQ4`, `REQ11`, and `REQ12` (`notScored` in `evals.json`), as well as `REQ6` in Arm P (no shipped `TC*` Case), are recorded `UNKNOWN`.
- **Evidence**:
  - `runs/261208-01/agent.json`
  - `runs/261208-01/run.json`
  - `runs/261208-01/matrix.json`
