# release/C208: a declared companion is not outside .github for the isolation rule

## Reason
release/C206 let a retirement WIRE carry the shrink of its own ratchet baseline (the two declared CTL20 companions). It exempted them from the delivery rule (`deliveryMixed`) only. The first retirement WIRE with companions (check 3, #3196) FAILED Change Isolation on rule 1, ".github travels alone": `baseline.json` and `history.jsonl` are "outside .github/". So no retirement WIRE can pass, including the C173 WIRE. This Change closes that gap, narrowly, and nothing wider. Retro of C206 gets the line: the exception was read in one rule of two.

## The contract
- **Rule 1 treats a declared companion as inside the WIRE.** In `check()`, a path that is the exact path of a companion declared in the delivery declaration (release/A67) is not reported as "outside .github/". Nothing else changes in rule 1.
- **Only declared companions.** The set is read from the same declaration as `deliveryMixed` (same reader, same list). A path that is not a declared companion is still reported. An undeclared sibling file in the same folder is still reported.
- **Fail closed.** If the declaration or its reader cannot be reached (the lone-copy wrapper case), there are no companions and rule 1 is unchanged: companions are reported as before.
- **Not a ledger.** The transition ledger, its carried entry and its attestation are untouched. Rule 1 still applies to a change with no `.github` path exactly as before.
- **What does not widen.** The install judge (C206) still judges that a companion is exactly the shrink of one removal; the ratchet (CTL20) still fails a baseline that grows. This Change only stops rule 1 from rejecting what those two judge.

## Cases (executable drafts, RED today; the DO renames them to `.test.mjs` unchanged)
- T1815: `check()` with a declaration that lists the two companions: `.github/workflows/old.yml` plus both companions gives no violation; plus a solution path still reports exactly that path; an undeclared file next to the companions is reported; with no declaration reachable the companions are reported. Red: rule 1 reports the companions.
- T1816: with the real declaration on main, a change of one `.github/workflows` file plus the two CTL20 companion paths passes `check()`, and a change of `.github` plus `engineering/x.md` fails. Red: the first fails today (the shape of #3196).

## DO
`check()` reads the declared companions and skips them in rule 1; the two Cases renamed. Nothing else. No workflow, flag, ruleset or declaration change.

## Not in this Change
No WIRE. #3196 is withdrawn and re-raised byte-equal once this is on main.

## Design: split and overlap
Split from C206 (the exception, on main) as a follow-up of one rule.
