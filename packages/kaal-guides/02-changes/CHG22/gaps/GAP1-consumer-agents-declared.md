---
id: GAP1
guid: ed09b41e-e24d-4c00-bbda-7aeb0aaf8a6e
targets: [b28b2755-0b8d-4198-ad26-803d252df131]
---

# GAP1 - GUIDES delivers its development AGENTS.md as consumer guidance

PACKAGES CHG31 (on main, #4972) lets a package declare the source of its consumer `AGENTS.md` next to its Skill, `kaalBuild.agents.source`, and Pick delivers that file as `dist/AGENTS.md`. GUIDES declares none: the root `AGENTS.md`, which is the development file, is what ships (a legacy delivery, which Pick reports as an advisory). A development `AGENTS.md` must never be delivered as consumer guidance.
