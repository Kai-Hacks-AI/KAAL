---
id: REQ16
guid: 923cf347-7bcc-4d66-8f4c-e1a102e5e577
---

# REQ16 - BOOTS checks itself

`kaal verify self` runs the Cases that BOOTS ships and answers through the SHARES self-check interface (SHARES REQ18): the result is a `kaal-shares/result@1` line with the exit code SHARES defines, and a failed run is told apart from a reported result. It reads the package it is called from, so it needs no knowledge of who calls it (a developer, Engineering's CI or a consumer).
