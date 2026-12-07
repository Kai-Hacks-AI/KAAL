---
id: BL1
guid: cc64c0a2-a34b-423f-a999-ca58cd464c42
---

# Backlog: Antigravity portfolio eval 261207-01 (TESTS findings)

Parked, one line each. None is a Change; each waits for Kai's go. Source: independent eval of main 2e6c7409, N=1 per cell, findings routed by the coordinator.

1. **Not a defect, by Owner decision (Kai, 2026-12-07):** the bin lives in `skills/kaal-tests/scripts/` because a Skill has its scripts; `dist/` is where Pick, Pack, Ship and Confirm prepare the pack, not where a Skill's scripts live. Closed; the packages-only bin breakage the eval saw is not a TESTS change.
2. **Medium:** `run` on a file with zero tests exits 0 while the Skill says UNKNOWN. Fixed by CHG10 (an empty file is UNKNOWN through SHARES); the finding was on main before CHG10 was promoted. Verify after promotion, then close.
3. **Medium:** `verify` silently ignores a Case whose frontmatter starts `/*\n---` instead of `/*---`. It should be UNKNOWN or a check-test-cases fact, never silence.
4. **Medium:** `check-test-cases` finds violations in all 9 packages (1 to 51 each), including `runs-another-case` in TESTS and PLANS. TESTS reports facts; fixing the Cases belongs to each package, and Engineering owns the gate.
5. **Medium:** SHARES CLI drift on main (help exit, misuse as plain stderr). CHG10 covers `run` and usage errors; `observe` stays the tracked exception until removed before stable `0.0.1`.
