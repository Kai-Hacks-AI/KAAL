---
id: REQ5
guid: 2c739f4c-d912-437b-a28d-6262c10b9bcc
---

# REQ5 - Registry of what is installed

`kaal init <package>` installs a package that an npm install delivered into the consumer's `.kaal/`, taking each complete Skill, unchanged and with whatever it carries (such as `scripts/`, `libs/`, `assets/`, `references/`), the tarball carries under `skills/<name>/`, which is where PACKAGES places the built `dist/skills/<name>/` at the tarball root and so where it sits at `node_modules/<package>/skills/<name>/`. `.kaal/` is the installed truth, and `node_modules` is only transport. `kaal list --json` reports each registered package with its version and its Skills, and whether each is installed. Repeating `kaal init <package>` changes nothing, neither the report nor any installed file. BOOTS runs no Git or GitHub operation.
