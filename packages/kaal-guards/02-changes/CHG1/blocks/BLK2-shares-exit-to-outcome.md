---
id: BLK2
guid: a9279d08-8d0a-4e42-8373-d423103b5f11
---

# BLK2 - a safeguard's exit code maps to one outcome

**Need:** A way to map a process exit code to the outcome the SHARES contract defines for it, given explicitly the kind of the command (deterministic or judgement), so that GUARDS does not decide what an exit code means. A completed judgement is never mapped to PASS, a code the contract does not define is never mapped to PASS or FAIL, and without a stated kind nothing is mapped to PASS or FAIL.

**From:** SHARES, as the owner of the common command semantics
