---
id: BLK2
guid: 64cac983-9531-4b58-a5cc-9995561b2115
---

# BLK2 - how a deployed capability runs its self-check Cases

**Need:** An answer, owned by TESTS and PACKAGES, to how a deployed capability runs its self-check Cases from its folder alone: a Runner and Observer bundled with it, or the consumer composing `kaal-tests` over the Skill's Cases with `verify self` only mapping the Observer report.

**Why:** SHARES fixes the interface of `verify self` (REQ16) and the interpretation of a run (REQ17). SHARES' own `verify self` and the other capabilities' implementations cannot be built until this is settled, and SHARES does not guess it.

**Role:** TESTS, PACKAGES

**Evidence today:** No Case observes it: no supplier Case exists yet, so the block is UNKNOWN. This does not block REQ16 and REQ17; it blocks only a `kaal-shares verify self` command, which is not part of this amendment.
