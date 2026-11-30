# C57 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G147 | F116, F231, F232, F233 | the lane (`test/lane.mjs`, `judge-lane.mjs`, `changes-of.mjs`) and the register `test/plan-register.json` sit in the controls package and import `kaal-testing`, its one dev dependency; on main the package suite is 134 GREEN, 0 RED, register empty | the package cannot stop depending on Testing (controls/C220) until the lane runs somewhere else, and nothing in Engineering's lane runs the package's Cases or judges a PLAN's observed RED |
