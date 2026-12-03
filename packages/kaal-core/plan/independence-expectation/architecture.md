# Independence expectation: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A81** [core/F161, core/F162, core/N38]: The expectation is a new Definition, `payload/core/Independence.md`, which `CASE.md` names. A pure judge, `judgeIndependence`, in `src/independence.ts`, takes supplied facts (the product's name, its manifest dependency sections, the specifiers it imports, the licences it states, and whether its documents state complementary value, usage and standalone running) and returns findings by rule (`dependency`, `hidden`, `licence`, `value`, `standalone`). It reads no file. Collection of the facts and enforcement belong to Engineering, with Testing's observation where behaviour matters. Core's judge is a Control specific to Core's contract. `CASE.md` changes only to name the Definition: when C51 (core/C51) has landed, the DO edits the file as it then is, so the two Changes do not fight over the bytes, and foundational ids change as for any such edit (README says so).

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Forbid the word KAAL in a published Skill? | **No.** The Owner wants terminology inside a product. Independence is enforced on dependencies and on stated standalone use. |
| **Q2.** Is a dev dependency on another product allowed? | **No**, as for the Core and Graph decision: only Foundation and Hosting. |
| **Q3.** How is a hidden hard dependency found? | **By use**: an import or runtime call of another product with no declared dependency. The facts are supplied; Core judges. |
| **Q4.** Licensing? | **Stated, not decided here.** The judge requires a stated licence for a third-party dependency and reports UNKNOWN where none is supplied. |
