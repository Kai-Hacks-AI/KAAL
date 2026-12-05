---
id: REQ5
guid: 2c739f4c-d912-437b-a28d-6262c10b9bcc
---

# REQ5 - Registry of what is installed

`kaal init <package>` installs a package that an npm install delivered into the consumer's `.kaal/`, taking each complete Skill, unchanged and with whatever it carries (such as `scripts/`, `libs/`, `assets/`, `references/`), the tarball carries under `skills/<name>/`, which is where PACKAGES places the built `dist/skills/<name>/` at the tarball root and so where it sits at `node_modules/<package>/skills/<name>/`. `.kaal/` is the installed truth, and `node_modules` is only transport. `kaal list --json` reports each registered package with its SemVer, the content digest the package supplies in `identity.json` at its root (version and digest, as PACKAGES documents), and its Skills, and whether each is installed. Repeating `kaal init <package>` with the same identity changes nothing, neither the report nor any installed file, provided the installed content is still what the package delivers. If an installed Skill file is missing or modified, or the whole installed package directory is gone while the registry still lists it, the repeat refuses, names the package and changes nothing: it never succeeds silently under the original identity, and it never repairs or updates (that is a separate Change). The package owns version identity (PACKAGES decides it): BOOTS records the package's SemVer and supplied digest exactly as delivered, never derives, computes or changes them, and its Skills inherit them without a version of their own. BOOTS runs no Git or GitHub operation.
