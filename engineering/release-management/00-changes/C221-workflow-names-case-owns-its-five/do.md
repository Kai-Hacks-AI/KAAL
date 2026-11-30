# release/C221 DO

In release/T1403 (release/C124) the line that read the live CTL36 baseline is replaced by the five names the baseline held when C124 landed, written in the Case; the two imports it no longer uses (`readFileSync`, `baselineFile`) are dropped. No assertion, title or other line changes. T1405 and fixtures.mjs are untouched. T1895 is renamed from `.red.mjs` to `.test.mjs`, unchanged; it was red before the DO (T1403 read `baselineFile`) and is green.

Checked: T1403, T1405, T1895 and release/T1860 to T1864 pass on this tree. With the live baseline set to the four entries the check 4 removal WIRE leaves (promotion-source out), T1403 and T1895 pass; T1405, which compares the baseline with the workflow files of the folder, passes together with the removal of `.github/workflows/promotion-source.yml`, as in the withdrawn WIRE #3287 (where it was green). The only Case that read the baseline file and asserted its length was T1403.

No baseline, WIRE, control, ruleset or flag change. The check 4 removal WIRE is re-raised byte-equal after this Change is on main.
