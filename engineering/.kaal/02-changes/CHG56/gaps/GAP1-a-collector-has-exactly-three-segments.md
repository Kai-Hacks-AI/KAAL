---
id: GAP1
guid: 5804803a-28b6-4ab7-bfc2-d6def11ff113
---

# GAP1 - a collector name has exactly three segments

**Current (main):** a delivery from or into `kaal/a/b/c`, `kaal/releases/a/b` or `kaal/x` is judged only by the confs; a step `*` matches `/` too, so a deeper or a shorter name passes wherever a conf allows `kaal/**`.

**Target:** `route-line.sh` refuses a delivery whose from or into branch starts with `kaal/` and is not exactly `kaal/<capability>/<name>` (three non-empty segments), as a pull request, as a promotion and as the target of a SYNC, whatever the confs say. The line is `route: FAIL (<branch>: a collector is named exactly kaal/<capability>/<name>) → skill kaal-releases`.

A declaration only: no status and no Test Case pointer.
