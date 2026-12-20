---
id: GAP1
guid: f10258b9-0a15-40f3-b1ae-025121b2cbaa
targets: [b1c2b8d9-57f8-420f-8cdd-5fc4d2549538]
---

# GAP1 - PACKAGES delivers its development AGENTS.md

**Current:** `files` lists `AGENTS.md`, so the tarball carries the development file. `kaal-packages pick` on PACKAGES itself reports the advisory "AGENTS.md is delivered without a kaalBuild.agents declaration".

**Target:** [REQ33](../../../11-requirements/req33.md). `kaalBuild.agents.source` names a consumer file inside the package, that file is not the root `AGENTS.md`, and it guides an agent that uses the delivered package.
