# ACT - GUIDES CHG20, retire TC71

This retrospective closes CHG20: PLAN #4915 and DO #4920, both approved by the CPO. It changed no product code, ran no eval, chose no evaluator and wired nothing.

## Liked

- **One cause, one small Change.** TC71 was RED on main only because run 261211-01 made `verify eval RH1` read PASS, as intended. Retiring it as its own Change kept the signal clean: the CHG19 and CHG21 PLANs did not carry it, and the DO removed one file and added its record.
- **Coverage was proven, not assumed.** TC64 (UNKNOWN with only `RUN_MISSING` or `RUN_DEFINITION_CHANGED`, or PASS with no diagnostics) and TC66 (a pre-standard latest run reads UNKNOWN, never FAIL) were GREEN on the DO head, and the CI report read 45 GREEN, 0 RED and 3 UNKNOWN (TC46, TC47, TC55).
- **History is kept.** `retired.md` holds the Case guid and how to recover the file; the CHG18 PLAN and gap record stay.

## Learned

- **My own change Case was time-bound.** TC71 stated a state ("RH1 reads UNKNOWN") that a planned event (the first run under the definition) was bound to end. A change Case should state the delta it proves, not a snapshot of a state that a later Change in the same plan is meant to move. The RED appeared on main one merge after it could have been seen, because the run's PR was not checked against the change Cases of its own package before it merged.
- **A RED on main is found by the next PR, not by the one that caused it.** #4889 merged with `verify kaal-guides` already red by design, so the new RED hid behind the known UNKNOWNs until the next PR's report showed one RED.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| `verify kaal-guides` is clean on main | RED cleared only on the collector | the promotion of this collector to main |
| A change Case cannot outlive the state it describes | not enforced | a rule or a review check for time-bound change Cases (parked with the footprint-guard idea) |
| The by-design UNKNOWNs (TC46, TC47, TC55) | unchanged, not waived | the block Cases and the SHARES report (parked) |

## Longed For

Promotion of this collector to main, so that `verify kaal-guides` reads only the three known UNKNOWNs. Then CHG21 (the eval standard) and CHG19 (RH2).
