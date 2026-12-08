---
id: GAP3
guid: 76f2feae-7e17-4abc-acb9-8ccb17fbe6e6
targets: [cc67735a-e066-4189-bc93-f1d514364c86]
---

# GAP3 - links are not checked

`verify` does not follow relative links in `SKILL.md`: a link to a missing file, or one that leaves the Skill folder, still passes, so a Skill can depend on something that is not in it.
