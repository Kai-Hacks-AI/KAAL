# release/C203: the controls of checks 1 and 2 declare preventive at the stations their checks are judged at

## Reason
Swap 4 (`Promotion Source`) is prepared by release/C201 (the entries adopt the flag) and release/C202 (the records of CTL40 and CTL41 declare `preventive`). Swaps 2 and 1 need the same two things, so each reaches readiness on its own. This Change is the declaration half for both, as one small reviewed Change, so no swap WIRE carries anything but the swap.

- Check 2 (`Branching`): CTL37 freshness, CTL38 synchronization, CTL39 auto-merge method.
- Check 1 (`Change Isolation`): CTL42 github alone, CTL23 delivery.

Their entries already adopt the flag (release/C201: the seven judge steps carry `KAAL_FLAGS` and `KAAL_CONTROL_RECORD`). Their records declare no station, so an adopting entry asks for `detective` and `adoption-ready` names five gaps per station.

## The contract
- **Five records gain one line each.** `CTL37.md`, `CTL38.md`, `CTL39.md` and `CTL42.md` declare `stations: [Collecting:preventive, Hotfixing:preventive, Promoting:preventive, Wiring:preventive]`; `CTL23.md` declares the same four stations as `detective` (see the amendment below): the four stations a target can have (`stationOf`, release/C201), the check running on every pull request. Nothing else of a record changes: id, title, description, type, status, has, evidence and body stay as they are.
- **A declaration is intent, not enforcement.** The flag of the controls instance decides whether the intent applies. A job that has not adopted the flag behaves as it does today, which is every installed workflow until its swap WIRE. This Change flips no flag, writes no flag file and installs nothing.
- **Check 3 has no record here.** Admission is not a control and has no flag (release/C157).
- **Release owns the declaration, the Owner owns the entries and the flip.** The flags of these five controls at the four places are Controls' change to `flags.json`, on the Owner's go (`advisory`, then `on`). Neither is part of this Change.

## Migration of the carried Case T1802
release/T1802 (release/C202, on its collector) asserts that CTL23, CTL37, CTL38, CTL39 and CTL42 declare no station. That pins a temporary delivery state ("not yet"), not enduring behavior, and this Change ends that state by design. So it is not rewritten into another state pin. The migration, in order:
1. **Acceptance versus permanent.** T1800, T1803 and T1804 are change-specific acceptance evidence: they show the declarations of this delivery are in place. T1805 is the permanent Case: how the real entries behave under each flag value at each station (advisory reports, on blocks, satisfied passes, no flag file fails closed). T1802 is neither; it is a guard that exists only until the declarations land.
2. **Retire T1802 in the DO of this Change**, after C202 is on main and the collector of C203 is synced with it. The DO deletes the Case file and says so in its description. Nothing else of C202 changes. The PLAN is the record of that retirement, so it is reviewed here, not found in the DO.
3. **Nothing is left unguarded.** What T1802 protected (no declaration before its own swap) is protected for the future by the order of the Owner's gos and by `adoption-ready`, which names every record that declares no `preventive` where an entry adopts the flag. No new commit-level control is assumed active or added.

## Cases (executable, RED on this collector)
The files are in this folder as `T1803.red.mjs`, `T1804.red.mjs` and `T1805.red.mjs` (executable drafts, as in hosting/C211: the `.red.mjs` name keeps them out of the engineering run, which lists `T<n>.test.mjs`). They are the PLAN's Cases, not a description for the DO, and the DO renames them to `.test.mjs` unchanged. Each fails today for the stated reason and passes against a throwaway copy of the five records with the declaration line (checked, not committed).
- T1803 (acceptance): CTL37, CTL38, CTL39 are valid records to the controls finder with the stations list, declare `preventive` at exactly Collecting, Hotfixing, Promoting and Wiring (each in `STATIONS`), and keep id, type, status, evidence and the sentence that they gate nothing yet. Red: no station is declared.
- T1804 (acceptance, amended): the same for CTL42 (preventive) and CTL23 (detective). CTL23 keeps `type: detective` and its own evidence line, because only the station declaration changes here. Red: no station is declared.
- T1805 (permanent, amended: the preventive controls CTL37, CTL38, CTL39 and CTL42; CTL23 is T1814): with these records, the real entries of checks 1 and 2 at every station (the fixture of release/C201): flag `advisory` reports a violation and exits 0, `on` blocks with exit 1, satisfied facts exit 0, and an adopted entry with no flag file exits 1 and runs nothing. Red: the entries ask `detective`, so `on` does not block.
- T1814 (added by the amendment, permanent): a control whose record declares `detective` at a station is ready under an advisory or an on flag, and is a gap when its record declares no station, its flag entry or file is missing, or its flag is stopped; a preventive station that is not on stays a gap beside it. Its real entry (CTL23, the fixture of release/C201) at every station reports a violation and exits 0 under `advisory` and under `on`, and passes satisfied facts. Red: `adoption-ready` names every detective declaration "the record declares no preventive".
Ids are by hand; on a clash the newer change renumbers.

