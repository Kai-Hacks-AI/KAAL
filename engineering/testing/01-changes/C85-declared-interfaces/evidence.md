# C85 evidence

## Provenance

`origin/main` at `b37d70b5` (30 Nov), Node 22.23.4 in the sandbox. The Cases are plain `.test.mjs` files in their destination folders and read `packages/kaal-testing` in place (the `C84` precedent); `KAAL_TESTING_PKG` and `KAAL_TESTING_DIR` point them at a reference package and at a folder with the drafts placed. Nothing in this PLAN changes `packages/kaal-testing`.

## 1. What `main` has (read, not run for this claim)

`runCases` and `compareExpectations` are the only producers of the run report and of the comparison with a register; `observeAt` and `assembleObservation` produce `kaal-testing/observation@1` with `evidence.revision`, `expectedRevision`, `runId`, `producedBy` and `execution.complete`; `collectCases` returns `{ id, file, tests, parked }` and nothing else. The commands exit `2` with a usage and no arguments (run on `run`, `observe`, `observe-at` and `mutate`), and `run` exits `0` on a report with a RED test (run on a two-test fixture; superseded by the CPO decision, see 4). No module in `lib/` hashes a Case.

## 2. RED on this PLAN tree

| Case | Tests | Result |
| --- | --- | --- |
| `testing/T427` | `testing/I53`, `F178` to `F181`, `N39`, `A64` | RED: `I53.md is absent` |
| `testing/T428` | `testing/F178` | RED: `lib/interfaces.mjs is absent` |
| `testing/T429` | `testing/F179` | RED: `lib/interfaces.mjs is absent` |
| `testing/T430` | `testing/F180` | RED: `base: the listed Case has no fingerprint` |
| `testing/T431` | `testing/F181` | RED: `lib/interfaces.mjs is absent` |
| `testing/T432` | `testing/N39` | RED: `lib/interfaces.mjs is absent` |

6 RED by assertion, 0 GREEN, 0 import or syntax errors.

## 3. GREEN is reachable

With the seven drafts placed (`KAAL_TESTING_DIR`) and a throwaway reference outside the repository (a copy of the package with `lib/interfaces.mjs`, the export, a fingerprint in `lib/cases.mjs`, its copy in `lib/observe.mjs` and one README section; not committed, and implying no wording of the DO), all six Cases are GREEN (`KAAL_TESTING_PKG`). The reference is the only reason this section can say the Cases are satisfiable.

The reference's `run` command also sets the exit code as declared (`1` on RED, `3` on UNKNOWN or an incomplete execution, `0` otherwise, `2` unchanged); `T429` runs it on a GREEN, a RED, an UNKNOWN, a RED-and-UNKNOWN, a stopped and an empty file and on invalid input, all as declared. It does not run the existing `T368`, which asserts the old exit `0` and changes in the DO.

## 4. Can each Case fail for the right reason

Mutants of the reference, each one edit, each caught by the Case that names its element and by no Case that does not:

| Mutant | Caught by |
| --- | --- |
| an entry with an empty `never` | `T428` |
| `evidence.execution.complete` missing from the observation `facts` | `T431` |
| an export named `runCase` | `T429` |
| `expectations@2` for `expectations@1` | `T428`, `T429` |
| the identity entry naming Controls | `T432` |
| `interfaces()` returning its own data, not a copy | `T428` |
| `assertions` taken from the raw text | `T430` |
| `count` always `0` | `T430` |
| `fingerprints` not carried into the record | `T430` |
| `run` exiting `0` when a test is RED | `T429` |
| UNKNOWN not giving `3` | `T429` |
| an incomplete (stopped) execution not giving `3` | `T429` |
| UNKNOWN outranking RED | `T429` |
| the `exit` entry no longer naming code `3` | `T429` |
| the `exit` entry no longer saying no exit says a result is acceptable | `T429` |
| no report on standard output when a test is RED | `T429` |

A first fixture of `T430` had a trailing comma in the reformatted Case, which is a real text difference and not a reformatting; the Case was corrected, not the reference. The reference's first assertion scanner also mixed up its position after a string inside a call; `T430` caught it (the changed value did not move the fingerprint) before the fix.

## 5. What this evidence does not show

- It does not show the real DO. The reference is the author's own, written against the same drafts, so it proves the Cases can pass and fail, not that the DO will be right.
- `assertions` reads the Case file only; a Case that asserts through a helper is outside what `T430` can see. The declaration says so in the `observation` entry's `never`, and the Case `T429` requires an entry to say what it never says; it does not require this sentence.
- No consumer was run. Controls' use of the paths is Controls' own Case.

## Amendment evidence (observed)

On the DO head 0f85ad64 (Node 22.23.5, workspace linked): `T2212`, `T2213`, `T2214` RED (no `scanner`/`coverage`; no `scanners` list; facts list lacks `evidence.intact`). `T2215` RED only on the one added fact path, so every preserved digest holds on the base. After the amendment (DO commit 7a31043): `T2212`-`T2215`, `T427`-`T432` GREEN; `npm test` in `packages/kaal-testing` has the same three failures with and without the amendment (T364, T369, T388, baseline on Node 22; Node 24 not available here).
