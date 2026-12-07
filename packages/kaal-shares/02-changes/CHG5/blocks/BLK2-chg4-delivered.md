---
id: BLK2
guid: 877cdd63-43e6-4dd0-bd62-e2d2f97c7fac
---

# BLK2 - CHG4 delivered: the Skill carries the executables and the library ships its types

**Need:** SHARES CHG4 is on main: the command and library live in the Skill's `scripts/` and `libs/`, the Skill is portable on its own, and the library ships type declarations that a strict TypeScript consumer compiles against; SHARES does no file handling (`check` reads standard input); the shared self-check interface (`verify self`) and the interpretation of a failed invocation are stated.

**Why:** rc.0 is cut from the final layout, so the first published tarball already has the layout the Owner decided and no consumer fails with TS7016.

**Role:** SHARES (own); needs PACKAGES CHG18 for the Skill-only build.

**Kind:** product

**Blocks:** CHG5

**Evidence today:** SHARES TC313 (REQ12, `bd6e3e24-653b-4eb6-a901-d37b927bd145`), TC314 (REQ13, `91f8662f-d4f7-4189-a669-b788faed2102`), TC315 (REQ14, `fc441452-2c78-4da4-a607-fe46bc9dfa8a`) TC316 (REQ15, `4f12b3b0-e15c-43e1-93bb-f8b0e72d5f79`), TC317 (REQ16, `92190a12-c547-4495-86ec-426e963f94b2`) TC318 (REQ17, `3d40a0cf-847f-45b4-ac54-62f7bb64f620`), TC319 (REQ18 `verify self`, `c18289ef-e15d-436e-8be2-ecf265116818`) and TC320 (REQ19 `verify result`, `85e0a8a4-c536-487d-a998-629bfa91f4ca`) exist on the CHG4 collector and are RED; they count once CHG4 is on main.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
