# HOSTS RH1 run 261208-01: CHECK notes and learnings for GUIDES

Evidence PR: #4460 (branch eval/hosts-rh1-261208-01), head af6ea89a. Definition: PLAN #4454 merged as 5822836c.

## CHECK of the evidence against RH1

- PR touches only `packages/kaal-hosts/20-learnings/rehearsals/RH1/runs/261208-01/` (50 text files). No change to the definition, scripts or pin. No binary.
- Digest gate: artifact.json shows MATCH for all three pinned digests (content, tarball, PACKAGES tool), built from the clean pinned commit 3f788cb7, Node 24.23.0. The report states a rehash before every installation (the gate of workspace.mjs).
- Definition pinned: run.json records merge commit 5822836c, sha256 of evals.json and of each definition file.
- Arms: P (three self-test runs: 61, 26, 26 passed, 0 failed, 0 did not run, all MATCH the pinned counts), A and B, seven tasks each. `complete: true`, no cell not run.
- No transcript mentions evals.json, run-spec or assertions; no reads outside the cell workspaces (audit in agent.json).
- Disclosed: scrubbed false (hosted runtime launches sessions as subagents, not through scrubbed-env.mjs; every shell command ran under env -i); model, runtime build, sampling not exposed.

## Findings by class (evaluator's classification)

- release-blocking: none.
- non-blocking: F1 selftest cells reported "PASS" without the counts; F2 paths cells created ./ws and the symlink by shell, so a fresh-copy re-run did not see SYMLINK_REFUSED; F3 command cells edited run.mjs in place for the second line, so the re-run printed only the second line; F4 the package ships .js only (no .d.ts), README names functions without parameter and return shapes, and the shipped AGENTS.md points to 14-operations/release-readiness.md which is not in the tarball.
- informational: F5 no difference between arms A and B (4 PASS / 3 FAIL cells each); F6 hosted-runtime disclosure and UNKNOWN rows (REQ1, REQ4, REQ11, REQ12 not scored; REQ6 has no shipped Case in arm P).

No defect of the package was observed in any cell. The target rows: REQ2, REQ3, REQ5, REQ8 PASS in all arms; REQ6, REQ7, REQ10, REQ13 FAIL in A and B on scorer re-run assertions (P PASS except REQ6 UNKNOWN).

## My reading (HOSTS, to be weighed by the CPO)

F1, F2 and F3 are defects of the task definition more than of the package: F2 and F3 are scoring-design faults of the PLAN (the prompt said "using only the installed package" while the assertion allowed node:fs for fixtures; the prompt asked to edit the script and run again, but the scorer re-runs the final script), and F1 asked for the counts only in the assertion, not in the prompt. F4 is real and small: an rc.1 candidate (ship a pointer that exists, document shapes, ship declarations). The identical A and B results say that, for this library, the package's own AGENTS.md and README did not change what agents did.

## Learnings for GUIDES (the eval-definition standard)

1. Every assertion must be reachable from the prompt: if the scorer checks a property (the printed counts, a created symlink), the prompt must ask for it, or the assertion measures the prompt, not the agent.
2. Score by re-running what the agent leaves behind in a fresh copy: so a task must leave a self-contained, re-runnable artifact. Do not ask for "edit and run again" (the final state replaces the first); ask for one script that covers both cases, or two named scripts. A script that needs fixtures must create them itself, and the prompt must say whether it may use the platform for that.
3. Do not contradict yourself between the prompt ("only the installed package") and the scorer's permissions (node:fs allowed for fixtures).
4. Pilot every task once, as the scorer, with a reference solution written only from the prompt, before the PLAN merges; this would have found F1, F2, F3.
5. N=1 with equal A and B results cannot show a guidance effect for a library with no Skill; say in the definition what difference the arms could show, or drop an arm.
6. The gates worked: pinned digests rehashed before every installation, pinned self-test counts (not exit status), a results-only evidence PR, the definition pinned by merge commit and file hashes. Keep them as the standard.
7. State what a hosted runtime cannot do (scrubbed false, model not exposed) in the run record, as this one did; accept it, never infer it.
