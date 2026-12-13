---
id: REQ19
guid: b0904d36-0e7e-4f9f-ae39-45cafafff0fe
---

The `kaal-plans` command is part of the Skill. The Skill source is `13-source/skills/kaal-plans/`: `SKILL.md`, `references/` and `scripts/kaal-plans.ts` side by side. `kaalBuild.skill.source` names that folder, and the build compiles the command to `skills/kaal-plans/scripts/kaal-plans.js` beside the delivered Skill. `bin` names that built path, and `files` lists `AGENTS.md` and `skills/kaal-plans/` and no other built folder. So a consumer that holds the Skill holds the command, and nothing of the command is delivered apart from it. Whether Pick and Pack deliver it is PACKAGES' to report.

**Verified by:** a Case that reads `package.json`, the build declaration and `tsconfig.json`, and the source folder; it builds nothing (TC45).
