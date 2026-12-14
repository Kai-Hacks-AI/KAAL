## Intent

The CPO (2026-12-14): "GO: rc.1 PLAN incorporating KHAI PLAYS learnings (#40-42): Skill independence, strict licensing and evaluation through actual use of the resulting product. Preserve existing evaluation evidence." rc.0 is published and confirmed. This PLAN raises the rc.1 Change for those three learnings and nothing else. It authorizes no evaluation run, no WIRE, no tag and no publication. Each gap has its own DO (see Decisions taken).

Evidence preserved, untouched: RH1, RH2 (#5027), RH3 (#5113) and their verdicts. The `delivery.json` instrument defect (RH3.md requires it; `RESULT_FILES` rejects it) and the CHG25 gate stay with the evaluation track and are not part of this Change.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-skill-independence.md) | The validity check judges only the Markdown links of `SKILL.md` (`LINK_ESCAPES`, `LINK_BROKEN`). Nothing judges a reference to another Skill's directory in the Skill's other files or in plain instructions (for example `skills/other/scripts/x.js`), nor a link leaving the Skill tree in any other Markdown file. | [REQ20](../../11-requirements/req20.md): a Skill is self-contained; dependencies between Skills are stated work-product handoffs. |
| [GAP2](gaps/GAP2-licence-verdict.md) | The Skill steers authors to the KAAL default (MIT) and reports a differing licence only as a warning. | [REQ21](../../11-requirements/req21.md): the KAAL default applies to KAAL Skills only; for any other consumer `verify skill` has no PASS without an explicit, valid, approved licence. |
| [GAP3](gaps/GAP3-evaluation-exercises-product.md) | The evaluation standard judges layout, pins and scoring files; it cannot grade the capabilities of the product the Skill produces. | [REQ22](../../11-requirements/req22.md): an authoring evaluation exercises the capabilities of the product the Skill produces (a produced Play is played) and records the kind of product each arm delivered. |

## What the DO does

- GAP1: adds one rule, `SKILL_REFERENCE`, to `skill-rules.ts` and `skill-validity.md`, beside the existing link rules: in any text file of the Skill outside `evals/`, a path naming another Skill's directory (`skills/<other>/`, also under `.kaal`, `.claude` or `.agents`), or a relative Markdown link leaving the Skill folder in a file other than `SKILL.md` (which `LINK_ESCAPES` already judges), is a FAIL finding; a stated input work product is not.

Amendment 1 (GUIDES, found reading the code before the DO): the PLAN first said the check had no rule on this; `LINK_ESCAPES` already judges links in `SKILL.md`. Only the Current wording and the DO text of GAP1 change; REQ20 and the target are unchanged.
- GAP2: removes the KAAL default as a proposal to non-KAAL authors in `SKILL.md`; the licence finding becomes a verdict: FAIL when absent, not a valid SPDX identifier (or a licence file in the Skill) or unapproved; UNKNOWN when approval cannot be established. Approval is read from a list the consumer supplies.

Amendment 2 (GUIDES, before the GAP2 DO; the interface the DO needs, in the CPO's decision "consumer-supplied approval list"):
- **Interface.** `kaal-guides verify skill <location>... [--approved-licences <file>]`. The file is JSON, `{ "approved": ["MIT", "Apache-2.0"] }`, supplied by the consumer. The command carries no default list and reads no other configuration.
- **Verdicts, per location, beside the existing rules.** The declared `license` is the frontmatter property. Absent or empty: FAIL `LICENSE_MISSING`. Neither an SPDX identifier or expression (identifiers joined by `AND`, `OR`, `WITH`) nor text that names a licence file existing in the Skill folder: FAIL `LICENSE_INVALID`. Valid but an identifier is not in the list (for a text naming a file, the whole declared text must be in the list): FAIL `LICENSE_NOT_APPROVED`. A valid licence with no list given: UNKNOWN `LICENSE_APPROVAL_UNAVAILABLE`; a list that cannot be read or has the wrong shape: UNKNOWN `LICENSE_APPROVAL_UNREADABLE`. FAIL outranks UNKNOWN; PASS needs every rule, a valid licence and an approval.
- **Amendment 3 (CPO review of the GAP2 DO): validity and approval are independent, and validity is SPDX's.** A declared licence is valid only when it parses as an SPDX license expression whose identifiers are in the SPDX License List and whose exceptions are in the SPDX exception list (`AND`, `OR`, `WITH`, `+`, parentheses; `LicenseRef-` user references are syntax-valid and still need the consumer's approval), or when it is text naming a licence file that exists inside the Skill. An identifier the consumer approves but SPDX does not list is `LICENSE_INVALID`, with or without a list. The package carries a pinned snapshot of the two SPDX lists (source and list version recorded in the file); updating it is a Change. Approval follows the expression: `OR` needs one approved side, `AND` needs both, a `WITH` term and a `+` term need their own entry (the exact term). Amendment 2's "every identifier in the list" is replaced by this. TC93 gains an isolated negative Case (an invented identifier, approved, FAILs `LICENSE_INVALID` alone) and Cases for the expression semantics.
- **No KAAL default for others.** The check no longer compares with, or warns about, the KAAL default. `references/license-policy.json` is not delivered and `SKILL.md` no longer tells authors to propose the KAAL default; the licence is the consumer's explicit choice, and KAAL's own Skills are verified with KAAL's own list, which Engineering supplies where KAAL verifies them (a need placed there, not written here).
- **Existing Cases.** Cases that expect PASS for a valid Skill (TC12, TC50, the CHG4 and CHG13 change Cases, the `place` fixture, the shipped `cases/self.test.ts`) keep their assertions; their fixtures now declare `license: MIT` and the helper supplies a list approving it. The eval fixtures under the Skill's `evals/` are not changed.
- GAP3: extends the eval standard (`eval-rules.ts` and its reference page) with criterion kinds `inspection` and `exercise`. An authoring evaluation needs at least one exercise criterion: a fresh agent with only the produced Skill makes the product on a held-out task, and the product itself is then used as intended (a Play is played, a script run on its intended task, a procedure carried out), graded by outcome-based assertions with positive and negative controls and a recorded transcript. It also records the product kind per arm. Inspection or staged reconstruction of the product does not satisfy an exercise criterion. It changes the standard, not any existing definition or run.

## Decisions taken (CPO, 2026-12-14)

1. Licence approval is read from a list the consumer supplies and passes to the check.
2. The GAP1 and GAP2 DOs go ahead independently of GAP3, once this PLAN is approved. GAP3 has its own DO.

Amendment (CPO ORANGE, 2026-12-14): GAP3 was formulated too narrowly as a fresh agent using the produced Skill. It now requires exercising the capabilities of the product the Skill produces.

## Not this Change

No evaluation run, evaluator, pin or definition (the rc.1 four-subject evaluation is its own PLAN after GAP3). No `delivery.json` fix, no CHG25 promotion, no WIRE, tag or publication, no change to RH1-RH3 evidence or to the published rc.0 artifact.

## Test Cases

Each gap has its Case, RED today, declaring `verifies` for its Requirement. **TC92 (GAP1)**: a Skill linking `../other/SKILL.md` FAILs; a self-contained Skill naming an input work product PASSes. **TC93 (GAP2)**: missing, invalid and unapproved licence FAIL (each alone, with its own code); no list or an unreadable list is UNKNOWN; an approved licence PASSes, also a non-MIT one, with no KAAL-default warning; the policy file is not delivered. **TC94 (GAP3)**: a definition with only inspection criteria, or with a criterion that only reconstructs or stages the product, fails the authoring standard; one with an exercise criterion (held-out task, the produced product used as intended, outcome assertions with positive and negative controls) and a product-kind record passes. Case ids are provisional until the PLAN is on its collector.

## Scope

GUIDES only. REQ20 to REQ22 are new (REQ19 belongs to CHG25).
