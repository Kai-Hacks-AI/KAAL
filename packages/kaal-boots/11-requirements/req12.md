---
id: REQ12
guid: 443eeaaf-54ba-4196-9626-f837ceae1daf
---

# REQ12 - The BOOTS command is a script of its Skill

The `kaal` command that BOOTS ships is a script of its Skill, at `skills/kaal-boots/scripts/kaal.js` in the packed BOOTS. The package `bin` entry `kaal` points to it, and the Skill, README and AGENTS.md invoke it by that path. `dist/` carries no entry point of its own: it is only where Pick prepares the pack. The command behaves as REQ1 to REQ10 state, unchanged.

The Skill folder is complete: copied alone to another place, its script runs without the rest of the package, because the library it needs (SHARES) travels inside the Skill. What the package carries outside the Skill is only package-level metadata.
