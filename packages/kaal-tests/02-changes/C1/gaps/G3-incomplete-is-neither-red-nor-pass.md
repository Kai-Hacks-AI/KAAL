# G3 - incomplete is neither red nor pass

**Serves:** REQ3

**Current (main):** A file that does not load exits non-zero like a failed test. Nothing says the run is incomplete.

**Target:** An incomplete run reports `complete: false`, no RED and no invented test.

**RED Case (turns GREEN when closed):** Fixtures: load failure, crash, empty and early exit report `complete: false`, RED 0.

**Blocked by:** none
