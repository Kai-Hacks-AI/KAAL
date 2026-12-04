# PLAN - Conform PACKAGES to the Case standard

## Intent

The Owner decided the Case standard on 2026-12-04 ([TESTS #3860](https://github.com/Kai-Hacks-AI/KAAL/pull/3860), [PLANS #3857](https://github.com/Kai-Hacks-AI/KAAL/pull/3857)). A Case declares `verifies: [target guids]` and nothing else. It executes no other Case and reads no other Case's output. A target (requirement, gap or block) carries an `id` and a `guid` and never lists its Cases. TESTS computes the reverse lookup. The [eval of 2026-12-04](/mnt/project-files/evals/case-standard-2026-12-04.md) checked PACKAGES against that standard. This PLAN proposes the small fixes that follow. It changes no behavior of Pick or Pack.

## Current and target

| Finding | Current | Target |
| --- | --- | --- |
| F6 gaps and blocks | C1 gaps G1, G2, G4, G5, C2 gap G1 and blocks B1 to B4 have no `id` or `guid`. | Each carries `id` and `guid` in frontmatter, so a Case can declare it in `verifies`. |
| F6 REQ4, REQ5 | Rows in `requirements.md` only. No file, id or guid. | `req4.md` and `req5.md` with id and guid, like REQ1 to REQ3. |
| Markdown Cases | T1 to T6 `.md` describe the Cases and have no frontmatter. T1 to T3 and T6 are executed by their `.test.mjs`. T4 and T5 have no executable. | The `.test.mjs` is the Case. The `.md` descriptions of executed Cases are removed. T4 and T5 stay as the described, not yet executable Cases for REQ4 and REQ5, with `id`, `guid` and `verifies`, and report UNKNOWN until Ship and Confirm supply a body. |
| Reads another Case's output | The T2 description says "Pack from the output of T1". | T2 produces its own Pick input through the shared fixture and names no other Case. The `.test.mjs` already does this. The prose is corrected. |
| Stored reverse links | The `Verifier` column in `requirements.md`, the T8 link in `req7.md` and the "RED case" lines in the gaps. | Removed. Requirements and gaps state the need only. TESTS computes the Case list from `verifies`. |
| `publishing-config.test.mjs` | A test file without frontmatter. | Either declare `verifies` for the requirement it checks, or state that it is not a Case. |

## Gap and verification

Each fix is a single gap file under [gaps/](gaps/). Verification is the TESTS scan from the eval (`scan.mjs`), run on the PACKAGES tree: no Case without `verifies`, no dangling guid, no stored reverse link, no target without id and guid, and REQ4 and REQ5 listed as untested until Ship and Confirm land. The PACKAGES Cases T1 to T3, T6, T7 and T8 stay GREEN. Nothing here makes REQ4 or REQ5 pass. UNKNOWN stays UNKNOWN.

## Scope

PLAN only, no DO until Kai's go. Pick, Pack and the Skill are untouched. The Ship and Confirm bodies of T4 and T5, the shared gap and block helpers that run supplier Cases, and the Observer belong to TESTS and to a later PACKAGES Ship PLAN. Id numbering follows Core's assignment at the DO.

## Open question

REQ4 and REQ5 rows exist before Ship does. Keep them as files now with UNKNOWN Cases, or drop them until the Ship PLAN? This PLAN keeps them, so the unverified state stays visible.
