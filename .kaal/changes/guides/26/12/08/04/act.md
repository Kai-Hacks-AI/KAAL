# ACT - GUIDES CHG10, the Cases' conformance helper works with either SHARES

This retrospective closes CHG10 of `@kaihacksai/kaal-guides@0.0.1-rc.0`: the PLAN [#4467](https://github.com/Kai-Hacks-AI/KAAL/pull/4467) and the DO [#4475](https://github.com/Kai-Hacks-AI/KAAL/pull/4475), both on the CHG10 collector. Nothing is published and nothing is claimed about main before the promotion. Evidence stays in the Cases, not in this file.

## Liked

The Change is one function in one test helper. The Owner's rule to not break main became an order of promotions instead of a joint one, and the CPO's single request, a negative Case where `verify result` returns a genuine FAIL, made the one risk of a fallback (hiding a FAIL behind an older PASS) explicit acceptance evidence.

## Learned

Main's GUIDES never called `kaal-shares check` at runtime: only the Cases' helper did, so the bridge belongs on GUIDES' side and SHARES needs no alias. The CI job installs the base commit's SHARES over the bundled pin, which is why the helper has to work with either SHARES before SHARES CHG4 promotes. A SHARES stand-in that logs each question shows which one was asked, so "the fallback is not invoked" is a fact, not a belief.

## Lacked

| Observation | Outcome | Evidence still needed |
| --- | --- | --- |
| Behaviour against the candidate SHARES CHG4 | Observed on candidate 5e87a0ee (SHARES ACT #4352, built by Pick), with the CHG10 collector at b6efdd55: 23 tests, 21 pass, 0 fail, 2 todo; the helper gets PASS for a conforming result and keeps a genuine FAIL (exit mismatch), and the candidate answers `check` as an unknown command. Run on 8 December 18:01 with the Owner's go; the note is attached in the project thread and commented on this ACT's PR #4476. | The same run at the exact promotion head of SHARES CHG4 and of this collector remains an obligation of the promotion; evidence from an earlier head does not carry over. |
| The fallback to `check` is still in the helper | UNKNOWN | SHARES CHG4 already removes `check`, so against it the fallback is never taken; GUIDES CHG6 deletes the dead fallback once SHARES CHG4 is on main. |
| The three block Cases (CHG3 BLK1, CHG4 BLK1) | UNKNOWN | A complete Observer report bound to a commit on main; judged at promotion. |

## Longed For

Promotion of this collector to main first, then SHARES CHG4 on its own (which removes `check`), then GUIDES CHG6 (a narrow PLAN amendment drops "promoted together") and the deletion of the fallback.
