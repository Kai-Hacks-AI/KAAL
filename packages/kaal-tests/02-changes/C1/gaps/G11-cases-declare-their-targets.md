# G11 - cases declare their targets

**Serves:** REQ6

**Current (main):** A test file carries no id and no link to what it verifies.

**Target:** A Case declares its id and the guid of each target it verifies, in leading frontmatter the tracer reads without running it.

**RED Case (turns GREEN when closed):** T7: a fixture Case with frontmatter yields its id and `verifies` guids with no execution.

**Case lives in:** `11-requirements/test-cases/` (tests the target)

**Blocked by:** none
