---
id: REQ22
guid: 7a5e2d91-3c48-4b0f-a6d7-e1830b9c5f24
---

# REQ22 - A package verifies itself

Every KAAL package answers `kaal-<name> verify self` the same way: it runs the Cases the installed package ships and reports the common result. PACKAGES declares the shipped Cases in its manifest and ships a small, offline, fast set that tests its own public interface. An unavailable self test is UNKNOWN, never PASS.
