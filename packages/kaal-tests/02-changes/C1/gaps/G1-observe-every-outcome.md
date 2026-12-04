# G1 - observe every outcome

**Serves:** REQ1

**Current (main):** `run` hands Node's output and exit status through. Load failure, crash, empty file and early exit are not distinguished from an ordinary failure.

**Target:** Each outcome is observed and reported (completeness and test outcomes apart, see G3): pass, fail, skip, todo, load failure, crash, empty file, early exit.

**RED Case (turns GREEN when closed):** One fixture per outcome expects its observation. RED until the observer exists.

**Case lives in:** `11-requirements/test-cases/` (tests the target, outlives the Change)

**Blocked by:** none
