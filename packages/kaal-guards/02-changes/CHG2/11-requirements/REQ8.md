---
id: REQ8
guid: 99d14f9e-ffa8-480b-adb7-420d3a14c81d
---

The command and the library are part of the `kaal-guards` Skill. The built package holds the command in `skills/kaal-guards/scripts/` and the library in `skills/kaal-guards/libs/`. `package.json` points `bin` (`kaal-guards`) at the command and `exports` (`.`) at the library, both inside `skills/kaal-guards/`. The Skill is portable on its own, as the PACKAGES distribution standard requires of a package that delivers a single Skill: everything the Skill needs to run travels inside `skills/kaal-guards/`, including the bundled SHARES dependency (resolved by ordinary Node resolution from the Skill's own `node_modules`). Copied alone, with no manifest and nothing beside it, the Skill folder still prints help and answers `register` on a declaration. Only essential package metadata (the manifest, the licence and the Agent guidance) sits outside the Skill. The tarball has no `dist/` folder and `files` does not list one. The npm name, the bin name `kaal-guards`, the import specifier `@kaihacksai/kaal-guards` and every behaviour of REQ1 to REQ7 are unchanged.

**Verified by:** the built package through its manifest (`test-cases/TC10-req8-skill_carries_executables.test.ts`).
