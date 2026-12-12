---
id: GAP2
guid: 6121075f-7241-4955-b8d4-26f421c796a2
targets: [b28b2755-0b8d-4198-ad26-803d252df131]
---

# GAP2 - The two AGENTS.md files do not each point at what exists where they are read

The one `AGENTS.md` points at `skills/kaal-guides/SKILL.md`. That path exists in the delivered package, but not in the source package, where the Skill source is `13-source/skills/kaal-guides`. Each of the two files must point only at files that exist where its reader finds it: the consumer file in the delivered package, the development file in the source package.
