---
id: GAP2
guid: ba928481-3d85-4be2-bb7d-232ece60bea0
---

# GAP2 - every other delivery is judged as before

**Current (main):** the verdict of any delivery is the RELEASES command's.

**Target:** a delivery whose branches are not under `kaal/` (`feature/x`, `wire/x`, `eval/<cap>`, `hotfix/x`, `main`) and a collector of exactly three segments (`kaal/engineering/x`, `kaal/releases/route-fix`) reach the RELEASES command unchanged and get its verdict; the name rule adds a refusal and never a PASS.

A declaration only: no status and no Test Case pointer.
