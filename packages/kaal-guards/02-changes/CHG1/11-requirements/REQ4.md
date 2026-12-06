---
id: REQ4
guid: 1fd37fa5-176c-4b66-90b9-29829b6aa616
---

Active is never established from a declaration alone. The register reports the declared state and, separately, the wiring references found in the files the consumer names (workflow or ruleset sources) for each point. A point is reported as active only when it is declared active and a wiring reference to it is found; declared active without a reference, a reference to an undeclared point, and wiring files that could not be read are each reported as facts, and what cannot be established from files, such as the live state on the platform, is UNKNOWN.

**Verified by:** A fixture with declared and referenced, declared only, referenced only and an unreadable wiring file: each case is reported distinctly and only the first is active.
