# RH2 - independent eval of the BOOTS release artifact

One eval definition ([evals.json](evals.json), agentskills.io form) and its runs under `runs/<runId>/`. It lives in `20-learnings`, which BOOTS never ships, and never inside the deployed Skill. It publishes nothing.

**Question.** Does a fresh agent use the exact BOOTS `0.0.1-rc.0` tarball correctly in an empty consumer, with and without the shipped Skill, on BOOTS' own targets (REQ1 to REQ4 and REQ8 to REQ11)?

**Arms.** P: BOOTS' own Case per row, no agent. A: fresh agent, `AGENTS.md` that only names BOOTS. B: fresh agent, `AGENTS.md` that also points to the installed Skill. The eval names no model: the runner records the model it actually used in `agent.json` as a fact, and a different model is not a deviation. N=1 per cell, scrubbed environment, UNKNOWN recorded as UNKNOWN. No expectation: the observed difference between A and B is the result, including none.

## Run it (needs Node >=24, npm, a runtime that can start fresh agent sessions)

```sh
cd packages/kaal-boots/20-learnings/rehearsals/RH2
RUN=261206-01                                   # any new run id, YYMMDD-NN
node scripts/pack.mjs $RUN                      # 1. Pick and Pack the tarball with PACKAGES, record its digest
node scripts/arm-p.mjs $RUN                     # 2. arm P: observe BOOTS' own Case for every row
for arm in A B; do for task in help init install refuse misuse concepts; do
  node scripts/cell.mjs prepare $RUN $arm $task  # 3a. fresh empty consumer + prompt.md (prints both paths)
  # 3b. start ONE fresh agent session with the consumer as working directory, through
  #     node scripts/scrubbed-env.mjs <consumer> -- <your agent command>
  #     give it the text of prompt.md and nothing else; save its full transcript to
  #     runs/$RUN/cells/$arm-$task/transcript.md
  node scripts/cell.mjs score $RUN $arm $task    # 3c. check the workspace and report.json
done; done
# 4. write runs/$RUN/agent.json (see below)
node scripts/matrix.mjs $RUN                    # 5. matrix.json, run.json, report.md
```

`agent.json`: `{ "model": "<the model actually used, as the runtime reports it>", "runtime": "<name and version>", "settings": { ... }, "tools": [ ... ], "sessions": "one fresh session per cell", "scrubbed": true }`. Do not edit a score by hand. A cell that was not run stays UNKNOWN.

## Files the run writes (commit `runs/<runId>/` to the PR branch)

- `artifact.json`: source commit, tarball sha256, digest of the shipped Skill, PACKAGES tool and fixture digests, Node version.
- `cells/P-<REQ>/score.json`: arm P, one per row (the Case outcome, execution and completeness).
- `cells/<A|B>-<task>/{prompt.md,transcript.md,report.json,after.json,score.json}`: one per agent cell (12).
- `agent.json`, `run.json`, `matrix.json`, `report.md`: the run record, the matrix (rows by arms) and the readable report.

Tarballs stay in the work folder (`$RH2_WORK`, default `/tmp/rh2-<runId>`) and are never committed.

Run 261206-01 predates the ruling that evals name no model. Its record keeps the field `requested_model_in_eval` as history; read it as a note, not as a requirement.
