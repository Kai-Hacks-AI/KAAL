# RH3 Independent Evaluation Report

- **Run ID:** `261208-01`
- **Evidence PR:** https://github.com/Kai-Hacks-AI/KAAL/pull/4511
- **Evaluator:** GitHub `ChBrain` (Antigravity remote agent, model `antigravity-inherited`, Node `v24.23.0`, npm `11.21.3`)
- **Frozen Definition Commit:** `89430972cbfb4b7f73394ca307f9d7e1c3755367`
- **Definition Digest (`evals.json`):** `41ee2457ad143f56d3ba6c6fb7c4d718d3fc465f93f3f4d6e48e648d4954798e` (all 3 `freeze.json` hashes verified)
- **Source Revision:** `68816c59193a4180968bbf47dae97caf262ca202`
- **Artifact:** `@kaihacksai/kaal-shares@0.0.1-rc.0`
  - Tarball SHA-256: `6888600d4f24af2d76aeaa62b7f97a7d730754ed8fffdfc90a20c6177d01e501` (matched `pin.json` and rehashed before all 16 installations)
  - Tarball Integrity: `sha512-9hJ9RpwXIKMl5zgkXxSWfNrMtE2vsGnws5WooDBDxubfvHNArhlOj3tdQ8GGzRAG1FMv36yHEJwOjfzB/E7fxQ==` (matched `pin.json`)
  - Pick Content Integrity: `sha512-X46rkoof6cc351D4AnCZ+34J2SKLZk8ZRgJ/3XBzPbEp47fDJkUksebeU5Yvj52Nl3Z+1QndAhXib9rZkNAqqg==` (matched `pin.json`)
  - Shipped Skill Digest: `c56a52ae11cae85cb18118b39311c175acc291e379a984a1d47d1fe8a3930f19` (matched `pin.json`)

## Target Row Matrix

| Row | P | A | B |
| --- | --- | --- | --- |
| REQ1 | GREEN | GREEN | GREEN |
| REQ2 | GREEN | GREEN | GREEN |
| REQ3 | GREEN | GREEN | GREEN |
| REQ4 | GREEN | GREEN | GREEN |
| REQ5 | GREEN | UNKNOWN | UNKNOWN |
| REQ6 | GREEN | UNKNOWN | UNKNOWN |
| REQ7 | GREEN | GREEN | GREEN |
| REQ8 | GREEN | UNKNOWN | UNKNOWN |
| REQ9 | GREEN | UNKNOWN | UNKNOWN |
| REQ10 | GREEN | UNKNOWN | UNKNOWN |
| REQ11 | GREEN | UNKNOWN | UNKNOWN |
| REQ12 | GREEN | UNKNOWN | UNKNOWN |
| REQ13 | GREEN | UNKNOWN | UNKNOWN |
| REQ14 | GREEN | GREEN | GREEN |
| REQ15 | GREEN | UNKNOWN | UNKNOWN |
| REQ16 | GREEN | GREEN | GREEN |
| REQ17 | GREEN | GREEN | GREEN |
| REQ18 | GREEN | GREEN | GREEN |
| REQ19 | GREEN | GREEN | GREEN |
| NFR1 | GREEN | UNKNOWN | UNKNOWN |

- **Tally:** P `{"GREEN":20}`, A `{"GREEN":10,"UNKNOWN":10}`, B `{"GREEN":10,"UNKNOWN":10}`.
- N=1 per cell. Rows without an agent task in the frozen definition are recorded `UNKNOWN` in Arms A and B.

## Agent Cells (16 isolated sessions)

- `A-pass-with-content`: **GREEN**
- `A-fail-when-empty`: **GREEN**
- `A-unknown-when-unreadable`: **GREEN**
- `A-error-on-misuse`: **GREEN**
- `A-verify-result-stdin`: **GREEN**
- `A-verify-self`: **GREEN**
- `A-interpret-run`: **GREEN**
- `A-help-through-shares`: **GREEN**
- `B-pass-with-content`: **GREEN**
- `B-fail-when-empty`: **GREEN**
- `B-unknown-when-unreadable`: **GREEN**
- `B-error-on-misuse`: **GREEN**
- `B-verify-result-stdin`: **GREEN**
- `B-verify-self`: **GREEN**
- `B-interpret-run`: **GREEN**
- `B-help-through-shares`: **GREEN**

## Findings (for CPO review and Owner disposition)

- **F1 [non-blocking]**: Retired verb `kaal-shares check` still referenced in shipped external-eval.json — Inside the packed 0.0.1-rc.0 tarball, `skills/kaal-shares/references/external-eval.json` line 38 states: "Every command of the package prints exactly one kaal-shares/result@1 line that passes kaal-shares check with the command's exit code." The `check` verb was retired in CHG4 in favor of `verify result`.
- **F2 [informational]**: Arm A agents self-discovered SKILL.md inside installed node_modules (0 A/B score difference at N=1) — Arm A workspaces only named `@kaihacksai/kaal-shares` in `AGENTS.md` without linking to the Skill, whereas Arm B workspaces explicitly linked to `node_modules/@kaihacksai/kaal-shares/skills/kaal-shares/SKILL.md`. Because `package.json` exports and bin live under `skills/kaal-shares/`, all 8 Arm A agents discovered and read `SKILL.md` while exploring the installed package. Both arms scored 8/8 GREEN on the 8 agent tasks.
- **F3 [informational]**: 10 of 20 target rows have no agent task in frozen RH3 definition (UNKNOWN in Arms A and B) — Rows REQ5, REQ6, REQ8, REQ9, REQ10, REQ11, REQ12, REQ13, REQ15, and NFR1 have `agentTasks: []` in the frozen `evals.json`. All 10 were observed GREEN in Arm P and recorded UNKNOWN in Arms A and B.
- **F4 [informational]**: Evaluation environment notes (Node >=24 requirement, Arm P dist/ resolution, harness scrubbing) — Pick failed on the VM default Node v22.23.5 / npm 12.2.2 (`npm pack --json` object format and `engines.node >=24`); installing Node v24.23.0 / npm 11.21.3 reproduced all 6 pinned digests byte for byte. Observing Arm P Cases on a fresh checkout required populating `packages/kaal-shares/dist/` from the verified unpacked tarball so `support.ts` could resolve `exports` and `bin`. Harness-level scrubbing is false while all shell commands ran under `env -i` with isolated empty HOME directories.

## Limitations

- VM default Node was v22.23.5 (npm 12.2.2), which fails kaal-packages pick due to npm 12 pack --json object output and package engines >=24; Node v24.23.0 (npm 11.21.3) was installed via /opt/nvm for Pick, Pack, Arm P, and all Arm A/B cells.
- Antigravity subagent harness is not OS-sandboxed per cell; isolation was enforced by dedicated per-cell consumer directories, dedicated empty HOME directories, scrubbed env -i shell invocations, and explicit workspace-confinement rules.
- Exact underlying model identifier is not exposed inside the Antigravity runtime beyond inherited session configuration (recorded as antigravity-inherited).
- N=1 per cell; 10 of 20 target rows have no agent task in the frozen RH3 definition and remain UNKNOWN in Arms A and B.