## Amendment: CTL23 is detective
The Owner settled that check 1's delivery rule (CTL23) stays detective: it reveals, and gates nothing. The first PLAN declared it `preventive`, which would make it a different control with the same check, and made `adoption-ready` unable to ready it. The amendment:
- **CTL23 declares `detective` at the four stations** (`stations: [Collecting:detective, Hotfixing:detective, Promoting:detective, Wiring:detective]`), as intent, beside its unchanged `type: detective`. Its flag stays `advisory`; the library's answer for a detective control is a report, never a block, under any flag value (T1814 shows it).
- **`adoption-ready` (`05-src/lib/adoption-ready.mjs`) readies a detective declaration.** For a control whose record declares `detective` at a station, the entry must still resolve (a recognised flag that is not stopped); the flag need not be `on`, because nothing is enforced. A record that declares no station, a missing flag, a stopped flag and a preventive station whose flag is not `on` stay gaps, named as before. The rule for preventive declarations (T1798) does not change.
- **T1804 and T1805 are amended in this PLAN** (CTL23 expects `detective`; the permanent behavior Case leaves CTL23 to T1814). The DO renames them unchanged.
- Nothing else widens: no flag file, flag value, entry or workflow changes; the swap 1 flip and WIRE stay the Owner's separate gos.

## Amendment 2: the carried Case T1181
release/T1181 (CTL23's own Case) pins `CTL23.md` byte for byte to its draft in release/C101. That is a pin of the record text, and this Change adds one line to that record by design, so the Case cannot stay as it is. It was missed in the PLAN and found by `Engineering` on the DO. Its migration, in order:
1. **The behavior stays.** The finder still lists CTL23 as a detective control that has release/I53, titled `verify Delivery`; nothing of that changes.
2. **The pin follows the declaration.** The amended Case asserts that the record equals its draft plus the one `stations:` line of this Change, in front of `evidence:`. It is in this folder as `T1181.red.mjs`, an executable draft that fails today (the record has no stations line) and passes against the record of the DO (checked, not committed).
3. **The DO replaces `T1181.test.mjs` with that draft, unchanged**, in the same folder as before (`04-controls/CTL23-verify-delivery/`), keeping the id release/T1181. The draft is the Case; the DO moves it.
4. The C101 draft itself is a historical record and is not edited. T1186 and the other Cases of CTL23 do not read the record text and are not touched. The checks of the other four records pin no record text.

## DO
The one line in each of the five records (CTL23's is `detective`), the detective rule in `adoption-ready.mjs`, the retirement of T1802 as above, and the replacement of `T1181.test.mjs` by its amended draft. The four Cases are already in the PLAN as drafts (and T1181 as the amended Case of CTL23); the DO renames them to `.test.mjs`, unchanged. Nothing else.

## After it
ACT, PROMOTION. Then, on the Owner's separate go and in this order, per check: the instance's flags (`advisory`, then `on`) and the swap WIRE, after `adoption-ready` for `branching-plain.yml` (swap 2) or `change-isolation-plain.yml` (swap 1) is clean on main.

## Not in this Change
No WIRE, flag entry, flip, ruleset change or swap. No change to a judgment, an entry, a workflow or a trigger. No change to CTL40 or CTL41.

## Design: split and overlap
Split: none. Five records and one rule, the same rule as C202. It overlaps C202 only in T1802, named above.
