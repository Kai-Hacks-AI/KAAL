---
id: BLK3
guid: 615fa28d-9174-4507-9742-2353cf07c393
from: Engineering
---

# BLK3 - a route step can name exactly one path segment

**Need:** a step of a route in `release.conf` can match exactly one segment of a branch name, so that `kaal/<cap>/*` accepts `kaal/releases/route-fix` and refuses `kaal/releases/a/b`, and `main -> kaal/*/*` accepts only collectors of exactly three segments. Today `*` matches any run of characters including `/`, so a step cannot express "one segment" and a deeper name passes.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence, and whether the need is open is derived from that Case's outcome. Engineering names no solution and no owner (the answer may change `*` to one segment and keep `**` for any depth).
