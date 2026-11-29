# release/C205 DO

Removed the source `05-src/wiring/workflows/merge-group-admission.yml`. Deleted the one list element naming it from release/T1641, T1642 and T1644 (release/C168) and no other line. Recorded T4 in `evidence/check-3-trusted-execution.md` (produced, with the two merge-group runs after the swap) and the soak in `evidence/check-3.md` (22 runs, all success, five on distinct revisions). Renamed T1807 and T1808 from `.red.mjs` to `.test.mjs`, unchanged.

The CTL20 baseline is not touched: the file is still installed, so the baseline stays accurate; it leaves with the installed file in the WIRE (release/C204, C206). The installed file is not removed here.
