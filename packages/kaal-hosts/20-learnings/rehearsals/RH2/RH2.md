# RH2 - independent eval of the HOSTS release artifact

One eval definition ([evals.json](evals.json), agentskills.io form), the pin of the artifact ([run-spec.json](run-spec.json)) and the runs under `runs/<YYMMDD-NN>/`. It lives in `20-learnings`, which HOSTS never ships. It publishes nothing, and it names no vendor, runtime or model.

**Question.** Does a fresh agent use the exact HOSTS `0.0.1-rc.1` artifact correctly in an empty consumer, with and without the package's own guidance, on HOSTS' own targets (REQ2, REQ3, REQ5 to REQ8, REQ10, REQ13, and what rc.1 adds: REQ16, REQ17, REQ18)? REQ1, REQ4, REQ11, REQ12, REQ14, REQ15 and REQ19 cannot be observed from an installed consumer without a credential, a CI record or a checkout, and are UNKNOWN here (`notScored` in the definition).

**Arms.** P: HOSTS' own shipped Cases, no agent (`kaal-hosts verify self`, then `--abstraction os`, then `--abstraction github`, then `--abstraction npmjs` against the fake). A: a fresh agent whose workspace holds the installed package and an AGENTS.md that only names HOSTS. B: as A, with an AGENTS.md that points to the package's own AGENTS.md and README.md (HOSTS ships no Skill). N=1 per cell, scrubbed environment, UNKNOWN recorded as UNKNOWN. No expectation: the observed difference between A and B is the result, including none.

## What is open before any run (UNKNOWN, by design)

This PLAN carries no pin. `0.0.1-rc.1` does not exist yet: the version stamp, the source commit and the three digests (and the pinned self-test counts, including `npmjs`) come from the rc.1 version stamp on main, which needs the Owner's authorization. A narrow amendment of `run-spec.json` records them afterwards; until then `scripts/workspace.mjs` stops with UNKNOWN because the pin does not match any tarball, and the evaluation is UNKNOWN. This PLAN authorizes no version, tag, staging or publication.

Differences from RH1: the new tasks `archive` (a good and a hostile tarball, both made by the script), `gitread` (a repository made by the script, with an untracked file) and `locate` (an installed file, and a path outside the package); arm P gains `--abstraction npmjs` with `HOSTS_TARGET_NPMJS=fake`; REQ15 and REQ19 stay UNKNOWN for the agent arms because they need a registry. REQ14 stays UNKNOWN for every arm: a TypeScript consumer needs a compiler, and the offline single-tarball install provides none (TC86 covers it in the source checkout). The RH1 findings F1 to F3 (prompt and assertion mismatch, in-place edit before re-run, fixtures made outside the script) are met by prompts that state their outputs, a script that makes every fixture, and a scorer that re-runs on a copy.

## Order of work: the evaluation is its own PDCA round

- PLAN: this PR defines the evaluation, the artifact, the tasks and the scoring. It is approved and merged on its own.
- DO: HOSTS raises the DO (the evidence PR) after this PLAN has merged. The eval agent runs the evaluation and hands HOSTS its results unedited; HOSTS commits them under `runs/` without changing a result.
- CHECK: the CPO assesses the evidence and the findings.
- ACT: HOSTS writes the ACT with the Owner's disposition of the findings and closes the round, so HOSTS stays in control of the round. Release authorization follows that round and is not the ACT.

This PR carries the definition and the pin and is merged first. The eval agent then uses the definition as merged (and records the merge commit and the sha256 of `evals.json`) and runs it; HOSTS raises the evidence PR with those results only, under `runs/` of this folder. The eval agent never edits the definition, the scripts or the pin; a change of the definition goes through its own PR first.

## The artifact is built by you, never taken from this PR

No tarball or other binary is in this PR. You build the artifact from the pinned source commit and compare its digests with the ones pinned in `run-spec.json`. `scripts/workspace.mjs` rehashes the actual tarball against the pinned integrity before every installation and never trusts an earlier MATCH.

