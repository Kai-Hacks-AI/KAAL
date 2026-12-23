---
id: GAP4
guid: 0a5fa3e9-11b3-43c9-afe8-90ea1defa3b0
---

# GAP4 - a lane that finished UNKNOWN reaches the aggregate as UNKNOWN, not FAIL

**Current (main, and the DO #5270 as first reviewed):** a lane job that is not PASS exits non-zero, so GitHub gives the aggregate only the result `failure`; the aggregate passes results only, so a latest lane without an artifact (UNKNOWN) or a lane that could not finish (ERROR) is read as FAIL. The common lane mechanism (CHG78, on main) reads `<lane>=<result>/<OUTCOME>` and the judge asks that a lane which exports its outcome is passed with it.

**Target:** each lane exports its own outcome and the aggregate passes it.
- Each lane job declares `outputs.outcome` from the step that decides, and that step writes `outcome=<PASS|FAIL|UNKNOWN|ERROR>` to `$GITHUB_OUTPUT` **before** it exits non-zero.
- The `latest` lane without a `dist-tag` writes UNKNOWN; its installed self test exiting 0, 1, 2 or other writes PASS, FAIL, UNKNOWN or ERROR. The `proto` lane writes the outcome it already derives from its test summary (PASS, FAIL, UNKNOWN or ERROR).
- The aggregate's last step calls `derive-verdict.sh --binding "$BINDING" proto=<result>/<outcome of proto> latest=<result>/<outcome of latest>`, each lane tied to its own expression. Consequently a bound lane that finished UNKNOWN or ERROR gives the aggregate UNKNOWN, a lane that finished FAIL gives FAIL, and a lane that was cancelled or did not report gives UNKNOWN.
