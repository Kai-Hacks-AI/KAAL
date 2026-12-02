# C307 change

## Reason

The Owner decided on #2126 (controls/C18, 20 Nov): harvest it into a fresh Change on current main, keeping the criterion judgement requirements and Cases, positive evidence for directive controls, the alignment with the Controls library, and the relevant C16 and Review dependencies, reconciled with the product model of today. The CPO's comments: keep verification and validation separate, never read review coverage as successful validation, define positive evidence for a directive instead of preventive semantics, make the judgement reusable library functionality with scripts consuming it, and preserve Review's and Testing's ownership of their records.

## Coverage of #2126 (what carries over, what changes, what is dropped)

| C18 requirement or Case | Successor | What changed |
| --- | --- | --- |
| F31.1 and T1098: a `:fail` run counts only when its base names a mechanism that is not a Case or a fixture | F292.1, T2166 | The rule is a library function, `judgeCriterion`, with the same rule and the same list of incomplete runs. |
| F31.3 and T1100, T1101: each type shows what it promises (refusal at a declared preventive station, report, restoration), `boundary unnamed` | F292.2, T2167 | Same rules, in the library function. A directive moves to F293. |
| F31 left-open item: a directive cannot meet the `:fail` rule | F293, T2168 | Resolved: a directive's evidence is positive, the finder no longer asks it for a `:fail` entry, and F28's sentence is amended. |
| F31.2 and T1099: reviews looked up by control with coverage `complete` or `partial` | F294.1, T2169 | Dropped as coverage: a pointer is not coverage and Review's answers carry no coverage (review/F28). Controls reads plain facts from Review and shows which items point at the control and which have a result that applies, apart from the verdict. |
| F31.4: what a review of a control must cover, per type | F294.3, T2170 | The guide `judging-criterion.md`, in neutral wording, with the positive evidence of a directive added. |
| A17: judgement beside results, `readSubjects`, `reviewsOf`, `SKILL.md` pointer | A242 | No `readSubjects` or `reviewsOf`: reading Review's records is the consumer's composition. `SKILL.md` is unchanged. |
| Dependencies: C16 state line; Review's `subject.json` `subject` | none | Both are on main (C16; review/F26, review/F28), so the DO no longer waits. |

## PLAN

1. Record I77, F292, F293, F294, A242 and the Cases T2166 to T2170, plain `.test.mjs`, RED now. Amend the text of F28 (a directive needs no `:fail` entry); T1086 uses a preventive control and is unchanged.
2. Proof before the PLAN: the five Cases are GREEN against a scratch copy of the DO, and 30 mutations (each rule, the `without` kinds, each type's `shows`, the minimum, the directive rules, the finder, each statement of the guide, an import, `SKILL.md` naming the guide, an evidence export removed) are each caught.
3. `planned-red.json` lists T2166 to T2170.

## DO

Authorised by this PLAN once approved, in its collector: the new `scripts/lib/criterion.mjs`, the amendment of the finder (`scripts/lib/find-controls.mjs`: a directive's `evidence` needs no `:fail` entry; the recovery text says so), and the new `references/judging-criterion.md`. Entries leave `planned-red.json` as each Case turns GREEN. Evidence in `change.md`: the package lane GREEN, `T1086` unchanged and GREEN, `SKILL.md` and `lib/evidence.mjs` unchanged, and the diff holding the three files and Change files only.

## After this Change (not here)

- A helper script for agents that composes `judgeEvidence`, `judgeCriterion` and `validationsOf` for a consumer, only if a consumer demonstrates the need. The records come through the hosting layer.
- The converter that writes `without` and `shows` into run records is Testing's or Engineering's, in their own Change. Until then records without them show as incomplete.
- Whether Tested must require a review, and which assessments a control requires, is the control owner's policy and is not decided here.
- Closing #2126 is the Owner's call once this successor has shown the coverage above.

## Not here

Any change to `judgeEvidence`, to a record of Review or Testing, to `SKILL.md`, an enforcement, a workflow, WIRE, flag, ruleset, promotion or publish.
