# C219 baseline

The baseline is `main` at 01e10982.

- `packages/kaal-hosting/kaal/Hosting.md` is typed `KAAL Extension`, id `f72271c291ef6f15a7bea234111616e5213af57160daa11d0db1045e83267a94`, the SHA-256 of the Extension Definition on `main`. The KAAL Capability Definition is on `main` too (`packages/kaal-core/payload/core/KAAL-Capability.md`, SHA-256 `56fe97bf…cf02e`), so the new id is checkable now.
- The Case `Hosting's Extension Node [hosting/F52]` (`04-test/package-check/hosting.test.mjs`) asserts the type name `KAAL Extension` and a 64-digit id. The Case hosting/T70 (`04-test/engineering-check/plan/ownership.test.mjs`) asserts the type name and an owner of `kind: "extension"` in an `ownership.kaal.json`; that file does not exist in Hosting on `main` and T70 is not in the package's `test:publisher` list, so T70 is dormant.
- The words "Extension" or "Extension Node" name this Node in `README.md`, `package.json` (`description`), `05-src/AGENTS.md`, `05-src/skills/kaal-hosting/SKILL.md` (two places) and `references/operations.md`, `index.ts` (the comment of `contribution()`), `01-intent/intent.md` (I1 text), `02-requirements/functional/requirements.md` (F52), and `kaal/core/README.md` and `kaal/core/register.md`. The name of `contribution()` and its result (`Hosting.md`) do not change.
- Core's register command in `kaal/core/register.md` already says `kaal register capability`.
