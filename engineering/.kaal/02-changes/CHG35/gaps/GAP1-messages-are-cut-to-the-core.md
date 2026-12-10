---
id: GAP1
guid: 035e51a7-78cc-42cf-8ee2-6ca968b845d5
---

# GAP1 - workflow logs print long comments and bare exit codes

**Current (main):** `run:` blocks carry comment lines that the log prints; a failure ends in "exit code 1".

**Target:** a message has one line, verdict first, reasons in brackets; touching a workflow triggers "validate <workflow> against Workflow Standard"; no sweep.

A declaration only: no status and no Case pointer.
