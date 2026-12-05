---
id: REQ3
guid: c3afe7d9-9f6a-4b09-94a1-12d5b003afad
---

A rehearsal run (`rehearsals/RH<n>/runs/<run>/run.json`) names the evaluated Skill definition it ran in `definition` and the digest of that file in `digest`. The check reports `run-without-definition`, `definition-unresolved` (the file is not in the package) or `definition-digest-mismatch` (the retained file is not the one that was evaluated). Which Skill state counts as the exact evaluated one, and how its digest is derived, is the standard of GUIDES and PACKAGES (version identity: SemVer plus content digest). LEARNS checks only that the pointer and the digest agree with the retained file.

**Met when:** a run naming an existing definition with its matching digest reports no fact, and a run without definition, with a missing file or with another digest reports its fact.
