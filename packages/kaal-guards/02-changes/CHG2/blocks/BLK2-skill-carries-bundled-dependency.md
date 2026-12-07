---
id: BLK2
guid: b86e36db-1c11-40d9-b3ed-67af006de784
---

# BLK2 - a bundled dependency of a single-Skill package travels inside the Skill

**Need:** For a package that delivers a single Skill, a declared bundled dependency is placed inside that Skill (at `skills/<name>/node_modules/`), so that the Skill copied alone resolves it. Today a bundled dependency is placed at the package level, outside the Skill.

**From:** PACKAGES (distribution standard, CHG19 #4261: REQ17 and GAP2, where a single-Skill package contains all its distributed capability-specific content within the Skill; Pick assembles and Pack includes).
