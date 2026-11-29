# C54 gap

| Gap | Target artefact | Baseline | Gap |
| --- | --- | --- | --- |
| engineering/G144 | F113 | CTL2 fails all six packages of the Owner's order and kaal-engineering itself; its findings say only that a folder is not in the layout, never where it goes; the reference has no rule for code shipped from the package root, for `lib`, `bin`, `payload`, `templates`, `docs`, `test`, `plan`, for root tooling files, or for the old folder names; files outside a package reach into it by path (controls 76, core 14, foundation 11, guard 8, hosting 4, testing 4) | an owner migrating a package must guess every placement and learns what broke only when something else fails |
