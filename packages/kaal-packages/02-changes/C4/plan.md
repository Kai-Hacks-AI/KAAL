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

## Gaps, block and Case

Declared with identities in this PLAN:

- [G1 - Targets carry an identity](gaps/G1-target-identity.md): the PLAN gives every existing gap and block an `id` and a `guid`, and adds [REQ4](../../11-requirements/req4.md) and [REQ5](../../11-requirements/req5.md) as files.
- [G2 - No stored reverse links](gaps/G2-stored-reverse-links.md)
- [G3 - A Case executes and reads nothing else](gaps/G3-case-independence.md)
- [G4 - Every test file is a Case or states it is not](gaps/G4-publishing-config-test.md)
- [B1 - TESTS reports Case-standard conformance](blocks/B1-tests-conformance-report.md): the supplier need.

Case identities are fixed now. [T4](../../11-requirements/test-cases/T4-ship-gate.md) and [T5](../../11-requirements/test-cases/T5-confirm-delivery.md) carry `guid` and `verifies` for REQ4 and REQ5 and report UNKNOWN until Ship and Confirm exist. [T9](../../11-requirements/test-cases/T9-case-standard-conformance.md) verifies G1 to G4 and reports UNKNOWN until B1 is met.

## Verification

Verification goes through the TESTS contract and not through a PACKAGES script or the eval scan. On `main` TESTS only runs one test file. The computed lookup, the Case-without-`verifies` and dangling-guid findings and the target coverage are TESTS work ([TESTS #3860](https://github.com/Kai-Hacks-AI/KAAL/pull/3860), open), so they are declared as supplier need B1. T9 reads only the TESTS report. Until B1 is met, T9, T4 and T5 report UNKNOWN. T1 to T3, T6, T7 and T8 stay GREEN. The DO may use the eval scan as a manual check and records it as such.

## Scope

PLAN only, no DO until Kai's go. Pick, Pack and the Skill are untouched. The Ship and Confirm bodies of T4 and T5, the shared gap and block helpers that run supplier Cases, and the Observer belong to TESTS and to a later PACKAGES Ship PLAN. Id numbering follows Core's assignment at the DO. The guids here are fixed now and the DO keeps them.

## Open question

REQ4 and REQ5 rows exist before Ship does. Keep them as files now with UNKNOWN Cases, or drop them until the Ship PLAN? This PLAN keeps them so the unverified state stays visible. The CPO recommends keeping them. The Owner decision is open.
