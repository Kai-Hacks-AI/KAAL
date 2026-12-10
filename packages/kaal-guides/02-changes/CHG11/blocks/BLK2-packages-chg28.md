---
id: BLK2
guid: 64d2df04-010e-4136-878a-13c752322ef8
need: The Ship receipt carries the authorization's sourceRevision and firstPublication, and the evidence files sit in RELEASES' place 02-releases/<major>/<minor>/<patch>/<prerelease>/
role: PACKAGES
---

# BLK2 - PACKAGES CHG28 is delivered

This Change starts only once the supplier's Cases (TC70, TC71) are GREEN in a complete Observer report bound to a commit on main that holds them. GUIDES neither writes nor launches them: the Case reads a supplied report (`KAAL_OBSERVER_REPORT`, `KAAL_OBSERVED_COMMIT`), and missing, incomplete or unbound evidence is UNKNOWN.
