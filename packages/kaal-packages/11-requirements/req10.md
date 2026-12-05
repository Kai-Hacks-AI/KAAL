---
id: REQ10
guid: 0bbfcced-dab4-48ba-b9d8-c05399bc64c7
---

# REQ10 - Declared build carries a Skill

A declared build can name a Skill: a source folder of non-TypeScript files, such as `SKILL.md`, its references and Case data, and the Skill's name. Pick copies the folder unchanged into the Pick selection at `skills/<name>/` in `dist`, covers the files in the receipt and its content integrity, and Pack packs `dist` unchanged, so the tarball holds the Skill at `skills/<name>/` beside the emitted JavaScript. PACKAGES owns that path. The consumer declares only the source folder and the name, and an Installer finds every package's Skill at the same place. A missing source, a name that is not a plain directory name, or a second Skill of the same name yields no successful receipt.
