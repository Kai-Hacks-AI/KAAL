---
id: GAP1
guid: 0c156f39-00bb-42e6-a7e5-3fdd076c5c36
targets: [dcae7d2e-5bb2-4db8-a2a5-0354f89f5941]
---

# GAP1 - the way of working needs no command

**Targets:** REQ19

**Current (main):** The kaal-tests Skill teaches one command, `run` and `verify`, and has no way of working for an executable such as a workflow step. A failing check does not point to a Skill.

**Target:** An agent that follows the kaal-tests Skill verifies an executable by running its real text with the environment faked, reads PASS, FAIL or UNKNOWN, and is pointed to the Skill by a failing check. The package has an AGENTS.md that points to the Skill.
