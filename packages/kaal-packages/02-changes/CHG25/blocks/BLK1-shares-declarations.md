---
id: BLK1
guid: 01e0a970-8f72-47fb-8950-f76e5c5c6c53
need: The SHARES package ships type declarations for its public functions, so code that imports it compiles under strict TypeScript.
role: SHARES
---

# BLK1 - SHARES ships type declarations

PACKAGES imports `createResult`, `exitCodeOf` and `serialize` (and `helpText` after step 4) from `@kaihacksai/kaal-shares`. The bundled package ships JavaScript only. PACKAGES does not write into SHARES; until the need is met a local stopgap declaration is held (see the PLAN).
