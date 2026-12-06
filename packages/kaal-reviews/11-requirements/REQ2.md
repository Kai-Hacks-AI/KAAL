---
id: REQ2
guid: 99117c45-7356-4249-98b5-19face31ca2f
---

A run covers every target row of the package (intent, REQ and NFR guids) in arms P, A and B. Arm P is the package's own Cases and starts no agent. Arms A and B each start one fresh agent per row with the frozen task. Every cell is recorded with arm, row guid, agent, model, runtime and Skill digest (null where the arm has none). A row that no arm could attempt is recorded as a cell with outcome UNKNOWN, never left out.

**Verified by:** A fixture package with three rows and a fixture agent runtime yields nine cells; the P cells carry no agent; a row whose task is missing is a cell with UNKNOWN.
