---
id: BL1
guid: b0330a9b-eb52-415f-94e9-80d1e1d1d734
---

# Backlog: Antigravity eval 261207-01 findings for GUIDES

Parked, one item each. None is a requirement and no Change starts without the Owner's go. Source: the portfolio eval of main 2e6c7409 (N=1 per cell); GUIDES scored in the Skill arm for licence policy discovery.

- **Bin lives inside the Skill (High, shared with TESTS and PACKAGES).** The `kaal-guides` bin points at `skills/kaal-guides/scripts/kaal-guides.mjs`, which couples the command to the Skill; SHARES and BOOTS keep theirs in `dist/`. An install that drops the Skill breaks the command (the eval's package-only arm broke it). Whether LASER's `scripts/` holds entry points or only helper scripts, and where a command belongs, is a cross-capability decision with PACKAGES (Pack layout) and BOOTS (placement); GUIDES has no Change for it yet.
- **Tarball ships `skills/*/evals/` (Low).** Today's GUIDES `files` list does not include `evals/`; the finding is about SHARES. For GUIDES the Owner decision of 5 December stands: eval definitions ship, results do not (C2, REQ2). Recorded so the eval finding is not mistaken for a defect there.
- **SHARES CLI drift on main (Medium).** `kaal-guides` on main predates the SHARES contract (no result line, errors with exit 2, no help). Addressed by CHG3 (PLAN, DO and ACT on its collector); main shows the drift until the collector is promoted.
