---
id: GAP1
guid: d133a959-1603-4493-9ee5-d7aa57d0e95d
targets: [6b623947-a2d2-4354-9009-c4a28396ea4c]
---

# GAP1 - The source of PACKAGES is TypeScript with a declared build

**Current:** The Skill's scripts are JavaScript in `skills/kaal-packages/scripts/`, and `package.json` declares no build.

**Target:** The scripts are TypeScript under `13-source/skills/kaal-packages/`, with the Skill's `SKILL.md` and references beside them. `package.json` declares `kaalBuild` (language, project, Skill name and source), and `bin` and `exports` name the built JavaScript.

A declaration only: no status and no Case pointer.
