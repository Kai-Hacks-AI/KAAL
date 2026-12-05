---
id: REQ10
guid: 0bbfcced-dab4-48ba-b9d8-c05399bc64c7
---

# REQ10 - Declared build carries a Skill

A declared build can name a Skill: a source folder and the Skill's name. The folder holds non-TypeScript files such as `SKILL.md`, its references and Case data, and may hold TypeScript scripts. Pick copies the non-TypeScript files unchanged into `dist` at `skills/<name>/` and compiles the TypeScript scripts with the same declared build, so the emitted JavaScript lands in that same folder and the folder is self-contained. The files are covered by the receipt and its content integrity. Pack packs `dist` unchanged, so `dist` is the tarball root and the tarball holds the Skill at `skills/<name>/`, which an installation leaves at `node_modules/<package>/skills/<name>/`. PACKAGES owns that path. The consumer declares only the source folder and the name. A missing source folder or a name that is not a plain directory name yields no successful receipt.
