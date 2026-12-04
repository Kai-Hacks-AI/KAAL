# G8 - deterministic and nothing invented

**Serves:** NFR4, NFR5

**Current (main):** Not applicable: no report.

**Target:** The same input gives the same report. A crash yields no test that was not observed.

**RED Case (turns GREEN when closed):** Two runs of one fixture give identical reports; the crash fixture has no extra test.

**Case lives in:** `11-requirements/test-cases/` (tests the target)

**Blocked by:** B5
