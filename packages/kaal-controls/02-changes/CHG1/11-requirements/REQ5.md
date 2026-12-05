---
id: REQ5
guid: ff90b29b-c9ac-4e70-a4b6-6f02c99ba5f3
---

CONTROLS is independent: it imports no KAAL capability package (only the foundational packages HOSTS and SHARES are permitted), contains no OS-specific implementation and uses no Git or GitHub directly.

**Verified by:** the shipped command source, through the packaged `kaal-controls check` only (`test-cases/REQ5-independence.test.ts`).
