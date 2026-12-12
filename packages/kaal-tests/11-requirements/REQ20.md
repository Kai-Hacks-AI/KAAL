---
id: REQ20
guid: 4c7ebad3-0f80-40b3-8c2e-5307febe6180
---

kaal-tests is a package of the PACKAGES standard. Its sources sit under `13-source/`; its manifest declares the build (`kaalBuild`) with the Skill it delivers and a consumer `AGENTS.md` whose source is a file of its own, not the development `AGENTS.md`; its `bin` names the built script inside the Skill. What a consumer receives is whatever PACKAGES Pick assembles from that declaration, and the commands, exit codes and reports of the package do not change by being packaged.
