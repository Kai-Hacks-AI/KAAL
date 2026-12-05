---
id: REQ3
guid: c3afe7d9-9f6a-4b09-94a1-12d5b003afad
---

A rehearsal run (`rehearsals/RH<n>/runs/<run>/run.json`) names the definition it ran in a `definition` field, and that definition exists in the package. A run without it, or pointing at nothing, is RED. LEARNS checks the pointer only; what a definition contains is GUIDES' standard.

**Verified by:** L3 on a run that points at an existing definition (GREEN), a run without the field and a run pointing at nothing (RED).
