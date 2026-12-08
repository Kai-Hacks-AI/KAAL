# ACT - GUIDES CHG10, the Cases' conformance helper works with either SHARES

This retrospective closes CHG10 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4467](https://github.com/Kai-Hacks-AI/KAAL/pull/4467) and the DO [#4475](https://github.com/Kai-Hacks-AI/KAAL/pull/4475), both on the CHG10 collector. Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases, not in this file.

## Liked

The Change is one function in one test helper. The Owner's rule to not break main became an order of promotions instead of a joint one, and the CPO's single request, a negative Case where `verify result` returns a genuine FAIL, made the one risk of a fallback (hiding a FAIL behind an older PASS) explicit acceptance evidence.

## Learned

Main's GUIDES never called `kaal-shares check` at runtime: only the Cases' helper did, so the bridge belongs on GUIDES' side and SHARES needs no alias. The CI job installs the base commit's SHARES over the bundled pin, which is why the helper has to work with either SHARES before SHARES CHG4 promotes. A SHARES stand-in that logs each question shows which one was asked, so "the fallback is not invoked" is a fact, not a belief.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Behaviour against the candidate SHARES (CHG4 head) rather than stand-ins and the bundled copy | UNKNOWN | The compatibility run at the promotion head, as promotion evidence. |
| The fallback to `check` is still in the helper | UNKNOWN | GUIDES CHG6 removes it once SHARES CHG4 is on main; SHARES removes `check` after that. |
| The three block Cases (CHG3 BLK1, CHG4 BLK1) | UNKNOWN | A complete Observer report bound to a commit on main; judged at promotion. |

## Longed For

Promotion of this collector to main first, then SHARES CHG4 on its own, then GUIDES CHG6 (a narrow PLAN amendment drops "promoted together") and the removal of `check`.
