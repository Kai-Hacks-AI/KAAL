# Independence expectation: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A81** [core/F161, core/F162, core/N38]: The expectation is a new Definition, `payload/core/Independence.md`, which `CASE.md` names. A pure judge, `judgeIndependence`, in `src/independence.ts`, takes supplied facts (the product's name, its manifest dependency sections, the specifiers it imports each marked optional or not, the licences of its third-party dependencies and the licence policy that applies, the functionality it reimplements that Foundation or Hosting supplies, and whether its documents and its Skill state complementary value, usage and standalone running) and returns findings by rule (`dependency`, `hidden`, `reimplemented`, `licence`, `value`, `standalone`, `skill`). It reads no file. Collection of the facts and enforcement belong to Engineering, with Testing's observation where behaviour matters. Core's judge is a Control specific to Core's contract. `CASE.md` changes only to name the Definition: when C51 (core/C51) has landed, the DO edits the file as it then is, so the two Changes do not fight over the bytes, and foundational ids change as for any such edit (README says so).

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Forbid the word KAAL in a published Skill? | **No.** The Owner wants terminology inside a product. Independence is enforced on dependencies and on stated standalone use. |
| **Q2.** Is a dev dependency on another product allowed? | **No**, as for the Core and Graph decision: only Foundation and Hosting. |
| **Q3.** How is a hidden hard dependency found? | **By use**: an import or runtime call of another product with no declared dependency. The facts are supplied; Core judges. |
| **Q4.** Licensing? | **Acceptable under the applicable policy.** The policy is supplied as a fact and Core does not decide it; a licence outside it is a `licence` finding, and no policy or no licence supplied is UNKNOWN. |
| **Q5.** Optional use of another product? | **Allowed.** An import or runtime call marked optional, which the product survives without, is not a hard dependency. A hard one is. Standalone operation must remain possible. |
| **Q6.** Reimplementing Foundation or Hosting? | **A `reimplemented` finding** where the product supplies functionality those products supply. The facts name it; Core judges. |
