# RH3 - independent eval of the SHARES release artifact

One eval definition ([evals.json](evals.json), agentskills.io form) and its runs under `runs/<YYMMDD-NN>/`. It lives in `20-learnings`, which SHARES never ships, and never inside the deployed Skill. It publishes nothing, and no tarball, zip or other binary is committed anywhere in it.

**Question.** Does a fresh agent use the exact SHARES `0.0.1-rc.0` tarball correctly in an empty consumer, with and without the shipped Skill, on SHARES' own targets (REQ1 to REQ19 and NFR1)?

**Arms.** P: SHARES' own Case per row, no agent. A: fresh agent, `AGENTS.md` that only names SHARES. B: fresh agent, `AGENTS.md` that also points to the installed Skill. The eval names no model: the runner records the model it used in `agent.json`. N=1 per cell, scrubbed environment, UNKNOWN recorded as UNKNOWN. No expectation: the observed difference between A and B is the result, including none.

**The artifact.** The evaluator builds the tarball from the source commit with PACKAGES (Pick, then Pack) and records in `runs/<runId>/artifact.json` the source commit, the tarball sha256, the Pick `contentIntegrity` and the digest of the shipped Skill. The Owner authorizes one exact digest (release plan CHG5, BLK9); any other digest is UNKNOWN.

**Findings.** Each is classified `release-blocking`, `non-blocking` or `informational`. The evaluator reports and never accepts. The Owner decides.

**Tasks.** The four evals of the shipped Skill (PASS, FAIL, UNKNOWN, ERROR) plus: `verify result` on standard input, `verify self` and reading its result, `interpretRun`, and help through SHARES. The run instructions come with the DO evidence PR.

## Run it (for the external evaluator)

Work only from the evidence PR. Nothing is published; no zip or other binary goes into the PR.

1. Check out the source revision in [pin.json](pin.json). Build the tarball with PACKAGES: `npm ci --prefix packages/kaal-packages`, `node packages/kaal-packages/skills/kaal-packages/scripts/kaal-packages.mjs pick packages/kaal-shares`, then `pack` with `--tool-tarball` from `npm pack packages/kaal-packages`. Compare the tarball's sha256, `contentIntegrity` and Skill digest with pin.json. A difference is UNKNOWN for the whole run: report it and stop. Before every installation of the tarball into a consumer, rehash it (sha256) and compare with `tarballSha256`; a mismatch is UNKNOWN for that cell and nothing is installed.
2. Check [freeze.json](freeze.json): the sha256 of `evals.json`, `RH3.md` and `pin.json` must equal the committed bytes at the reviewed revision. Then run arms P, A and B per [evals.json](evals.json) with its predefined prompts and scoring assertions. Eight tasks map to the targets, and a row no task covers is UNKNOWN for arms A and B in fresh, scrubbed, empty consumers (see RH2 of BOOTS for the shape of a cell). Record the model you actually used.
3. Deliver every result and evidence file, plus an evidence manifest that lists each file with its sha256 and states the source revision, the artifact digest, the definition digest and your identity. Classify each finding `release-blocking`, `non-blocking` or `informational`. Do not accept findings.
4. Post the sha256 of the manifest as a comment on the evidence PR under your own GitHub identity.

SHARES then commits the delivered files and the manifest byte for byte under `runs/<YYMMDD-NN>/` and verifies each against the manifest and the manifest against your comment. A mismatch, a file outside the manifest or a missing comment makes the record UNKNOWN. The Owner accepts or resolves findings, never the evaluator.
