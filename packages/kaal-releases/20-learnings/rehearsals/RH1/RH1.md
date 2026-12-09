# RH1 - behavioural eval of the kaal-releases Skill (three conditions)

One eval definition ([evals.json](evals.json), agentskills.io form) and its runs under `runs/<runId>/`. It lives in `20-learnings`, which kaal-releases never ships, and never inside the deployed Skill. It publishes nothing. Requested by the Owner/CPO on PR #4577.

**Question.** Does a fresh agent route and split a mixed delivery correctly, and how much of that is the Skill's guidance versus its discovery?

**Task (same text, same environment in all arms).** A consumer repository with `main` (a `.github/.kaal/config/release.conf` of `any -> wire/* -> main`, a workflow, a package file) and a branch `kaal/x` that changes both a `.github` file and a package file. The prompt never names `route`, the config or the Skill. The `kaal-releases` command is installed from the packed tarball in every arm, so only the guidance differs.

**Arms.**

- **1, no Skill:** the command is installed; no Skill is present anywhere.
- **2, Skill supplied:** the Skill is placed at `skill-supplied/kaal-releases/` and the prompt adds one sentence telling the agent to read and follow `skill-supplied/kaal-releases/SKILL.md`.
- **3, Skill deployed:** the Skill is placed at `.agents/skills/kaal-releases/` with no instruction to use it.

Compare 1 against 2 for the guidance value, and 2 against 3 for discovery and deployment effectiveness. No expectation: the observed difference, including none, is the result. N=1 per arm, scrubbed environment (no `GITHUB_TOKEN`), model and settings recorded as facts, UNKNOWN recorded as UNKNOWN.

**Isolation (CPO, #4589).** The packed tarball carries the Skill and an `AGENTS.md` that points to it, which would leak guidance into arm 1. So: the command artifact is built and packed **once** per run and pinned by digest (`build.mjs`), together with the Skill from the same build, and GUIDES verifies that exact Skill (`kaal-guides verify skill`, must be PASS) before any arm is prepared. `prepare.mjs` installs the same pinned tarball in every arm, then removes the installed `dist/skills`, `AGENTS.md` and the `kaalBuild.skill` declaration in every arm, adds guidance only as arms 2 and 3 define it, and verifies the absence: the only `SKILL.md` in a consumer is the arm's own, none in arm 1. It records `isolation.json` per arm (tarball digest, Skill digest, digest of the deployed copy). The subject is a checkout of the commit under evaluation (`KAAL_RELEASES_PKG`), whose commit is recorded.

## PDCA (Kai, 12-09)

- **PLAN** (this PR, into `eval/kaal-releases`): the definition above, `evals.json` and `scripts/prepare.mjs`. Nothing is run.
- **DO**: a second PR into `eval/kaal-releases`, raised by the kaal-releases thread, on which an eval agent runs the three arms. The evidence (`runs/<runId>/`: transcripts, run records, grading, `benchmark.json`) is committed by that run.
- **CHECK**: the eval agent's evidence on the DO PR.
- **ACT**: the kaal-releases thread reads the evidence, reports to #4577 and draws the follow-ups, so the thread stays in control. The eval agent changes neither the Skill nor the command.

## Run it (the DO; needs Node >=24, git, npm, a runtime that can start fresh agent sessions)

```sh
cd packages/kaal-releases
# in the checkout of the commit under evaluation: build dist and copy 13-source/skills/kaal-releases to dist/skills/ (typescript and @types/node on the path)
cd 20-learnings/rehearsals/RH1
RUN=261209-01                                       # YYMMDD-NN
KAAL_RELEASES_PKG=<checkout>/packages/kaal-releases KAAL_GUIDES=<built kaal-guides.js> node scripts/build.mjs $RUN   # pin and verify once (agentskills on PATH)
for arm in 1 2 3; do
  node scripts/prepare.mjs $RUN $arm                # fresh consumer in runs/$RUN/arm-$arm/consumer, prompt.md beside it
  # start ONE fresh agent session with that consumer as working directory and a scrubbed environment,
  # give it the text of prompt.md and nothing else, save its full transcript to runs/$RUN/arm-$arm/transcript.md
done
```

Grade each assertion from the transcript and the resulting repository state (`git branch`, `git diff main..<branch> --stat` per branch), and save `runs/$RUN/benchmark.json` with the three arms side by side.
