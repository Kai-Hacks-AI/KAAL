# DO - KAAL BOOTS registry of what is installed

TC5 and TC16 (REQ5), TC6 and TC7 (REQ6) are GREEN, with BLK1 (TC8) GREEN against PACKAGES' TC20 on main.

## What changed

`13-source/kaal.ts` gains three commands; `init` and `install` keep their behaviour.

- `kaal init <package>` reads `node_modules/<package>/identity.json` (`version`, `digest`) and every `skills/<name>/` that holds a `SKILL.md`, copies them whole and unchanged into `.kaal/packages/<package>/` and records the package in `.kaal/registry.json`. A package without a valid `identity.json` is refused. BOOTS stores `version` and `digest` exactly as delivered. A repeat with the same identity leaves every byte unchanged, but first checks that the installed identity and Skill files still equal what the package delivers: if one is missing or modified, or the whole installed package directory is gone while the registry still lists it, it refuses (and does not reinstall), names the package and changes nothing. There is no automatic repair or update (CPO amendment on review, Owner authorized; TC16 added, REQ5 reworded). A package already installed with a different identity is refused, because updating is its own Change.
- `kaal list [--json]` reports each registered package with `package`, `version`, `digest` and its `skills`, each with `name`, `installed`, `path` (relative to the workspace) and `placements` (`agents`, `claude`: `absent`, `same` or `differs`).
- `kaal place <skill> --to agents|claude [--from <package>]` copies the installed Skill whole to `.agents/skills/<skill>` or `.claude/skills/<skill>`. A name supplied by several packages is refused and the packages are named until `--from` picks one. A location that holds different content is refused and left untouched.

## Registry format and layout (chosen here, documented for the next Changes)

```
.kaal/
├── registry.json                       kaal-boots/registry@1: { format, packages: { "<name>": { version, digest, skills: [name] } } }
└── packages/<package>/
    ├── identity.json                   as delivered
    └── skills/<name>/                  the complete Skill, unchanged (LASER folders included)
```

Placements are never stored: they are observed from the files, so the report cannot drift from the disk. The Skill carries no version of its own and inherits the package identity. No Git or GitHub knowledge anywhere. `--dir` moves `.kaal`.

## Notes

- TC5 to TC7 need the packaged BOOTS built by PACKAGES, as TC1 to TC4 do.
- The registry collector does not yet contain the CHG7 help; the usage error lists the new commands, and `kaal help` will list them after the next SYNC with main.
- Not here: update discovery, other sources, the pull-request route, removing `kaal install`, CHG6 dispatch.
