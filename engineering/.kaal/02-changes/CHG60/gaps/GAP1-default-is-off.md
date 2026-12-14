---
id: GAP1
guid: 9a464d0a-59fa-4520-95f9-ab2b67607120
---

# GAP1 - the collector name rule is off until a switch turns it on

**Current (main):** `route-line.sh` refuses every `kaal/*` branch that is not exactly `kaal/<capability>/<name>` (CHG56), always, before RELEASES is asked.

**Target:** the rule is **off** unless the main checkout holds `.github/.kaal/config/collector-names.conf` with the line `collector-names = exact`. With no such file, with the file present and no `collector-names` key, or with `collector-names = off`, a delivery from or into `kaal/a/b/c`, `kaal/releases/a/b`, `kaal/x`, `kaal/`, `kaal//x` or `kaal/a/` is judged by RELEASES alone, exactly as before CHG56.

A declaration only: no status and no Test Case pointer.
