---
id: REQ6
guid: 2d4f460f-2c98-4ede-8839-03cae82fcebc
---

Every command speaks the SHARES contract (exit 0 PASS or completed judgement, 1 FAIL, 2 UNKNOWN, 3 ERROR; result envelope `kaal-shares/result@1` as the last stdout line; `help`, `--help`, `-h`) and does not restate it.

**Verified by:** `kaal-shares check` on the result and exit code of each command returns PASS; `help` exits 0 with plain text. (`test-cases/REQ6-command-contract.test.ts`).
