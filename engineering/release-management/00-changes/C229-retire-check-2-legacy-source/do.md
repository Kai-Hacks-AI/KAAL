# DO release/C229

Done as the PLAN and its amendment 1 say, and nothing else:
- The source `05-src/wiring/workflows/lineage-synchronization.yml` is removed. The plain source `branching-plain.yml` is untouched.
- release/T1320 reads `branching-plain.yml` instead of the legacy source; its three functions and every expectation are unchanged and it passes.
- release/T1641 and T1644 (C168) lose the one element `lineage-synchronization.yml`; each asserts that no installed `(legacy` job is a required context (amendment 1). release/T1866 (C216) drops its one assertion for `lineage-synchronization.yml`.
- release/T1904 (C224) loses its two assertions that T1641 and T1644, and T1866, still name `lineage-synchronization.yml` (amendment 2); all its other assertions stay.
- `evidence/check-2.md` of release/C153 gains "Soak after the corrected install" (10 distinct revisions of pull requests into `main`, each with its run id and the CTL37 and CTL39 entries PASS, preventive, applied; 8 cancelled runs with the GitHub cancel annotation and the newer run), "Failures of the soak, reported apart" (11 runs, none counted) and "Coverage of the replaced check". Read from the API and the job logs on 2026-11-30. Evidence only; it authorizes nothing.
- T1922, T1923 and T1924 are renamed from `.red.mjs` to `.test.mjs`; only the "Executable draft" words of their first comment were dropped.

Not done, as the PLAN says: no WIRE, the installed `.github/workflows/lineage-synchronization.yml` is untouched; no baseline, ruleset, flag, variable or credential change.
