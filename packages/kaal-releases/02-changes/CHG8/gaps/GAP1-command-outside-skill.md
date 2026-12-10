---
id: GAP1
guid: 99faf7d3-5d3e-4169-9b81-7d1ce27f25dc
targets: [109cca55-6957-4498-9220-153eb4e0a075]
---

# GAP1 - the kaal-releases command lies outside the Skill

**Current:** the command is built to `dist/kaal-releases.js`, outside the Skill; Pick reports it.

**Target:** REQ8: the command is part of the Skill (source and shipped path under `skills/kaal-releases/scripts/`), so the package ships nothing outside the Skill but its docs.

A declaration only: no status and no Case pointer.
