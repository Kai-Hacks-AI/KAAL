---
id: REQ12
guid: 14c08572-4262-4c6e-96a3-ec30aa651408
---

The command and the library are part of the `kaal-shares` Skill. The built package holds the command in `skills/kaal-shares/scripts/` and the library in `skills/kaal-shares/libs/`. `package.json` points `bin` (`kaal-shares`) at the command and `exports` (`.`) at the library, both inside `skills/kaal-shares/`. The package needs nothing outside `skills/` to run: the Skill folder copied alone, without the root `package.json` or any other file of the package, still prints help, checks a result and exposes the library. The Skill is portable on its own, not only as part of the package. The tarball has no `dist/` folder and `files` does not list one. The npm name, the bin name `kaal-shares`, the import specifier `@kaihacksai/kaal-shares` and every behaviour of REQ1 to REQ11 are unchanged.

**Verified by:** the built package through its manifest (`test-cases/REQ12-skill_carries_executables.test.ts`).
