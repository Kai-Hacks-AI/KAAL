---
id: REQ17
guid: b516e161-d49a-4f09-a9cf-e107e9a468bc
---

The package declares its consumer `AGENTS.md` in `kaalBuild.agents.source`: a regular file inside the package that is not the root `AGENTS.md`. The consumer file links the Skill by the path it has in the delivered package, `skills/<name>/SKILL.md` for the Skill the build declares, and that link resolves once the declared Skill source is mapped to that path. It restates neither the Skill nor the common command contract. `files` lists `AGENTS.md`. Whether Pick then delivers the file is the build tool's to report and is not claimed here. REQ14 (the development `AGENTS.md`) is unchanged.

**Verified by:** a Case that reads the manifest, the declared file and the declared Skill source.
