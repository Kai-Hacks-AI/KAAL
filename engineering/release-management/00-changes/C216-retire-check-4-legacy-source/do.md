# release/C216 DO

Removed the source `05-src/wiring/workflows/promotion-source.yml`. Deleted the one list element naming it from release/T1641 and T1644 (release/C168) and no other line; T1642 names only the plain file and is unchanged. Added the section "Soak after the swap" and its failures to the ledger `evidence/check-4.md` of release/C153: 13 successful preventive runs on distinct revisions with their first run ids, and 9 refusals apart. Renamed T1865 to T1867 from `.red.mjs` to `.test.mjs`, unchanged; all three were red before the DO and are green. T1641, T1642, T1644 and the other carried Cases of C168 pass.

The installed `.github/workflows/promotion-source.yml` is not touched and no baseline changes: both leave in the WIRE, with the CTL20 and CTL36 shrinks (release/C215). The soak section is evidence only; it is not an independent verification of run success.
