# G13 - report the untested and the dangling

**Serves:** REQ8

**Current (main):** Nothing reports a target without a Case or a link to nothing.

**Target:** Targets with no Case and dangling guids are reported as facts, never as a failure verdict.

**RED Case (turns GREEN when closed):** T9: an unverified target and a dangling guid are each reported, with no `met` field.

**Case lives in:** `11-requirements/test-cases/` (tests the target)

**Blocked by:** none
