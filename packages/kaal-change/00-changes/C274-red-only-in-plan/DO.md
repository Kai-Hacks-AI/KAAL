# change/C274 DO: evidence of the Cases

Each Case was run before its judge existed or against the judge of the previous commit, and again after. One Case per commit.

| Case | Observed RED before | Result after | Note |
| --- | --- | --- | --- |
| T7040 | yes, `lib/red-added.mjs` did not exist | GREEN | a PLAN and a PLAN amendment may add |
| T7041 | yes, the previous judge returned PASS for every phase | GREEN | growth outside a PLAN is `added-outside-plan` |
| T7042 | **no, GREEN when introduced** | GREEN | a regression Case: it pins that removal, no change and an empty file are not findings; the judge of the previous commit already behaved so |
| T7043 | yes, the previous judge did not validate kind, phase or list | GREEN | UNKNOWN naming the cause |
| T7044 | yes, a changed reference was not growth and findings were not sorted | GREEN | changed reference, sorted findings, purity |

The claim of missing behaviour (G26, growth outside a PLAN is not judged) is shown by the observed RED of T7040, T7041, T7043 and T7044. T7042 does not demonstrate a RED to GREEN transition and is not counted as evidence of missing behaviour; it stays as a regression Case. No Case or expectation was changed in the DO, and no failure was made up.
