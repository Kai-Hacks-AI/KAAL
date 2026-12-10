---
id: GAP1
guid: 035e51a7-78cc-42cf-8ee2-6ca968b845d5
---

# GAP1 - workflow logs print long comments and bare exit codes

**Current (main):** `run:` blocks carry comment lines that the log prints; a failure ends in "exit code 1".

**Target:** the standard states the short-message rule; a message follows it when it is seen and triggers work.

A declaration only: no status and no Case pointer.
