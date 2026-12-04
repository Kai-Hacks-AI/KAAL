# C262 baseline

Read from `main` at fcc036e0; nothing was changed.

- `packages/kaal-hosting/package.json` pins `cross-spawn` `7.0.6` exactly; `package-lock.json` has one copy, `node_modules/cross-spawn` 7.0.6, which Hosting (`packages/kaal-hosting`) and `foreground-child` (`^7.0.6`) both resolve. 7.1.0 exists on the registry.
- Hosting starts commands through `cross-spawn` in `index.ts` (`execute`, `executeSync`) and `revision.ts` (Git). `startPlan` starts `npm` and `npx` as Node running the package manager's own script, so no `cmd.exe` is involved; the Windows shim is opt-in (`viaShim`) and no caller in the repository passes it. Every in-repo caller of `execute` passes fixed arguments. No in-repo path passes untrusted input to a batch file on Windows, so the advisory is not exploitable from the repository today; the exported `execute` could be called by a future consumer, which is why the bump is not optional. This is not a hotfix.
- The exact versions are held by hosting/F15 (requirements text), by `dependency-successors.test.mjs` (hosting/T174's fixture) and by `release-record.test.mjs` (the original hosting/T83, which `test:publisher` skips by name).
- The glob alert (#4): glob 14.0.2 is in the lock only below `test-exclude ^13.0.6` (coverage tooling). Hosting does not depend on it.
