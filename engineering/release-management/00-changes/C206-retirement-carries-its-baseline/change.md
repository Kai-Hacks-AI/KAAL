# release/C206: a retirement WIRE carries the shrink of its own ratchet baseline entry

## Reason
release/C205 (CPO approved) retires the legacy `pull_request_target` admission of check 3, and four more legacy workflows follow. `verify Triggers` (release/CTL20) is a ratchet: an installed workflow that leaves and its baseline entry must leave in **one change** (shown in C205: file alone FAIL, entry alone FAIL, together PASS). A WIRE may touch only wirable delivery paths, and the delivery check refuses a delivery path next to a solution path. So no pull request can carry both, and a retirement cannot be enqueued. The CPO accepted in principle that a retirement WIRE carries its own baseline shrink. This Change makes that one exception, narrowly, and nothing wider.

## The contract
- **Companions are declared, not assumed.** The delivery declaration (release/A67, `delivery-locations.json`) gains `companions`: a closed list of `{ path, shape }`. Exactly two, both of CTL20: its `baseline.json` (`shape: baseline-list`) and its `history.jsonl` (`shape: history-line`). `parseLocations` validates the list (safe repository paths, a known shape, no path twice, none under a wirable root) and returns it; a declaration without `companions` has none.
- **The install judge accepts a removal's companions, and only these.** When a `remove` pair (release/C204) names a target that the baseline on main lists, the pull request must also change both companions, and each must be exactly right: the baseline is the baseline on main with that one path taken out and nothing else; the history is the history on main with exactly one line appended, a JSON line whose `removed` is `[target]` and whose `from` and `to` are the old and new counts. A companion changed with no removal that explains it, a baseline that loses or gains any other entry, a history that is rewritten or gains a different line, and a missing companion are all wrong. A removal of a target the baseline does not list carries no companion, and none may change. Every other rule of the judge stays.
- **The delivery check lets a declared companion travel with delivery.** `deliveryMixed` does not count a declared companion as a solution path. It stays a path rule: it cannot tell a right shrink from a wrong edit, which is the install judge's work and, independently, the ratchet's (a baseline that grows fails `verify Triggers` against the base). The check is still detective today; this keeps it right when it is flipped (release/C203).
- **What does not widen.** No other file is a companion. No WIRE may change a baseline entry it does not retire. Copy and move are judged as before. No ruleset, flag or workflow changes.

## The exception cannot widen (CPO note on the PLAN)
- **One removal, one pair of companions.** A WIRE that carries companions has exactly one `remove` pair. Two or more removals in one WIRE, even each listed in the baseline, are refused with companions; a WIRE of several removals is several WIREs. This keeps the shrink exactly one entry and the history line exactly one line.
- **No ambiguity about what a companion is.** A companion is the exact path of a declared entry. A path that appears twice in the changed files, a baseline that lists the target twice, a baseline or history that cannot be parsed, a declared shape that is not recognised, and two companions of the same shape are all refused, never guessed at.
- **A companion is never a delivery target.** A companion path is never a `remove`, `copy` or `move` target, so the exception cannot be used to install or delete anything through it.

## Cases (executable drafts, RED today; the DO renames them to `.test.mjs` unchanged)
- T1809: the install judge: a removal with both companions right is accepted; refused with the baseline losing another entry, the baseline gaining one, a companion missing (baseline or history), the history rewritten, the history line naming another target, a companion changed with no removal, and a removal of an unlisted target with a companion changed. Red: the judge does not read companions.
- T1812 (added by this amendment): the single removal with its exact companions is accepted; two removals each listed in the baseline are refused together with companions; a changed path that appears twice, a baseline that lists the target twice, an unparsable baseline, an unparsable history and a companion that is also named as a copy target are each refused. Red: the judge does not read companions.
- T1810: `deliveryMixed` with a declaration that lists companions: delivery plus the two companions gives no violation; delivery plus a companion plus a solution path still reports the solution path; the two companions alone report nothing. Red: it reports the companions.
- T1811: the declaration holds exactly the two CTL20 files as companions, and `parseLocations` returns them and refuses a malformed or duplicate entry, a companion under a wirable root and an unknown shape. Red: the declaration has none and the parser ignores the field.

## DO
The `companions` list in the declaration and its parser; the companion rule in `wire-judge.mjs`; the companion rule in `deliveryMixed`; the three Cases renamed. Nothing else.

## Not in this Change
No WIRE, no removal, no baseline change, no flag. The retirement it serves is C205 and its WIRE, on the Owner's go already given for check 3; the four later retirements each need their own go.

## Design: split and overlap
Split from C204 (the removal kind, on main) and C205 (the retirement) on purpose. It builds on C204 and C205 only in order: C204 first, then this, then the WIRE of C205.

## Checked
Each draft fails on main today and passes against a throwaway copy of the rule (not committed). T1809 also needs the `remove` kind of C204, so its throwaway carried that too, and the DO of this Change is cut after the DO of C204 is on main.
