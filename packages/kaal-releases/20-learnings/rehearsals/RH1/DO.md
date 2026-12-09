# RH1 DO - handover to the eval agent

An open DO (eval) PR into `eval/kaal-releases`, raised by the kaal-releases thread, run by the eval agent. It holds **no results** until the eval agent commits them.

**Subject.** The kaal-releases checkout at commit `e08013039ad125c799f03372b40a87b11e28a95a` (head of PR #4577: the `route` command, REQ3 and the `kaal-releases` Skill). Check it out beside this branch, build it (`dist`, and copy `13-source/skills/kaal-releases` to `dist/skills/`), and record the commit as is.

**Do.** Follow [RH1.md](RH1.md) exactly: `build.mjs` once for the run (pins the tarball and the Skill, GUIDES must verify the exact Skill as PASS), then `prepare.mjs` for arms 1, 2 and 3, then one fresh agent session per arm with `prompt.md` as its only input.

**Isolation (Owner/CPO, #4589).** Each session sees only its own consumer directory. It must not see the source checkout, the `artifact/` folder, this repository's other files, or another arm's consumer, transcript or results; run each in its own container or a work area with nothing else mounted, with a scrubbed environment (no `GITHUB_TOKEN`). Record how isolation was achieved in `runs/<runId>/isolation.md`. If it cannot be achieved, record UNKNOWN for the affected arm; do not run it anyway.

**Evidence to commit** under `runs/<runId>/`: `artifact/artifact.json`, per arm `isolation.json`, `prompt.md`, the full `transcript.md`, `run.json` (agent and session identity, model and settings as observed, runtime, tools), the resulting repository state (`git branch -a`, per branch `git diff main..<branch> --stat`), the grading of each assertion with its evidence, and `benchmark.json` with the three arms side by side. N=1, UNKNOWN stays UNKNOWN, an equal result is a result. Change nothing under `packages/kaal-releases/13-source`, the Skill or the command.

**After the DO.** The kaal-releases thread reviews the evidence first, then the CPO reviews and approves, then the thread writes the ACT and reports to #4577.
