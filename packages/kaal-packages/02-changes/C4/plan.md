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
| Case placement | Requirement Cases sit in `11-requirements/test-cases/`, away from their requirements. | Each sits beside its requirement file, ids and guids unchanged. |
| `publishing-config.test.mjs` | A test file without frontmatter. | Either declare `verifies` for the requirement it checks, or state that it is not a Case. |

## Gaps, block and Cases

The Change declares, and each declaration carries only an `id`, a `guid` and its own content:

- [G1 - Targets carry an identity](gaps/G1-target-identity.md), [G2 - No stored reverse links](gaps/G2-stored-reverse-links.md), [G3 - A Case executes and reads nothing else](gaps/G3-case-independence.md) and [G4 - Every test file is a Case or states it is not](gaps/G4-publishing-config-test.md). Each names its `targets`: the enduring [REQ8 - Case standard](../../11-requirements/req8.md), and for G1 also [REQ4](../../11-requirements/req4.md) and [REQ5](../../11-requirements/req5.md), which are now files.
- [B1 - TESTS reports Case-standard conformance](blocks/B1-tests-conformance-report.md): a need and its `From` only.

Identities are fixed now. The solution Case [T9](../../11-requirements/test-cases/T9-case-standard-conformance.md) verifies REQ8. [T4](../../11-requirements/test-cases/T4-ship-gate.md) and [T5](../../11-requirements/test-cases/T5-confirm-delivery.md) verify REQ4 and REQ5. Each gap has its own change Case beside it (`*.case.md`), which dies with the Change. The block has its own change Case beside it, `T-B1`, which verifies only B1. No file stores a status. UNKNOWN is what an Observer reports when a Case cannot be observed, so T4, T5, T9 and the change Cases read UNKNOWN until Ship, Confirm and the TESTS report exist.

## Verification

Verification goes through the TESTS contract, not a PACKAGES script and not the eval scan. On `main` TESTS only runs one test file. TESTS agreed the contract in [TESTS #3872](https://github.com/Kai-Hacks-AI/KAAL/pull/3872): the report `{ "schema": "kaal-tests/check-test-cases@1", "violations": [ { "file", "rule" } ] }`, facts only, with the rules runs-another-case, reads-case-output, stored-reverse-link, case-without-verifies, unresolved-verifies, target-without-id-or-guid, unverified-target and case-not-beside-target, scoped to the one package tree given, with no reading of another package and no automatic traversal. Its Case TC47 (`f17b2300-d84b-4e31-8571-d8d4a66bf356`) is the TESTS supplier Case and does not list B1. The PACKAGES change Case `T-B1` verifies only B1: it is given the TESTS Observer report of TC47 as input, runs and reads no Case, and a missing report is UNKNOWN. B1 is met when that report shows TC47 GREEN on `main`, and stays unresolved until then. A Case stays in one context and does not reach into another package. T9 verifies only REQ8, each gap Case only its gap, and each Case sits beside its target. T9 and the gap Cases read only the TESTS report. T1 to T3, T6, T7 and T8 stay GREEN. The DO may run the eval scan as a manual check and records it as such.

## Placement and interface (Owner rulings, 2026-12-04)

- **Beside the target.** Test Cases sit next to what they test, and TESTS [#3872](https://github.com/Kai-Hacks-AI/KAAL/pull/3872) adds the `case-not-beside-target` rule. The folder `11-requirements/test-cases/` therefore no longer conforms. The DO moves the requirement Cases (T1 to T9, TC-style files included) beside their requirement files, with `id` and `guid` unchanged, and moves their fixtures beside them. The gap and block change Cases already sit beside their targets.
- **Public interface only.** A requirement Case tests the What only through the package's public interface (the installed `kaal-packages` command and its documented outputs), never through internals, so it stays stable when the architecture changes. The DO checks each existing Case against this and reports any that reach into internals as findings.

## Scope

PLAN only, no DO until Kai's go. Pick, Pack and the Skill are untouched. The Ship and Confirm bodies of T4 and T5, the shared gap and block helpers that run supplier Cases, and the Observer belong to TESTS and to a later PACKAGES Ship PLAN. Id numbering follows Core's assignment at the DO. The guids here are fixed now and the DO keeps them.

## Open question

REQ4 and REQ5 rows exist before Ship does. Keep them as files now with UNKNOWN Cases, or drop them until the Ship PLAN? This PLAN keeps them so the unverified state stays visible. The CPO recommends keeping them. The Owner decision is open.
