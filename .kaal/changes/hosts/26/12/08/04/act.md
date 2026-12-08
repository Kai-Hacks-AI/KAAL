# ACT - HOSTS RH1: independent evaluation of the 0.0.1-rc.0 artifact

This retrospective covers the evaluation round [RH1](../../../../../../../packages/kaal-hosts/20-learnings/rehearsals/RH1/RH1.md). PLAN [#4454](https://github.com/Kai-Hacks-AI/KAAL/pull/4454) defined the evaluation, the artifact pin, seven tasks and the scoring. DO [#4460](https://github.com/Kai-Hacks-AI/KAAL/pull/4460) is the independent evaluator's evidence PR for run `261208-01`, checked by the CPO and approved with the Owner's authorization. The artifact is `@kaihacksai/kaal-hosts` `0.0.1-rc.0`, built from main `3f788cb7`, content digest `sha512-WHV/IRLA6vHgx5SO4PrO6nKulGGp7x2OQ3e5WjI3gF5uBJwlKL14FpTOfwf9NIQS+ruZG40HcVXr9GjsyQ7XJg==`. The round grants no release authorization and no publication.

## Disposition (Owner, 2026-12-08)

- Release-blocking findings: none. No defect of the package was observed in any cell.
- F4 (no `.d.ts`, README without parameter and return shapes, a shipped AGENTS.md pointing to the unshipped `14-operations/release-readiness.md`) goes to rc.1 (HOSTS rc.1 backlog).
- F1 to F3 (the self-test cells omitted the printed counts, the fixtures were made outside the script, the script was edited in place before the re-run) go to GUIDES as part of one shared evaluation-standard Change. They are faults of the task definition more than of the package.
- F5 (no difference between arms A and B) and F6 (hosted-runtime disclosure, `scrubbed: false`, model not exposed, UNKNOWN rows REQ1, REQ4, REQ6 in arm P, REQ11, REQ12) are informational. The failed scores, the UNKNOWNs and the isolation limitation stay in the record unchanged.

## Liked

The gates held: the evaluator built the artifact from the pinned commit and all three digests matched, the tarball was rehashed before every installation, the self test was judged on its reported `PASS` line and pinned counts (61, 26 and 26 passed, none failed, none not run) and not on the exit status alone, and the evidence PR touched only `runs/261208-01/`. The definition was pinned by merge commit and file hashes, and the round ran as its own PLAN, DO, CHECK and ACT.

## Learned

- Arm P (the package's own Cases) was PASS on every row it covers; arms A and B were equal, so for a library with no Skill the package's own AGENTS.md and README changed nothing the cells could show.
- The three FAIL cells per arm come from the definition: a prompt that said "only the installed package" while the assertion allowed `node:fs` for fixtures, "edit and run again" scored on the final script only, and counts asserted but not asked for.
- The shipped AGENTS.md points to a file that is not in the tarball, and the package ships no declarations. Small, real, and no effect on correct use.

## Lacked

- A pilot of each task by the scorer, with a reference solution written from the prompt alone, before the PLAN merged. It would have found F1 to F3 at no cost to the evaluator.
- Evidence for REQ1, REQ4, REQ11 and REQ12, which an installed consumer cannot observe without a CI record, a credential or a checkout. They stay UNKNOWN, with no waiver.
- A model identity and an unscrubbed-process proof from the hosted runtime.

## Longed For

One shared evaluation standard in GUIDES with the seven learnings of [the HOSTS note](../../../../../../../packages/kaal-hosts/20-learnings/rehearsals/RH1/learnings-for-guides.md): every assertion reachable from the prompt, scoring by re-running a self-contained artifact in a fresh copy, no contradiction between prompt and scorer permissions, a reference-solution pilot before the PLAN merges, and an honest statement of what the arms can show.

## Closed

The evaluation round is closed on main by #4460 and this ACT. Release authorization is a separate decision and is not given here.
