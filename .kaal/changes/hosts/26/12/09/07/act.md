# ACT - HOSTS RH2: independent evaluation of the pre-stamp rc.1 artifact

This retrospective covers the evaluation round RH2 (definition and pin on `eval/hosts`, folder `packages/kaal-hosts/20-learnings/rehearsals/RH2`). PLAN [#4582](https://github.com/Kai-Hacks-AI/KAAL/pull/4582) defined the evaluation, with the pin amendment [#4591](https://github.com/Kai-Hacks-AI/KAAL/pull/4591) fixing the artifact built from main `110881a5` (CHG18 to CHG23, version string still `0.0.1-rc.0`). The open DO [#4592](https://github.com/Kai-Hacks-AI/KAAL/pull/4592) was populated by the eval agent with run `261209-01`: all three digests matched, arm P passed (122, 70, 26 and 17 passed, none skipped), all 20 agent cells ran, and the three new tasks (archive, gitread, locate) passed in both arms. HOSTS reviewed the evidence, the CPO checked it and the Owner accepted it.

## Disposition (Owner, 2026-12-09)

- Release-blocking findings: none. No defect of the package was observed.
- F1 (the `selftest` cells in both arms omitted the printed counts) is non-blocking. It is a fault of the task definition: the prompt asked for the printed overall outcome and the assertion demanded the counts. The prompt is clarified in a follow-up definition revision, not by editing this run; REQ6 and REQ13 for arms A and B read as a task defect, not a package signal.
- F3 limits what F2 can say: the runtime was not fully scrubbed and the model identity is unavailable, so identical outcomes in arms A and B are an observation, not proof that guidance adds no value.
- F4: REQ1, REQ4, REQ11, REQ14 and REQ19 stay UNKNOWN for every arm, and REQ12 and REQ15 for arms A and B, with no waiver.
- rc.2 backlog, not an rc.1 blocker: HOSTS introduces a Skill and reconsiders its information architecture. Agent-facing guidance moves into the Skill and its references where appropriate, without duplication; the library stays independently usable and the human-facing README and API overview stay. The Owner clarified on #4592 that the library belongs inside the Skill, not alongside it: the Skill is the primary self-contained capability container (library, instructions, references), programmatic consumption of the public API stays possible, existing content is reorganized accordingly, and the CTO owns the implementation design. GUIDES owns the structural verification and a three-arm eval (no Skill, an explicitly supplied Skill, a correctly deployed Skill without instruction).
- No release authorization is given by this ACT. The rc.1 stamp, tag, staging and publication remain with the Owner.

## Liked

The gates held again: the artifact was built from the pinned commit and matched, the tarball was rehashed before every installation, and the scorer re-ran what the agents produced. The fixtures were made by the script and the hostile archive was refused with nothing written. The evidence PR changed no definition, script or pin.

## Learned

- The defect that hurt RH1 came back: I carried the `selftest` task over unchanged, so a prompt and assertion that did not agree produced the only FAIL. A task that was named as a known flaw must be piloted before the PLAN merges, not trusted by memory.
- The package behaved correctly in every cell it could be observed in; the weak spots are the definition and the isolation of the hosted runtime, not HOSTS.
- An eval does not have to wait for a version stamp: pinning the commit and the digests is enough.

## Lacked

- A scorer pilot of each task with a reference solution written from the prompt alone, before the PLAN merged. It would have found F1.
- A model identity and a proof of a scrubbed process from the hosted runtime, so the A and B comparison stays exploratory.
- Any way to observe a registry or a stage result from an installed consumer (REQ15 and REQ19 for agents, REQ14 for a TypeScript consumer).

## Longed For

The corrected `selftest` prompt in the next definition revision, the Skill and information architecture of rc.2 with the three-arm eval in GUIDES, and a hosted runtime that exposes its model and isolates the workspace.

## Closed

The round is closed: PLAN, DO, CHECK and this ACT are done. This ACT grants no release authorization and starts no version stamp, tag, staging or publication.
