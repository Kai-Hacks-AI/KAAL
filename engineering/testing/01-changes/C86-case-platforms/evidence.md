# C86 evidence

## Provenance

`origin/main` at `b726638c` (30 Nov), Node 22.23.4 in the sandbox. The Cases are plain `.test.mjs` files in their destination folders and read `packages/kaal-testing` in place (the `C84` precedent); `KAAL_TESTING_PKG` and `KAAL_TESTING_DIR` point them at a reference package and at a folder with the drafts placed. Nothing in this PLAN changes `packages/kaal-testing`. The input is the read-only OS-need trial of 30 Nov (`/mnt/project-files/testing/os-need-per-case-trial.md`), which is a reading of file shape and not a run per operating system.

## 1. What `main` has (read)

`readCase` returns `{ ids, tests }`; `collectCases` lists `{ id, file, tests, parked }`; the run report's `execution` has `complete`, `timeoutMs`, `node`, `files` and `problems`; `compareReports` returns `changed`, `added`, `removed`, `complete`, `problems` and `diagnostics`; `observeCases` marks a Case whose file was not run UNKNOWN. None of them carries a platform.

## 2. RED on this PLAN tree

| Case | Tests | Result |
| --- | --- | --- |
| `testing/T433` | `testing/I54`, `F182` to `F185`, `A65` | RED: `I54.md is absent` |
| `testing/T434` | `testing/F182` | RED: `none: the listed Case has no platforms` |
| `testing/T435` | `testing/F183` | RED: `kaal-testing/cases does not export casesFor` |
| `testing/T436` | `testing/F184` | RED: `the report does not state the platform it ran on` |
| `testing/T437` | `testing/F185` | RED: `a Case that does not apply is observed, or one that applies is not` |

5 RED by assertion, 0 GREEN, 0 import or syntax errors.

## 3. GREEN is reachable

With the six drafts placed (`KAAL_TESTING_DIR`) and a throwaway reference outside the repository (a copy of the package with the declaration read in `lib/cases.mjs`, `casesFor`, `platform` in the report's `execution`, `platforms` in `compareReports` and `notApplicable` in `lib/observe.mjs`; not committed, and implying no wording of the DO), all five Cases are GREEN (`KAAL_TESTING_PKG`).

## 4. Can each Case fail for the right reason

Twelve mutants of the reference, each one edit, each caught by the Case that names its element:

| Mutant | Caught by |
| --- | --- |
| an empty list accepted | `T434` |
| a doubtful declaration still narrowing the Case | `T434` |
| a repeated name accepted | `T434` |
| two declarations accepted | `T434` |
| `casesFor` dropping the Cases that declare nothing | `T435` |
| `casesFor` reversing the order | `T435` |
| the report not stating its platform | `T436` |
| `compareReports` without `platforms` | `T436` |
| `compareReports` giving `undefined` for a report with no platform | `T436` |
| a Case that does not apply not listed in `notApplicable` | `T437` |
| a Case that does not apply still observed | `T437` |
| a report with no platform making a Case not applicable | `T437` |

## 5. What this evidence does not show

- It does not show the real DO: the reference is the author's own, written against the same drafts. It proves the Cases can pass and fail.
- The reference was not run against Testing's existing Cases. `readCase`'s result gains `platforms` and `invalid`, and two existing Cases read it (`T367`, `T390`); the DO has to keep them GREEN and says so.
- It does not show that any Case is OS-independent. A declaration is a claim by the Case's author; the trial's evidence (a Linux-only run found nothing a three-platform history found) is a comparison of reports that Engineering performs with the `platforms` fact this Change adds.
- `C85` adds `fingerprint` to the same Case entries in `lib/cases.mjs`; the second of the two to land takes a SYNC.

## Amendment 1

T433 is now RED on the collector (the drafts of I54 and A65 differ from the placed files) until the DO places them, as designed. T434, T435 and T437 still pass and test requirements this amendment withdraws; the DO removes them with the code. T436 is unchanged and GREEN. No mutants or reference were rerun for this amendment: the only code it keeps, `F184`, is unchanged.
