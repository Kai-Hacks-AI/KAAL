---
id: REQ17
guid: ca49855a-bf32-4c50-ab2c-ca9f827386b0
---

The contract does not promise a result that cannot physically exist: a capability that cannot start, for example because its SHARES dependency is missing, produces no `kaal-shares/result@1`. The library therefore gives a consumer `interpretRun({ exit, stdout, kind })`, a pure function of an exit code and the captured standard output, that tells a failed invocation from a reported result. A run is a **reported result** only when the last output line is one conforming result and the exit code is the one that result requires (0 to 3). Its outcome is then that result's: a reported `FAIL` is a finding, a reported `ERROR` is a reported execution error. Everything else is a **failed invocation** with the outcome `ERROR`, never `FAIL` and never `PASS`: no output, output that is not a conforming result, an exit code outside 0 to 3 (for example 127 for a missing command), or an exit code that differs from the result's. The function reads no file and starts no process.

**Verified by:** the built library (`test-cases/REQ17-failed_invocation.test.ts`).
