---
id: REQ22
guid: 7a5e2d91-3c48-4b0f-a6d7-e1830b9c5f24
---

# REQ22 - A package verifies itself

Every KAAL package answers `kaal-<name> verify self` the same way: it runs the Cases the installed package ships and reports the common result. PACKAGES finds its shipped Cases by the same location HOSTS uses, with no manifest key, and ships a small, offline, fast set that tests its own public interface. The outcome rules are HOSTS': anything that did not run is UNKNOWN. An unavailable self test is UNKNOWN, never PASS.
