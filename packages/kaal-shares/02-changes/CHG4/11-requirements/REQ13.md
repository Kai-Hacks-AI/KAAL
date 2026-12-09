---
id: REQ13
guid: f5225254-27dc-4acb-a9de-4503611cbb95
---

The library ships its type declarations beside its JavaScript, in `skills/kaal-shares/libs/`, and the manifest names them for the `exports` entry (`types`). A consumer that compiles in strict TypeScript against the installed package, with no checkout of SHARES, resolves `@kaihacksai/kaal-shares` and its public API (`createResult`, `exitCodeOf`, `outcomeOfExit`, `serialize`, `isHelpRequest`, `helpText`, `problemsOf`) without a missing-declaration error (TS7016). The declarations describe what REQ1 to REQ11 already fix and add no capability.

**Verified by:** the built package through its manifest (`test-cases/REQ13-type_declarations.test.ts`).
