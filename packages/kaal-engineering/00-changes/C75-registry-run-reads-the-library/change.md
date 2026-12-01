# C75 change

## What is built (in the DO)

One line in `packages/kaal-engineering/13-source/controls/registry-run.mjs`: the import becomes `../../../kaal-controls/skills/kaal-controls/scripts/lib/registry.mjs`. `registryAt` is the same function (the shim re-exports it); the third argument the file passes is ignored by it today and stays as it is. The output is unchanged. Its existing Cases stay GREEN and none is edited.

## One new Case

T2033 (F273), RED in this PLAN (`.red.mjs`): `registry-run.mjs` imports `registryAt` from `lib/registry.mjs` and names no import path ending in `scripts/registry.mjs`. RED today.

## Not here

No other git move (engineering/C70 to C74 do those), no Controls change (Controls' C261 deletes the shim after this lands), no WIRE, workflow, ruleset or flag.
