---
id: GAP4
guid: c1829424-637b-4e4d-aea0-4ac039d5896f
targets: [1fd37fa5-176c-4b66-90b9-29829b6aa616]
---

# GAP4 - active is evidenced

**Targets:** REQ4

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** Declared, wired, active and demonstrated are four separate facts per protection point, and none implies the next. **Declared**: the point is in `guards.json` and says whether it is meant to be active. **Wired**: a reference to the point is found in the wiring files the consumer names (workflow or ruleset sources); a declaration plus a source wiring reference establishes only this, never operational activation. **Active**: UNKNOWN unless the consumer names activation evidence for the point (a recorded platform state, for example) and that evidence is found and explicitly records an observed activation fact for the point (`observed: "active"` or `"inactive"`). **Demonstrated**: UNKNOWN unless the consumer names demonstration evidence (a recorded run) and that evidence explicitly records an observed protection fact for the point (`observed: "protected"` or `"unprotected"`). A mere mention of the point in evidence establishes neither: inconclusive evidence stays UNKNOWN. The register reports the observed facts as recorded and passes no judgement on them. The register reports the states as facts, never as a verdict, and never turns a missing or unreadable file into a positive state: declared without a wiring reference, a reference to an undeclared point and wiring or evidence files that could not be read are each reported as such, and the live state on the platform is UNKNOWN.
