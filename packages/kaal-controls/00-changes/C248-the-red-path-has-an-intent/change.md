# C248 change

## What is built (in the DO)

1. `01-intent/I64-a-red-is-judged-through-lists/I64.md`, id `controls/I64`: why a red result is read through lists and not by the runner. It states the four verdicts (a listed red is green, a listed green is stale red, an unlisted red is red, a Case that did not run is UNKNOWN), that Controls owns the format `kaal-controls/red-list@1`, and that a list grows only in a PLAN.
2. `controls/I36` and `controls/I53` each name `controls/I64` and no longer say the register lives in Engineering's placement.

One requirement, F259, and three Cases (T1986, T1987, T1988), all RED in this PLAN, listed in the Change's `planned-red.json`, because none of the three holds on main.

## Migration dependency

The Change records its planned reds in `planned-red.json` (`kaal-change/planned-red@1`) only because the placement lane of engineering/C57 reads that file today. The agreed shared format is `kaal-controls/red-list@1` (controls/F260, controls/C249), of which the planned list is one kind. Moving the lane to read lists through red-list@1 is engineering/C65 and C68; when it lands, `planned-red.json` is converted to red-list@1 by the owner of that move, and this Change's register goes with it. This Change does not define or extend the planned-red@1 schema, and I64 states the why of red-list@1, not of planned-red@1.

## Not here

No lists, no lane change, no workflow, ruleset, WIRE or flag. No wording Case: the Cases test that the elements exist, point at each other and that the old placement claim is gone.
