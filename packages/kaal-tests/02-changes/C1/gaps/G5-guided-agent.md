# G5 - guided agent

**Serves:** REQ5

**Current (main):** The Skill is 14 lines and says to report the result shown.

**Target:** The Skill and `references/report.md` guide the agent to read the report, and never to take UNKNOWN or incomplete as a pass.

**RED Case (turns GREEN when closed):** An eval of the Skill, with and without it.

**Case lives in:** `11-requirements/test-cases/` (tests the target); its evidence is the eval runs of G10

**Blocked by:** B3, B4
