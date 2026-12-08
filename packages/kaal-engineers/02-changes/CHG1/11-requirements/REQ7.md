---
id: REQ7
guid: 90ab2b9b-2318-4d80-9351-f2cc01079b2c
---

The package depends only on SHARES (the result contract) and HOSTS (files and GitHub), on no other KAAL package. It reads YAML with one existing, maintained third-party library (compatible licence) and has no parser of its own. It holds no rulesets, Dependabot, hooks, cron, workflow generation, promotion or SYNC.

**Verified by:** The manifest of the built package lists no other `@kaihacksai/*` dependency than SHARES and HOSTS. (`test-cases/REQ7-independence.test.ts`).