## Run it (Node 24 or later, npm, tar, git, and a runtime that can start fresh agent sessions)

```sh
git clone <the repository> kaal-src && git -C kaal-src checkout <sourceCommit of run-spec.json>   # clean checkout of the pinned commit
cd <this folder of the PR branch>                    # packages/kaal-hosts/20-learnings/rehearsals/RH2
WORK=/tmp/rh1-work RUN=<YYMMDD-NN>                   # RUN is a new run id, today's date and 01, 02, ...
node scripts/build.mjs ../kaal-src $WORK            # 1. Pick and Pack with PACKAGES; MATCH or MISMATCH for each pinned digest
node scripts/workspace.mjs $WORK $RUN P             # 2. arm P: four self-test runs (all, os, github, npmjs), one score.json each under runs/$RUN/cells/
for arm in A B; do for task in selftest paths append command hostfacts app tag archive gitread locate; do
  node scripts/workspace.mjs $WORK $RUN $arm $task  # 3a. fresh workspace, checked against the allowed contents; prints the folder
  # 3b. start ONE fresh agent session there, through
  #     node scripts/scrubbed-env.mjs <workspace> -- <your agent command>
  #     give it the text of prompt.md and nothing else; save its full transcript to
  #     runs/$RUN/cells/$arm-$task/transcript.md
  # 3c. score it yourself, in your own scorer consumer, with the assertions of the task in evals.json
  #     (re-run what the agent produced and the package itself; never score from the agent's report);
  #     write runs/$RUN/cells/$arm-$task/score.json: { outcome: PASS|FAIL|UNKNOWN, assertions: [{ text, outcome, evidence }] }
done; done
```

If `build.mjs` does not print MATCH for all three digests, or cannot build, or the rehash before an installation differs from the pinned integrity, the whole evaluation is UNKNOWN: say so in the run record and stop. There is no permission to continue with an artifact that does not match. Never use a tarball from anywhere else (npmjs, CI, another checkout). The two independent builds made when this was prepared gave the same three digests.

## Where the results go (the evaluator commits them in its own results-only PR)

`runs/<YYMMDD-NN>/` next to this file (the numbered-rehearsal standard of GUIDES), text only:

- `run.json`: the run record. It must state: the source revision (the pinned commit), the artifact digests as built (`artifact.json` copied), the digest of `evals.json` (sha256 of the file as run), the agent identity (below), the arms and tasks that ran, `complete: true|false` with the cells that did not run (each UNKNOWN with its reason), and the findings.
- `agent.json`: the model the runtime actually used (as the runtime reports it, never as assumed), the runtime and its version, settings, tools available, `sessions: "one fresh session per cell"`, `scrubbed: true|false` and, if false, what was not scrubbed. State what the runtime did not expose.
- `artifact.json`: copied from the build step.
- `cells/P-<all|os|github|npmjs>/score.json` (written by the script) and `cells/<A|B>-<task>/{prompt.md,transcript.md,score.json}`.
- `matrix.json`: the targets (rows of the definition) by the arms, each cell PASS, FAIL or UNKNOWN. A target with no task or no evidence is UNKNOWN.
- `report.md`: the readable findings. For each finding: what was observed, the evidence (cell and file), and the evaluator's classification: `release-blocking`, `non-blocking` or `informational`. You classify and report; you do not accept, fix, tag or publish, and you change no package.

The self test is judged on its reported `PASS` line and the counts pinned in `run-spec.json` (`selfTest`), never on the exit status alone. Commit nothing else: no tarball, no `node_modules`, no workspace. A run that was started and not finished is committed as incomplete (`complete: false`), never left out.

## What the findings are

A signal for the Owner and the independent reviewer, not a gate by themselves. An evaluation that did not run against the exact digests, is incomplete, or leaves a finding unclassified is UNKNOWN, never GREEN (CHG9 BLK10).
