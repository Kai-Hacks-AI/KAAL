# C75 do

- `13-source/controls/registry-run.mjs`: the import of `registryAt` now points at `kaal-controls/skills/kaal-controls/scripts/lib/registry.mjs`, the pure library the shim re-exports. Nothing else in the file changed.
- T2033 renamed `.red.mjs` to `.test.mjs`: GREEN (was RED on the shim import).
- Behaviour unchanged, shown against the old file on the same ref (`origin/main`): the outputs of the old and the new `registry-run.mjs` are byte-identical for `Developing` (no controls), `Collecting` and `Promoting` (8 controls each).
- Existing Cases: T1896 (F250, the callers name the stations) GREEN; `packages/kaal-engineering/test/cases.test.mjs` 90 pass, 0 fail; placement lane 147 GREEN.
- The shim is not touched here. Controls' C261 deletes it; `registry-run.mjs` was its last caller in Engineering.
