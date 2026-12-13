---
id: CHG15
guid: 3133c086-934e-4329-992a-5180abbd1398
---

# PLAN - kaal-tests: the minimum command set and outside-in guidance

## Why

The publication sequence (Kai, 12-12) and the readiness review put the minimum package ahead of the BASS eval: every capability has `verify self` and one outward `verify <capability> standard` that challenges others. TESTS also owns the Test Case standard, and the CPO found that its scan (`check-test-cases`) treats any object carrying an `id` or `guid` as a verification target, so a PLAN that legitimately names a Test Case is flagged. And the Skill must be outside-in: it works without binaries and ends with a pointer to `scripts/`.

Two responsibilities stay apart (Kai, 12-12). TESTS **observes** execution (`verify <guid>`, the Observer report) and never says what an outcome means for a Change, Release or product. TESTS **judges whether Cases conform to its own standard** (`verify standard`), which can return PASS, FAIL or UNKNOWN against that standard; the consumer decides the consequences.

## Move: current to intended

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-verify-self.md) | No `verify self`. | `kaal-tests verify self` runs the self-check Case the Skill ships, on the deployed Skill alone (REQ22). |
| [GAP2](gaps/GAP2-verify-standard.md) | Case-standard violations are facts of a scan with no verdict. | `kaal-tests verify standard <dir>` judges the Cases of a target against the Case standard: PASS, FAIL or UNKNOWN (REQ23). |
| [GAP3](gaps/GAP3-outside-in-skill.md) | SKILL.md carries the commands, and no `scripts/AGENTS.md` exists. | SKILL.md stands without commands and ends with a pointer to `scripts/`; `scripts/AGENTS.md` carries the commands; each command explains itself with `help` (REQ24). |
| [GAP4](gaps/GAP4-a-target-is-what-a-case-names.md) | The scan treats any file with an `id` or `guid` as a target, so a PLAN that names a Case is flagged `stored-reverse-link` and `unverified-target`. | An object is a verification target only because a Case names it in `verifies`. Object identity alone requires nothing (REQ25). |

Requirements [REQ22](../../11-requirements/REQ22.md) to [REQ25](../../11-requirements/REQ25.md), each with a target Case (TC709 to TC712) beside it; change Cases TC713 to TC716 live only in this Change. All are RED today by design.

## Decisions this PLAN makes, for review

- **`verify self` and `verify standard` are reserved words** of `verify`: a guid or a package directory is never read as `self` or `standard`. The other forms keep their meaning.
- **`verify standard` judges Cases only, never Requirements.** Its rules are the Case-side rules of REQ13: `runs-another-case`, `reads-case-output`, `case-id-invalid`, `case-without-verifies`, `unresolved-verifies`, `case-not-beside-target`. FAIL when a Case violates one (naming the file and rule), UNKNOWN when there is no Case to judge (never PASS), PASS otherwise. It does not judge the objects the Cases verify, and it does not say what a result means.
- **The target-side findings leave the verdict.** `unverified-target`, `target-without-id-or-guid` and `stored-reverse-link` stop being rules of the standard. Which targets no Case verifies stays available as a fact (the tracer's reverse lookup, REQ7 and REQ8), and a consumer that wants a policy about it composes one. A target that names a Test Case is reported as a fact at most, never as a violation. The rule that a Requirement must not reference its Test Cases is correct, but its authority belongs to the capability that owns Requirements (a future naming and placement decision), not to TESTS. TESTS owns the forward `verifies` relationship and may report reverse links as facts without judging Requirement conformity; no new capability is needed now.
- **REQ13's wording changes in the DO, after a narrow PLAN amendment** that names the exact Cases it edits (case discipline), as CHANGES CHG13 did.

## Needs (stated, not solved here)

None on another capability. SHARES (the command contract and help) is already the dependency. How a consumer wires `verify self` and `verify standard` into its rows (Engineering) is the consumer's.

## Out of scope

The BASS eval definition (CHG16), any eval run, WIRE, ruleset or publication. No DO until this PLAN is approved.
