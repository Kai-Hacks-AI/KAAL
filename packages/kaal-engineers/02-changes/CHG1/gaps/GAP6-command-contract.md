---
id: GAP6
guid: 50595431-7a20-4eed-9a47-8dc8bdf03654
targets: [2d4f460f-2c98-4ede-8839-03cae82fcebc]
---

# GAP6 - command contract

**Targets:** REQ6

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** Every command speaks the SHARES contract (exit 0 PASS or completed judgement, 1 FAIL, 2 UNKNOWN, 3 ERROR; result envelope `kaal-shares/result@1` as the last stdout line; `help`, `--help`, `-h`) and does not restate it.
