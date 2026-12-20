---
id: D1
guid: 3e28e758-b576-45b4-b1e0-75d72073e84d
affects: [5e0a19e5-6504-465a-8994-3b9291d03d45]
---

# D1 - the workflows of the capabilities do not follow the workflow standard

The workflow standard (STD1, `engineering/13-source/github/workflows/standard.md`) is not followed by the workflows of the capabilities: no capability has the shape of item 9 (its conf, its workflow, its rows), and the items that depend on it (2, 3, 4, 8, 11) fail for the capabilities that have a workflow. The judge of the standard reports it per capability in the artifact `workflow-judgement`.

The defect is the state of the capabilities, not of Engineering's own workflows, which follow the standard.
