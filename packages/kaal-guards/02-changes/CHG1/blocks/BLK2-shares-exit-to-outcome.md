---
id: BLK2
guid: a9279d08-8d0a-4e42-8373-d423103b5f11
---

# BLK2 - a safeguard's exit code maps to one outcome

**Need:** A way to map any process exit code to exactly one of PASS, FAIL, UNKNOWN or execution failed, as the contract defines them, with a code the contract does not define mapped to execution failed, never to PASS or FAIL, so GUARDS does not decide what a safeguard's exit code means.

**From:** SHARES, as the owner of the common command semantics
