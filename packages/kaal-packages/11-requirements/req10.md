---
id: REQ10
guid: 0bbfcced-dab4-48ba-b9d8-c05399bc64c7
---

# REQ10 - Declared build carries a complete, self-contained Skill

A declared build can name a Skill: a source folder and the Skill's name. PACKAGES assembles the whole folder into `dist/skills/<name>/` as the LASER convention lays it out: `SKILL.md`, `libs/`, `assets/`, `scripts/`, `evals/` and `references/`, each present only where the source has it. PACKAGES creates no empty folder and keeps no list of allowed folders. Non-TypeScript files, evaluation definitions and their fixtures included, are copied unchanged. TypeScript files in the folder are compiled with the same declared build and the JavaScript lands beside where its source sat, so the Skill carries its own scripts and libraries and needs no shared package-level runtime folder. The files are covered by the receipt and its content integrity. Pack packs `dist` unchanged, so `dist` is the tarball root and the tarball holds the Skill at `skills/<name>/`, which an installation leaves at `node_modules/<package>/skills/<name>/`. Evaluation results stay out of the tarball, and the definitions in `evals/` ship with the Skill. PACKAGES owns this path and layout. The consumer declares only the source folder and the name. A missing source folder or a name that is not a plain directory name yields no successful receipt.

A build whose TypeScript sits only inside the declared Skill folder is valid: the project compile need not emit JavaScript when the Skill's compile does, so a package can keep its command and library in the Skill (`bin` in `skills/<name>/scripts/`). A build that emits no JavaScript anywhere, and a Skill folder that already exists in the package, still yield no successful receipt.
