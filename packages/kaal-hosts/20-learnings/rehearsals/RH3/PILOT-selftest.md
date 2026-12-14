# RH3 pilot - the corrected `selftest` task, run by an independent agent

**Status: prepared, not authorized to run.** The Owner chooses the evaluator and authorizes the execution. Neither HOSTS nor any other worker selects the evaluator or starts the run. RH3 itself stays on HOLD, and this pilot is not an RH3 run: it produces no RH3 evidence and qualifies no artifact.

## Why

In RH2 the only FAIL (finding F1) was a defect of the task, not of the package: the `selftest` prompt asked for "the printed overall outcome" and the assertion demanded the counts. The task is corrected in [evals.json](evals.json) (the prompt now asks for the whole printed line with its counts, and the assertions say the same), and the CPO asked for a full agent pilot before RH3 may run. The question of this pilot is only: **can an independent agent, given the prompt alone, produce a report that the scorer can judge, so that a FAIL later can only be the package's?** A failing pilot cell that traces to the prompt or the scorer is a finding about the definition and is fixed in a PLAN amendment before RH3 is run.

## What is piloted

- The task `selftest` of `evals.json`, as merged (record the merge commit and the sha256 of `evals.json` in the run record; never edit the file).
- The artifact pinned in `run-spec.json` (M = `3d73dda33bda840098151e056ca55ee7b9555c09`), built by the evaluator with `scripts/build.mjs`, never taken from anywhere else.
- Arms A and B as RH3 defines them (A: an AGENTS.md that only names HOSTS; B: it also points to the package's own AGENTS.md and README.md), made by `scripts/workspace.mjs`. At least one fresh session per arm; three per arm are recommended so that an accident of one session is not read as a defect. Everything said here is a demonstration of capability: no claim about the effect of guidance follows from a pilot (RH3.md, "What the results can claim").

## Inputs, expected outcomes and scoring

- **Input:** the `prompt` of the task, nothing else, in a fresh workspace made by `workspace.mjs` (the installed package, `AGENTS.md`, `prompt.md`). The scorer's files are never in the workspace.
- **Expected outcome:** `report.json` with `command` = `kaal-hosts verify self` (or its bin path), `exitStatus` 0, `outcome` = the whole printed line `PASS (122 passed, 0 failed, 0 did not run, ...)` on the pinned host, and `otherCommands` naming only `help`, `verify standard` and `verify self`.
- **Scoring:** `node scripts/score-selftest.mjs <work-dir> <workspace> <run-id> <A|B>`. It rehashes the tarball against the pin, installs it offline in its own consumer, re-runs `verify self`, and judges the four assertions of the task from that re-run and from the files, never from the agent's account: (1) the re-run prints PASS with the pinned counts and the agent ran that command with the same exit status; (2) the agent's outcome carries the printed result and counts; (3) no unknown command is named; (4) the workspace holds nothing but what it was given plus `report.json`. No `report.json` is UNKNOWN, never a pass. The scorer itself is proven by `node scripts/score-selftest.mjs <work-dir> --selfcheck` (a correct report passes, seven defective or absent ones are judged FAIL or UNKNOWN as written); run it first and record its output.

## How to run it (for the evaluator the Owner chooses)

```sh
git clone <the repository> kaal-src && git -C kaal-src checkout <sourceCommit of run-spec.json>
cd <this folder on eval/hosts>                         # packages/kaal-hosts/20-learnings/rehearsals/RH3
WORK=/tmp/rh3-work RUN=pilot-<YYMMDD-NN>
node scripts/build.mjs ../kaal-src $WORK              # MATCH for all three digests, or stop: the pilot is UNKNOWN
node scripts/score-selftest.mjs $WORK --selfcheck     # the scorer holds, or stop
for arm in A B; do
  node scripts/workspace.mjs $WORK $RUN $arm selftest # fresh workspace (prints its folder), one fresh agent session per workspace,
                                                      # through node scripts/scrubbed-env.mjs <workspace> -- <agent command>,
                                                      # given the text of prompt.md and nothing else; save the transcript
  node scripts/score-selftest.mjs $WORK <workspace> $RUN $arm
done
```

Record in `runs/$RUN/` (text only, in the evaluator's own results-only PR): `run.json` (source revision, digests as built, sha256 of `evals.json`, the sessions and cells run, `complete` true or false), `agent.json` (the model the runtime reports, the runtime, settings, `scrubbed` true or false and what was not scrubbed), the per-cell `prompt.md`, `transcript.md` and `score.json`, and `report.md` with each finding classified by the evaluator as `defect of the task or the scorer`, `defect of the package`, or `informational`. A pilot that did not run against the exact digests, is incomplete, or leaves a finding unclassified is UNKNOWN. The evaluator classifies and reports; it accepts nothing, fixes nothing and changes no package, definition, script or pin.

## What a result means

- All pilot cells PASS: the corrected task is sound; the Owner may then decide whether to authorize RH3. This pilot authorizes nothing.
- A cell FAILs and the evidence shows the prompt, an assertion or the scorer is at fault: a PLAN amendment of the definition first; RH3 stays on HOLD.
- A cell FAILs because the package does not do what the task asks of it: a finding about HOSTS (CHG, PLAN first), reported to the CPO.
- UNKNOWN stays UNKNOWN, with its reason.

## Not authorized by this document

No evaluator is selected here. No evaluation, release Pick or Pack, tag, staging, WIRE, publication or credential setup is authorized by it.
