# ACT - GUIDES CHG18, RH1's UNKNOWN is "not run under this definition"

This retrospective closes CHG18 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4885](https://github.com/Kai-Hacks-AI/KAAL/pull/4885) and the DO [#4886](https://github.com/Kai-Hacks-AI/KAAL/pull/4886), on the eval-escalation collector. It changed no product code. Nothing is run, wired or published.

## Liked

The CPO's rule, SYNC first and Change second, kept the SYNC clean: main's content went in untouched, the failure evidence was read from the Observer report (six non-GREEN Cases named, none waived), and the reconciliation came afterwards as a reviewed Change. After the RH1 re-apply (#4884) and this DO, `verify kaal-guides` has no RED: 46 GREEN and the 3 UNKNOWN by design (TC46, TC47, TC55).

## Learned

1. **A run on main can make a requirement's Cases obsolete.** Run 261210-01 reached main after the collector was cut, so TC63 and TC64 ("only `RUN_MISSING`") were true on the collector and false after the SYNC. Their expectation was out of date, not the product. REQ15 now states the UNKNOWN as the standard does (`RUN_MISSING`, or `RUN_DEFINITION_CHANGED` for a run made under another definition or before runs carried theirs).
2. **A Case that records existing behaviour is not RED.** The first PLAN called TC71 RED, which the CPO corrected: TC71 characterises behaviour the DO does not change; the RED Cases were the obsolete ones. A PLAN has to say which Case is RED and which only records the truth.
3. **A reconciled Case must still reject what it should.** TC64 first only rejected FAIL, which would have accepted any other word; the CPO's correction makes it accept exactly PASS with no diagnostics, or UNKNOWN with only the two permitted codes. It keeps holding once a four-arm run exists.
4. **Retiring a change Case keeps its record.** TC63 is gone with its guid in `02-changes/CHG18/retired.md`; what it checked (the files, the subject, the pinned artifact, no evaluator or model) lives in TC64.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| RH1 passes under its current definition | not run | a four-arm run by the evaluator the Owner chooses, with the work folders kept and RH1 re-pinned to the rc.0 artifact |
| TC46, TC47, TC55 | UNKNOWN by design | their blocks' supplied evidence; whether a block Case may stay red once its block is met is Kai's parked question |

## Longed For

The promotion of the CHG17 collector (CHG17 and CHG18 together), with the Owner's approval, then the Owner's choice of evaluator and go for the four-arm RH1 run; the rc.0 release record (CHG15) and publication stay with the Owner.
