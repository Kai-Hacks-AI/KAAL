---
id: BLK2
guid: 8ce053cf-6dab-470d-bbf1-161828f86c34
from: Engineering
---

# BLK2 - the retrospective folder of a capability can travel on the capability's collector

**Need:** a path under `.kaal/changes/<cap>/` (the ACT files of a package) is governed by a route config of its own, so that a pull request into `kaal/<cap>/<name>` can carry it together with the package's paths. Today a config placed at `.kaal/changes/<cap>/.kaal/config/release.conf` is never discovered (discovery does not descend into a `.kaal` folder), so the path stays ungoverned and an ungoverned path cannot use a reserved step.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence, and whether the need is open is derived from that Case's outcome. Engineering names no solution and no owner (the answer may be RELEASES' discovery or the place of the ACT folder).
