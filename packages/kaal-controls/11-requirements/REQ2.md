---
id: REQ2
guid: 7f363d97-6c47-4a7f-9304-583a8a273103
---

kaal-controls is a standard KAAL command: `kaal-controls help` (also `--help` and `-h`) prints the commands and exits 0, and `kaal-controls verify self` tests the instrument itself, following SHARES (the self-check Test Cases the Skill ships, run with Node's own test runner, one `kaal-shares/result@1` with `tool` `kaal-controls verify self`, exit 0 PASS, 1 FAIL, 2 UNKNOWN, 3 ERROR). An unknown command or a missing subject is a reported `ERROR` (exit 3). The envelope, exit codes and help are SHARES's and are restated nowhere.
