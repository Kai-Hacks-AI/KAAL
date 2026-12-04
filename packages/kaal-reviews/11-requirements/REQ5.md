---
id: REQ5
guid: a98a333a-3add-4808-901b-05aa8a20a739
---

The run has two stations. The **pr** station runs arms P, A and B and produces the report as review evidence. The **queue** station runs arm P only, is deterministic, and starts no agent; RED or UNKNOWN in arm P is reported for the Wirer to act on. Which station a run is in is recorded in the report.

**Verified by:** A fixture agent that writes a marker file when started: the pr station leaves the marker and has A and B cells; the queue station leaves no marker and has P cells only; two queue runs on one state give identical reports.
