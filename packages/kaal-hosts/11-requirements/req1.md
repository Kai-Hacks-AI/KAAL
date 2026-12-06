---
id: REQ1
guid: 69271120-e2c6-453f-9236-7f5c53f3433b
serves: [hosts/I1]
---

# REQ1 - Retain Node runtime evidence

HOSTS runs a supplied Case on Node 24 or later and retains the actual version, the Case outcome and the immutable CI run reference.

[T1](test-cases/T1.test.mjs) verifies a HOSTS-owned fixture. A missing CI record does not satisfy the Case.
