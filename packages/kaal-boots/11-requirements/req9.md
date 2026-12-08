---
id: REQ9
guid: c9b1316e-44d0-4b06-8924-2e3710277d9f
---

# REQ9 - BOOTS commands speak the SHARES command contract

Every BOOTS command that produces a result (`init`, `install`) writes exactly one `kaal-shares/result@1` line to standard output and exits as SHARES defines. Success is PASS with exit 0 and the written path in `detail`, relative to the workspace and written with `/` separators on every platform. A refusal on a finding, such as a different CASE standard or Skill already in place or a package that does not ship the Skill, is FAIL with exit 1. Misuse, such as an unknown command or missing or invalid arguments, and an execution problem are ERROR with exit 3. Each line passes the SHARES conformance check together with its exit code. BOOTS takes statuses, exit codes and the envelope from SHARES and restates none of them.
