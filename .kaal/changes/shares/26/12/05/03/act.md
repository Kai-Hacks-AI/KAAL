# ACT - SHARES CHG3, an external eval of SHARES and of how other packages use it

This retrospective covers [SHARES CHG3](../../../../../../../packages/kaal-shares/02-changes/CHG3/plan.md): the PLAN [#4075](https://github.com/Kai-Hacks-AI/KAAL/pull/4075), the SYNC [#4081](https://github.com/Kai-Hacks-AI/KAAL/pull/4081), the approved DO [#4080](https://github.com/Kai-Hacks-AI/KAAL/pull/4080) and the run PR [#4086](https://github.com/Kai-Hacks-AI/KAAL/pull/4086) with the external runs RH2 `261205-01` and `261205-02` (Antigravity). The Owner authorized the follow-up in the CPO to CTO direction of 12-05. The findings are handed to their capability owners; this ACT does not wait for their resolution.

## Liked

The eval ran outside the thread that built the package: another agent, pointed by a PR, against exact packed tarballs named by version and SHA-256 in an allow-list, with the scorer apart from the agents. Anything not packed came back UNKNOWN (not packed) instead of being guessed, and the first run, which found no tarballs, said so and recorded UNKNOWN across the board instead of improvising. Findings are a signal, not a gate: nothing was fixed or blocked by the run, and each capability owns its own.

## Learned

- The Skill improved the agents' independence from implementation knowledge, but did not improve the observed pass rate. On SHARES alone, arms P, A (no Skill) and B (Skill) all conformed on 4 of 4 evals. Agents without the Skill read the unminified `dist` source to recover the contract (4 of 4) and left `diagnostics` empty on PASS (4 of 4); with the Skill none read source and all populated `diagnostics`. N is 1 per eval and the agents ran on Antigravity's host-configured default model (subagents inherit it; the exact model is not exposed in the run record, so it is not confirmed to be Sonnet), so this is exploratory.
- Guidance gap in the Skill: step 6 shows `helpText({ command, purpose, usage, examples })` without the parameter types (`usage` is a string, `examples` a string array) or that `helpText` appends the `<command> help | --help | -h` line itself; three of four Skill agents stumbled on it. The Skill is not changed in this ACT; the gap is for a later SHARES Change.
- Because an installed SHARES tarball carries `skills/kaal-shares/evals/` with the assertions, isolation of the agents from the scoring material must delete that copy from every agent workspace; the CPO amendment made that explicit.
- The repository `.gitignore` excludes `*.tgz`, so pinned tarballs staged for a run silently stayed out of the commit. Run one found them missing and recorded UNKNOWN; the tarballs were force-added for run two. A run PR needs a check that every pinned file is tracked.
- PACKAGES `pick` failed on main because its toolchain check compares the declared `file:` dependency string with the installed version. The run used a copy of PACKAGES with only that comparison changed (`RH2/pack-record/`). That is accepted for exploratory evaluation only, not as publication readiness.
- Definition gap found by CHANGES: the `references-not-restates` check came out FAIL for a package that ships no command, while its other four checks were correctly UNKNOWN for that reason. The check should read UNKNOWN or not-applicable when the subject has no command to judge by, not FAIL, so a package without a CLI is not marked non-conforming for lacking one. The definition is not changed in this ACT; it is for a later SHARES Change.
- A PR to a collector must target the collector and bring main in only through a SYNC; merging main into a Change branch fails Branching, and a SYNC description needs a Reason chapter.

## Lacked

- Six of twelve allow-listed packages were not packed (HOSTS, PLANS, CONTROLS, GUARDS, REVIEWS, LEARNS): UNKNOWN, not run.
- Run two used one agent per eval and arm on Antigravity's host-configured default model, whose exact identifier the run record does not expose (not confirmed Sonnet). The CPO did not reproduce digests, isolation or execution independently. Runtime-dependent findings, for example the `pick` crash on npm 12, were seen on the evaluator's runtime (Node v22.23.5, npm 12.2.2 per the run record) and must be confirmed on supported Node 24.
- No consumer has corrected its use of SHARES yet.

## Longed For

Each capability reconciles its finding with its existing Changes and commissions one small Change, one capability at a time, starting with BOOTS. A later SHARES Change for the `helpText` guidance in the Skill. A rerun of the eval after consumers align, on exact release artifacts, and subject to independent evaluation and Owner authorization before any release.

## Handed over

Findings of run `261205-02`, recorded in `packages/kaal-shares/20-learnings/rehearsals/RH2/runs/261205-02/run.json` and the report on #4086:

- BOOTS: adopt the SHARES command contract (first priority). `init` and `install` print bare paths, exit 1 on misuse, `help` is handwritten, and SHARES is not referenced or declared.
- PACKAGES: reconcile with C12 and CHG13. `pick`, `pack` and `help` do not conform and exit 2; the bundled SHARES copy is stale (before CHG2); the `ship` usage omits a required flag; `pick` crashes on npm 12; the `pick` toolchain check on `file:` dependencies.
- TESTS: reassess against the approved CHG7 DO. Exit codes 2 and 3 are inverted against SHARES; output is not one result line; `help` exits 2.
- GUIDES: result and help conformance. `verify` prints no result line, exits 2 on misuse and on a missing upstream binary (a broken setup should be ERROR), and `help` exits 2; its rehearsal layout differs from the one on main.
- CHANGES: assess the reference finding (the package neither references SHARES nor declares a bin). A CLI must not be introduced merely to satisfy the evaluation. CHANGES also pointed out that the check should read UNKNOWN or not-applicable for a package without a command; that correction belongs to the SHARES definition (above).
- SHARES: the `helpText` guidance gap and the `references-not-restates` definition correction above, and this learning.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. The findings are not a release gate and do not alter the promotion sequence. No npmjs publication, ruleset or WIRE was done.
