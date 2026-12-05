---
id: BLK2
guid: a9279d08-8d0a-4e42-8373-d423103b5f11
---

# BLK2 - a safeguard's exit code maps to one outcome

**Need:** The SHARES library maps any process exit code to exactly one of PASS, FAIL, UNKNOWN or execution-failed, as the contract defines them, and maps a code the contract does not define to a result that is neither PASS nor FAIL. GUARDS then does not decide what a safeguard's exit code means.

**From:** SHARES, as the owner of the common command semantics
