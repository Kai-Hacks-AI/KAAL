# GUIDES CHG10: compatibility run against the candidate SHARES CHG4

Go: Kai, 18:01 (relayed by the coordinator). Promotion evidence, not an approval.

- Candidate SHARES: `kaal/engineering/kaal-shares-chg4` at 5e87a0ee (ACT #4352), built by Pick from a clean worktree (`kaal-packages pick`, bin `skills/kaal-shares/scripts/cli.js`). It knows `verify result` and answers `check` as an unknown command (ERROR, USAGE).
- GUIDES: CHG10 collector `kaal/engineering/kaal-guides-shares-either-collector` at b6efdd55 (PLAN #4467, DO #4475 merged).
- Run: `KAAL_SHARES_BIN=<candidate> node --test` over the requirement and change Cases: 23 tests, 21 pass, 0 fail, 2 todo (the Observer-report block Cases, UNKNOWN by design). Against the bundled (check-only) SHARES the result is the same.
- Direct probe of the helper against the candidate: a PASS result with exit 0 gives PASS; the same result with exit 1 gives FAIL (EXIT_MISMATCH), a genuine FAIL, not hidden.

Not covered: the candidate at the final promotion head after any later SHARES change; repeat at that head.
