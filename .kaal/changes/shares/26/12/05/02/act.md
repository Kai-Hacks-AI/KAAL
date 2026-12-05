# ACT - SHARES CHG2, an Agent Skill beside the library

This retrospective covers [SHARES CHG2](../../../../../../../packages/kaal-shares/02-changes/CHG2/plan.md): the PLAN [#4053](https://github.com/Kai-Hacks-AI/KAAL/pull/4053) with two CPO amendments inside it (agent rehearsal, then effectiveness bound to the shipped digests), the narrow amendment [#4064](https://github.com/Kai-Hacks-AI/KAAL/pull/4064) and the approved DO [#4065](https://github.com/Kai-Hacks-AI/KAAL/pull/4065). It delivers the `kaal-shares` Agent Skill that the Owner required before rc.0.

## Liked

The Skill ships with its own evaluation definition (four evals: PASS, FAIL, UNKNOWN, ERROR on one sample command) and one recorded rehearsal, so the claim "an agent can use this" rests on observed behaviour and not on a well-formed file. The run is bound to the shipped Skill digest and the `evals.json` digest, records every assertion of the complete definition, and was checked by re-running each rewritten command and `kaal-shares check`, not from the agents' reports. The Skill was built by PACKAGES Pick through the declared `kaalBuild.skill`, and the Cases ran against that output.

## Learned

- Guidance learning: structural checks passed on a first draft that did not work. In the first rehearsal an agent reported misuse of the command (a missing argument) as UNKNOWN, exit 2, instead of ERROR, exit 3, and all four agents first passed diagnostics as plain strings, which the library turned into `undefined`. Two sentences fixed both: ERROR is a problem with running the command, UNKNOWN is about the subject it was pointed at; diagnostics are `{code, message}` objects. A Skill that names a distinction needs an eval for each side of it.
- Agents run only what the prompt asks. Each reported that it did not exercise the other paths, so a single eval per outcome is the minimum, not a sample.
- The tarball layout puts the command in `dist/` and the Skill at `skills/` beside it, so a Case that looks for the Skill next to the command is wrong. It was caught at the first DO build and fixed by a narrow amendment before any implementation, as the rules ask.
- Pick names its output root the tarball root; a package whose own output folder is also `dist` ends up with `dist/dist`. Cases that locate built files need both layouts in mind.
- Removing `evals/` from the Skill copy the agent sees keeps the expected outcomes from leaking into the rehearsal.
- A `Branching` or `Change Isolation` failure right after a push is a superseded run; the current head was green each time.

## Lacked

- N=1, Sonnet only, one arm (Skill only); no arm without the Skill, so the rehearsal does not show what the Skill adds beyond the library's own help. The result is exploratory.
- The first, failed attempt is recorded from agent reports only, because the workspaces were overwritten; only the revised Skill's run was verified by re-execution.
- The digest rule (SHA-256 over sorted relative paths and contents) is a placeholder in TC310 until a PACKAGES digest contract supersedes it.
- External evaluation of the exact packed tarball in a fresh consumer is still open and separate. Registered versus standalone help equivalence is still BOOTS verification. No consumer has adopted the contract yet.

## Longed For

Promote CHG1 and CHG2, then let GUARDS, CONTROLS, TESTS, REVIEWS, HOSTS and PACKAGES align by reference. An independent run of the packed tarball with a no-Skill arm for comparison. BOOTS verifying that `kaal shares` places the Skill and the help is equivalent. Ship and Confirm for `0.0.1-rc.0` on `next` after Kai's go.

## Closed

The Change is closed on its collector. Nothing is claimed about `main` before the promotion. No npmjs publication, ruleset or WIRE was done.
