# change/C275 DO: evidence of the Cases

Each Case was run before its judge existed or against the judge of the previous commit, and again after. One Case per commit; every commit leaves the Cases of C275 that are already green passing.

| Case | Observed RED before | Result after | Note |
| --- | --- | --- | --- |
| T7045 | yes, `lib/planned-on-main.mjs` did not exist | GREEN | planned-on-main per entry, sorted |
| T7046 | yes, the previous judge validated nothing | GREEN | UNKNOWN naming the cause |
| T7047 | yes, `lib/regression-intake.mjs` did not exist | GREEN | a verified acceptance passes; a claim alone is `acceptance-not-verified` |
| T7048 | yes, the previous judge did not read the run records | GREEN | `not-a-regression`, `run-mismatch` |
| T7049 | yes, the previous judge did not read the destination | GREEN | `no-destination`, `unknown-element`, a kind not control or defect is UNKNOWN |
| T7050 | yes, the previous judge did not read the claimed reason and exit, and did not sort | GREEN | `not-accepted`, `accepter-not-principal` from the verified role, `no-reason`, `no-exit` |
| T7051 | yes, the previous judge did not read the phase | GREEN | `intake-outside-plan` |
| T7052 | yes, the previous judge returned a verdict for invalid facts | GREEN | UNKNOWN naming the cause, sorted findings, purity |

All eight Cases were observed RED before they turned GREEN. No Case or expectation was changed in the DO.
