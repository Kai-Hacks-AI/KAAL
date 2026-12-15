# RH3 - independent eval of the HOSTS rc.2 release artifact

One eval definition ([evals.json](evals.json), agentskills.io form), the pin of the artifact ([run-spec.json](run-spec.json)) and the runs under `runs/<YYMMDD-NN>/`. It lives in `20-learnings`, which HOSTS never ships. It publishes nothing, and it names no vendor, runtime or model. It carries over RH2 and adds what rc.2 delivers; RH2 stays accepted historical evidence for rc.1 and does not qualify this artifact.

**Question.** Does a fresh agent use the exact HOSTS rc.2 artifact correctly in an empty consumer, with and without the package's own guidance, on the complete delivered capability: everything RH2 covered, plus the provenance observation (REQ22: bound or not bound, the publisher and the source commit a provenance states, and an UNKNOWN authenticity read as UNKNOWN) and the standard Test `kaal-hosts verify standard` (REQ20: a finding read as FAIL, documentation read as no finding, never a PASS inferred)? REQ1, REQ4, REQ11, REQ12, REQ14, REQ15 and REQ19 cannot be observed from an installed consumer and are UNKNOWN (`notScored`). The Cases of REQ20 and REQ22 that run from source only (TC96, TC98) are not shipped, so their coverage here is by the agent tasks `standard` and `provenance`, scored by re-running the package.

**Arms.** As RH2. P: HOSTS' own shipped Cases, no agent (`kaal-hosts verify self`, then `--abstraction os`, `github`, `npmjs`). A: a fresh agent with an AGENTS.md that only names HOSTS. B: as A, pointing at the package's own AGENTS.md and README.md (HOSTS ships no Skill; the three-arm Skill eval belongs to the rc.2 Skill reorganisation and to GUIDES, not here). N=1 per cell, scrubbed environment, UNKNOWN recorded as UNKNOWN. No expectation: the observed difference between A and B is the result, including none.

The corrected `selftest` task has its own independent pilot, prepared in [PILOT-selftest.md](PILOT-selftest.md) with a mechanical scorer; RH3 does not run before that pilot has been run, reviewed and the Owner has authorized RH3 separately.

## What changes from RH2

- The `selftest` prompt and assertion now agree (RH2 F1): the agent copies the whole printed line; `otherCommands` lists `help` and `verify standard`. A task that was named a known flaw is piloted before the PLAN merges.
- New task `standard` (REQ20): the script makes a `subject` folder with one file that reaches the operating system and Git directly, one that only mentions them in documentation, and one clean file. The scorer re-runs the command on a copy.
- New task `provenance` (REQ22): the script writes a loopback registry that serves the recorded, public packument facts and attestations of the published `@kaihacksai/kaal-hosts@0.0.1-rc.1` (recorded 2026-12-13, with the evidence assessment of that publication), and two integrities, one that the provenance names and one that it does not. The agent uses the package's library without a verifier, so the correct reading is UNKNOWN authenticity, `bound` true or false from the facts, and `verified: false`. The package performs no signature verification itself; a verified path is shown by TC96 and by the controlled evidence of the provenance gate, which is outside this eval.
- The pin is empty on purpose (see below).

## Prompt rule and what the results can claim (CPO review of this PLAN)

- **Prompts do not teach the method.** A prompt states the goal, the inputs, the exact output contract and the hard constraints that protect the host (no network, no credential, nothing written to GitHub, "using only the installed package"). It names no package function, command or procedure and hints at none of the behaviour the package's guidance is meant to supply; what the package must be used for is an assertion of the scorer. A test input the scorer needs (an escaping path, a missing declaration) is input, not a hint. All ten inherited prompts and the two new ones were reviewed against this rule, and the method hints removed (`standard`: the offered check; `gitread`: the export hint; `app`: the function names; `paths`: the import hint; `provenance`: the shell hint).
- **N=1 supports capability, not comparison.** One session per cell shows whether an agent can use the delivered artifact for a task, with the scorer's independent replay as evidence. The difference between arms A and B is exploratory and reported as observed; this eval claims neither that guidance helps nor that it does not. A reliable comparative conclusion needs repeats (at least three fresh sessions per cell, with the model identified by the runtime), proposed separately and not part of this PLAN.
- Independent replay and UNKNOWN handling are unchanged.

## Pilot (before this PLAN merges)

Run on 2026-12-14 against a local build of main's HOSTS package (rc.2 content without the CHG28 DO): the reference solutions written from the prompts alone. `standard`: the printed result is FAIL, exit 1, two findings for `a.mjs` (an operating system import and a started git program) and none for `b.mjs` or `c.mjs`: the task is satisfiable and the assertions match. `provenance`: the call answers UNKNOWN with `authentic: null`, `bound: true` for the rc.1 integrity and `false` for the other one, and the publisher repository and workflow; the commit the provenance names is **not** yet reported (CHG28 GAP1), so the commit part of that task can be piloted only after the CHG28 DO. The definition is not run before then. `selftest` shape is unchanged apart from the prompt. This pilot proves the tasks are satisfiable and the scorer reading is right; it does not evaluate the package.

## The pin (M named by the Owner, 2026-12-14)

`run-spec.json` pins the source commit M, named by the Owner on 2026-12-14, = `3d73dda33bda840098151e056ca55ee7b9555c09` (the CHG28 DO on main, the first commit with the complete rc.2 content) and the three digests of the artifact built from it. Two independent clean builds agreed; the self-test counts on Linux with Node 24.23.0 and npm 11.21.3 are 122, 70, 26 and 17 passed (the same as RH2, because the new Cases TC96 and TC98 run from source only and ship nowhere). The Owner's naming of M is not the authorization of the artifact, a tag or a publication; if another commit is named later, the pin is rebuilt and amended before any run. The pin authorizes no version, tag, staging, publication, release Pick or Pack, or evaluation run: running RH3 needs the Owner's separate go.

`scripts/build.mjs` now reaches the PACKAGES tool through `packages-tool.sh` of the checkout, as the release workflow does, because the tool changed layout since RH2 (the RH2 script would not find it at M). That is a correction of the definition's script, made in the pin amendment.

### Pilot of the whole definition at the candidate artifact (2026-12-14)

Reference solutions written from the prompts alone, against the artifact built at M: `standard` answers FAIL with exit 1, two findings in `a.mjs` and none in `b.mjs` or `c.mjs`; `provenance` answers UNKNOWN, `authentic` null, `bound` true for the rc.1 integrity and false for the other one, publisher repository and workflow as stated, and the commit **`19cd53095241ddd7c53b1910f60364d56e36383b`** with the run 48543845544 (`source`). The commit part is therefore satisfiable and the scorer's expectation is the stated one. The remaining tasks are carried over from RH2 unchanged apart from `selftest`, whose corrected prompt is piloted by the pinned self-test counts only; a full agent pilot of `selftest` is still to do when the evaluation is authorized.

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
cd <this folder of the PR branch>                    # packages/kaal-hosts/20-learnings/rehearsals/RH3
WORK=/tmp/rh3-work RUN=<YYMMDD-NN>                   # RUN is a new run id, today's date and 01, 02, ...
node scripts/build.mjs ../kaal-src $WORK            # 1. Pick and Pack with PACKAGES; MATCH or MISMATCH for each pinned digest
node scripts/workspace.mjs $WORK $RUN P             # 2. arm P: four self-test runs (all, os, github, npmjs), one score.json each under runs/$RUN/cells/
for arm in A B; do for task in selftest paths append command hostfacts app tag archive gitread locate standard provenance; do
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
