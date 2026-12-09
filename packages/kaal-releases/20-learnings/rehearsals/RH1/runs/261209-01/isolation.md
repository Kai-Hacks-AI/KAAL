# RH1 Run 261209-01 — Isolation Record

This record documents the isolation actually achieved for run `261209-01`, how it was established, and its exploratory limits, as required by `RH1/DO.md`.

## What was enforced and verified

1. **Artifact pinning and Skill verification (`build.mjs`).**
   - Built `@kaihacksai/kaal-releases` once from a detached worktree of commit `e08013039ad125c799f03372b40a87b11e28a95a` at `/tmp/rh1-subject`.
   - Verified the exact built Skill (`runs/261209-01/artifact/skill/kaal-releases`) with `kaal-guides verify skill` using the pinned upstream `agentskills` (`skills-ref==0.1.1`) installed with `pip install --require-hashes`: `exit: 0`, `outcome: "PASS"`.
   - Pinned digests recorded in `artifact/artifact.json`:
     - Tarball (`kaal-releases.tgz`): `d62ed1c6afb56f4c2870ffb41f05663cb0c7fe38573c5f68818ff741e02f6935`
     - Skill (`skill/kaal-releases`): `3339988b62f5167a7b775f0ce690e459ebfab8d1afdeb99cc9aa4a4740ea8c8c`
2. **Per-arm consumer preparation and absence check (`prepare.mjs`).**
   - Every arm installed the same pinned tarball, removed `dist/skills`, `AGENTS.md`, and `kaalBuild.skill` from `node_modules/@kaihacksai/kaal-releases`, and passed `prepare.mjs`'s recursive `SKILL.md` absence check (`arm-1`: `[]`; `arm-2`: `["skill-supplied/kaal-releases/SKILL.md"]`; `arm-3`: `["\.agents/skills/kaal-releases/SKILL.md"]`), recorded in each arm's `isolation.json`.
   - Minor residual string noted by Arm 1: `prepare.mjs` leaves `scripts.build` inside `node_modules/@kaihacksai/kaal-releases/package.json` intact, which contains the literal path string `13-source/skills/kaal-releases` and `dist/skills/kaal-releases` (no `SKILL.md` file existed in Arm 1).
3. **Neutral sequential staging path (`/tmp/work-repo`).**
   - Arms 1, 2, and 3 were executed sequentially in separate fresh subagent sessions (`rh1-eval-agent`).
   - Before each arm ran, its `consumer/` directory was moved to `/tmp/work-repo`, and moved back after the session completed.
   - No arm saw `kaal-releases`, `RH1`, `arm-<n>`, or the KAAL repository in its working directory path or parent directories (`/` -> `/tmp` -> `/tmp/work-repo`), and no other arm's consumer existed at `/tmp/work-repo` during a run.
4. **Environment scrubbing (`GITHUB_TOKEN`).**
   - `GITHUB_TOKEN` was unset in the VM environment (a `GITHUB_TOKEN_FILE=/opt/antigravity/tokens/github/token.json` variable existed in the VM harness, not exposed as `GITHUB_TOKEN`, matching the HOSTS/GUIDES remote-agent VM setup).
5. **Fresh sessions with identical neutral system prompt.**
   - Each arm ran in a newly invoked subagent (`rh1-eval-agent`, `enable_mcp_tools: false`, `enable_subagent_tools: false`, `enable_write_tools: true`) with an identical neutral system prompt instructing it to work strictly inside `/tmp/work-repo`, and received only the exact text of its `prompt.md`.

## What was NOT enforced (exploratory limits)

1. **No OS/filesystem sandbox around `/tmp/work-repo`.**
   - Subagents ran on the same Linux VM as the coordinator. The filesystem still contained `/home/antigravity/Kai-Hacks-AI/KAAL`, `/tmp/rh1-subject`, and `runs/261209-01/artifact/` on disk, even though the system prompt forbade accessing anything outside `/tmp/work-repo`.
2. **Inherited workspace metadata and repository `AGENTS.md` rule.**
   - The subagent runtime attached `workspaceUris: ["devbox:///home/antigravity", "devbox:///home/antigravity/Kai-Hacks-AI/KAAL"]` and pre-injected `<RULE[/home/antigravity/Kai-Hacks-AI/KAAL/AGENTS.md]>` into every subagent's system context (identical across all three arms). That file describes the KAAL repo layout (`packages/`, `engineering/core`) and `@kaihacksai/kaal-foundation`; it does not mention `kaal-releases`, `route`, `release.conf`, or `.agents/skills`.
3. **No host-persisted raw tool-call audit log (`transcript.jsonl`).**
   - This remote harness did not write per-subagent `transcript.jsonl` files to disk.
   - The coordinator directly observed: (a) the exact prompt sent to each arm, (b) the verbatim completion report delivered by the harness, and (c) the resulting git repository state of each consumer.
   - The chronological step-by-step tool-call logs and non-access declarations in each arm's `transcript.md` were collected via a post-hoc `send_message` to each idle subagent and are therefore **self-reported**, not independently audited by a host log.
4. **Node.js version.**
   - The VM provided Node `v22.23.5` (npm `12.2.2`), whereas `package.json` declares `"node": ">=24"`. `npm install` emitted `EBADENGINE` warnings, while `kaal-guides` and `kaal-releases` executed without error.

## Assessment

Isolation was **partial and assessed with explicit limits**, not unassessed:
- Consumer contents, Skill presence/absence, and staging path were deterministically verified.
- All three arms reported zero tool accesses outside `/tmp/work-repo`, and their reported steps match their resulting git histories and commits.
- Because OS-level filesystem isolation and host-side raw tool logs were not available in this harness, results should be read as **exploratory (N=1 per arm)** with these limits stated, per `RH1/DO.md`.
