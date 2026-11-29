# release/C204: the install judge of a WIRE accepts the removal of a declared target

## Reason
The Owner has given the go to retire the legacy `pull_request_target` admission job of check 3 (`merge-group-admission.yml`). Retirement of an installed workflow means its file leaves `.github/workflows`. The install judge (`wire-judge.mjs`, release/F22) knows two kinds of install only: a copy (target equals a source on main) and a move (target has a declared preimage hash). A file that is deleted is neither, so a WIRE that removes one is judged wrong, and the retirement cannot be wired. This Change gives the judge the third kind and nothing else.

## The contract
- **A pair of kind `remove`** declares `{ kind: 'remove', target, sha256 }`: the file at `target` is to be deleted, and `sha256` is the hash of the content it has on main.
- **A removal is right** when all hold: the target is under a wirable delivery location (release/A67, as for the other kinds); the preimage of the target on main exists and its hash equals the declared `sha256` (the right file is removed, not another with that name); the target is absent after the change (`removed: true`, no text); and **no source of the target remains on main** (`onMain(source)` is false), so the retirement of the source landed first and a live source is never left without its install.
- **Everything else stays as it is.** A copy and a move are judged exactly as before. A changed file that no pair declares, a declared target that did not change, a removal outside a wirable location, and a file present where a removal was declared are all wrong. The judge still installs nothing and removes nothing.
- **The callers.** The DO finds every place that builds `pairs` and `changed` from a pull request (the WIRE PR chapters and the install workflow) and gives each the removal, so a removed file reaches the judge as `{ path, removed: true }`. It adds no path that reads or writes anything else.

## Cases
T1806 is an executable draft in this folder (`T1806.red.mjs`, as in hosting/C211; the `.red.mjs` name keeps it out of the engineering run, and the DO renames it to `.test.mjs` unchanged). It is RED today because the judge answers false for a pair of kind `remove`, and it passes against a throwaway judge with the rule (checked, not committed).
- T1806: a removal with the right preimage hash, no source on main and the file absent is accepted; it is refused with the wrong hash, with the source still on main, with the file still present, with an undeclared extra change, outside a wirable location, and when the declared target did not change; and a copy and a move are judged as in release/T282.

## DO
The `remove` kind in `wire-judge.mjs`, its callers, T1806 renamed. Nothing else.

## Not in this Change
No WIRE and no removal of any file. No change to a copy, a move, a delivery location or a ruleset. The retirement it serves is release/C205.

## Design: split and overlap
Split from release/C205 on purpose: the judge's rule is one concept, the retirement is another and may need other retirements later. No overlap but the order: C204 on main before the WIRE of C205.
