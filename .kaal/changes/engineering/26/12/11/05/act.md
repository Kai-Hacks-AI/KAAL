# ACT - Engineering CHG50: the hosts Case finds planned-check.sh at its new home

This retrospective covers [CHG50](../../../../../../../engineering/.kaal/02-changes/CHG50/plan.md): PLAN [#4952](https://github.com/Kai-Hacks-AI/KAAL/pull/4952), amendment 1 [#4954](https://github.com/Kai-Hacks-AI/KAAL/pull/4954) and DO [#4960](https://github.com/Kai-Hacks-AI/KAAL/pull/4960). CHG46 moved `planned-check.sh` to `engineering/13-source/github/scripts/`, but `engineering/13-source/github/workflows/kaal-hosts.case.test.ts` still read it beside itself and failed on main (4 of 5, ENOENT). Its two reads now use `../scripts/planned-check.sh`: the file passes 5 of 5, and TC641 is GREEN (RED before, because two reads did not resolve). No workflow, WIRE, ruleset or variable was touched.

## Liked

- The finding rule worked: the failing Case was named at once, with its cause, and got its own small Change instead of riding inside an unrelated DO.
- TC641 reads the Case files as data and checks every `new URL('<x>.sh', dir)` against the disk, so a moved script cannot hide behind a Case again.

## Learned

- The Owner's invariant (12-11): Current is main, Target is the branch, a Change is its Change folder. Change Cases verify the declared delta and retire at closure; permanent Cases verify conformance independently. A comparison for a move or a rename has to cover the full affected permanent scope, not only the Change Cases.
- That is what CHG46 missed: its before/after comparison covered the 40 files under `02-changes` and not the Cases beside the moved sources, so one permanent Case regressed unseen. Afterwards all Cases under `engineering/13-source` were checked; only this one had regressed.
- A path-level mistake in a new Case (TC641 first resolved one level short, giving a RED for the wrong reason) is only caught by reading why a Case fails; amendment 1 corrected it.

## Lacked

- Nothing enforces the scope rule: a move can still pass its own Change Cases while a permanent Case regresses. A moving Change has to run the permanent Cases of every affected folder before and after, and say so in its DO.

## Longed For

Promotion of this Change to main, which belongs to Promoting. After that the CHG46 and CHG50 pair is complete on main.

## Closed

The Change is closed on its collector `kaal/engineering/hosts-case-path`. Nothing is claimed about `main` before the promotion.
