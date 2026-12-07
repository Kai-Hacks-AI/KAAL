---
id: REQ18
guid: 6782f30b-7568-4ec5-acc4-c2e2e787ed33
---

`kaal-shares verify self` tests the instrument itself, following REQ16. It runs the self-check Cases that the Skill ships (`skills/kaal-shares/scripts/`) with Node's own test runner, always, and prints exactly one `kaal-shares/result@1` with `tool` `kaal-shares verify self`. It works on the deployed Skill folder alone: no source tree, no build tooling, no root `package.json`. Its `detail` reports, per self-check Case, the guid it verifies and GREEN, RED or UNKNOWN, and whether the run is complete. The outcome follows REQ16: all Cases GREEN and the run complete is `PASS`, any RED is `FAIL`, a Case that could not be observed or an incomplete run is `UNKNOWN`, a broken checker is `ERROR`. The self-check Cases cover that the command starts, the library loads and a result round-trips through `verify result`. The command imports no file-system, path, OS or process-spawning module (REQ14) and no other KAAL package: SHARES does not depend on TESTS. A consumer that has `kaal-tests` may additionally observe the same Cases with it; that is the consumer's composition, not a SHARES dependency.

**Verified by:** the built command run on the Skill folder alone (`test-cases/REQ18-verify_self.test.ts`).
