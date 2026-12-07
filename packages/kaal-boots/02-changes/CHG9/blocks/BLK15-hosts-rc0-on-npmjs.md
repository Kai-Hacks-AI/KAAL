---
id: BLK15
guid: 38e47bd7-3713-4cde-b402-0c56053ca0fd
---

# BLK15 - HOSTS rc.0 is on npmjs

**Need:** `@kaihacksai/kaal-hosts@0.0.1-rc.0` is published and confirmed on npmjs and offers the operating-system handling BOOTS needs to place and register files in a consumer: path and separator handling, symlink refusal, atomic replace, locking and line endings.

**Why:** BOOTS touches the operating system in `13-source/kaal.ts` (lstat and symlink checks, mkdir, a staging directory with rename, a lock directory, realpath, `sep` and line-ending handling) and writes into the consumer's `.kaal`, `.agents` and instruction files. The architecture puts OS handling in HOSTS, and the Owner decided (7 Dec) that BOOTS depends on HOSTS if it needs it. It does.

**Role:** HOSTS (published through PACKAGES Ship and Confirm)

**Kind:** product

**Blocks:** CHG9

**Evidence today:** None: HOSTS on main is a Case runtime only (`packages/kaal-hosts/13-source/run-case.mjs`), with no package and no file handling API, so there is no supplier Case and the block is UNKNOWN. BOOTS adopting it is a separate BOOTS Change, not part of this PLAN.

A need, not a solution, and nothing else: no status. Its Case (`verifies: [this guid]`) shows whether the block is open, derived from an Observer report.
