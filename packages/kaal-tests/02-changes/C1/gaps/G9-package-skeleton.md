# G9 - package skeleton

**Serves:** Intent

**Current (main):** Flat tree: `skills/`, `test/`, JavaScript (`kaal-tests.mjs`) and `test/consumer.test.mjs`. No `13-source`, no `dist`.

**Target:** The skeleton in plan.md: solution folders, `13-source` in TypeScript (the existing `kaal-tests.mjs` converted during the move, Cases as `.test.ts`), `20-learnings`, `dist` built as compiled `.js`. `consumer.test.mjs` is retired from kaal-tests: pack, install, init and run is a PACKAGES requirement.

**RED Case (turns GREEN when closed):** A built `dist` holds exactly the shipped content of `13-source`, compiled `.js` only. A unit test finds no non-erasable TypeScript syntax in the source or the Cases (NFR6).

**Case lives in:** `dist` holds exactly the shipped content of `13-source`: `13-source/unit-tests/` (tests the target). That the flat `skills/` plus `test/` shape is gone from the package root tests only the move: it lives in this Change and ceases when the Change is done.

**Blocked by:** B1, B2
