---
id: NFR2
guid: d77c5731-7e5e-4aec-bed9-122c5bfdb245
---

Independent of the functional capabilities (TESTS, CONTROLS, REVIEWS, BOOTS and the others): the package imports none and declares no dependency on them. It may depend on the two suppliers HOSTS and SHARES, which are consumer-agnostic and know nothing of GUARDS. The SHARES contract (`kaal-shares/result@1`, exit codes) is consumed from the SHARES package.

**Verified by:** `package.json` declares no `@kaihacksai` dependency other than the HOSTS and SHARES packages; the Case reads the manifest only.
