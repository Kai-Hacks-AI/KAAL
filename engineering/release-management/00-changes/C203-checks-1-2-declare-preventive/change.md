# release/C203: the controls of checks 1 and 2 declare preventive at the stations their checks are judged at

## Reason
Swap 4 (`Promotion Source`) is prepared by release/C201 (the entries adopt the flag) and release/C202 (the records of CTL40 and CTL41 declare `preventive`). Swaps 2 and 1 need the same two things, so each reaches readiness on its own. This Change is the declaration half for both, as one small reviewed Change, so no swap WIRE carries anything but the swap.

- Check 2 (`Branching`): CTL37 freshness, CTL38 synchronization, CTL39 auto-merge method.
- Check 1 (`Change Isolation`): CTL42 github alone, CTL23 delivery.

Their entries already adopt the flag (release/C201: the seven judge steps carry `KAAL_FLAGS` and `KAAL_CONTROL_RECORD`). Their records declare no station, so an adopting entry asks for `detective` and `adoption-ready` names five gaps per station.

## The contract
- **Five records gain one line each.** `CTL37.md`, `CTL38.md`, `CTL39.md`, `CTL42.md` and `CTL23.md` declare `stations: [Collecting:preventive, Hotfixing:preventive, Promoting:preventive, Wiring:preventive]`: the four stations a target can have (`stationOf`, release/C201), the check running on every pull request. Nothing else of a record changes: id, title, description, type, status, has, evidence and body stay as they are.
- **A declaration is intent, not enforcement.** The flag of the controls instance decides whether the intent applies. A job that has not adopted the flag behaves as it does today, which is every installed workflow until its swap WIRE. This Change flips no flag, writes no flag file and installs nothing.
- **Check 3 has no record here.** Admission is not a control and has no flag (release/C157).
- **Release owns the declaration, the Owner owns the entries and the flip.** The flags of these five controls at the four places are Controls' change to `flags.json`, on the Owner's go (`advisory`, then `on`). Neither is part of this Change.

## Amendment of a carried Case
release/T1802 (release/C202, on its collector) asserts that CTL23, CTL37, CTL38, CTL39 and CTL42 declare no station. That was true until their own swap; this Change is that swap's declaration, so the Case's expectation changes by design. The DO changes T1802 only once C202 is on main, and only as this PLAN says: T1802 is rewritten to assert that CTL23, CTL37, CTL38, CTL39 and CTL42 each hold exactly one `stations:` line, the one of T1803 and T1804. The carried expectation and its replacement are both named here, so the change is reviewed, not silent.

## Cases (parked red, ids by hand; on a clash the newer change renumbers)
- T1803: the records of CTL37, CTL38 and CTL39 are valid to the controls finder with the stations list, declare `preventive` at exactly Collecting, Hotfixing, Promoting and Wiring (each a member of `STATIONS`), and the rest of each record is unchanged.
- T1804: the same for CTL42 and CTL23.
- T1805: with these records, the real entries of checks 1 and 2 (the `fixture.mjs` of release/C201) at every station: flag `advisory` reports a violation and exits 0, flag `on` blocks with exit 1, satisfied facts exit 0, no flag file exits 1 (unknown decision), never 0; and no flag value or flag file is written by this Change.
All red until the DO.

## DO
The one line in each of the five records, the three Cases, the T1802 amendment above, nothing else.

## After it
ACT, PROMOTION. Then, on the Owner's separate go and in this order, per check: the instance's flags (`advisory`, then `on`) and the swap WIRE, after `adoption-ready` for `branching-plain.yml` (swap 2) or `change-isolation-plain.yml` (swap 1) is clean on main.

## Not in this Change
No WIRE, flag entry, flip, ruleset change or swap. No change to a judgment, an entry, a workflow or a trigger. No change to CTL40 or CTL41.

## Design: split and overlap
Split: none. Five records and one rule, the same rule as C202. It overlaps C202 only in T1802, named above.
