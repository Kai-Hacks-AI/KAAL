---
id: REQ6
guid: fb0c132d-27c9-4e26-b3a0-e7e3316ab05f
---

# REQ6 - Placement of Skills for agents

`kaal place <skill> --to agents|claude` copies the complete installed Skill, unchanged, from `.kaal/` into `.agents/skills/<name>` or `.claude/skills/<name>`, where it runs on its own with its scripts, libs and assets. `kaal list --json` reports, for each Skill and each location, `absent` when it is not there, `same` when its content equals the installed one, and `differs` when it does not. Placement never overwrites a differing Skill. A Skill is identified by its package and its name. When one name is supplied by more than one registered package, `kaal place <skill>` is ambiguous: it places nothing, exits with an error naming every candidate package, and `--from <package>` selects one. A location holding a different Skill is `differs` for every other package, so one package's Skill never replaces another's.
