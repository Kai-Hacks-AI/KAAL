---
id: REQ6
guid: 9d2e2e7e-9dbe-4ecf-b4bc-08ba30a350fc
---

SHARES is consumer-agnostic and independent: it imports no KAAL capability package, contains no OS-specific implementation, uses no Git or GitHub, and has no runtime dependency. It never runs another command.

**Verified by:** the shipped source, through the packaged output only (`test-cases/REQ6-independence.test.ts`).
