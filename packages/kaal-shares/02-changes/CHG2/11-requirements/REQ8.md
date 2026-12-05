---
id: REQ8
guid: c7b9042c-9ca5-4578-b1b8-c11ee178498e
---

The package ships an Agent Skill named `kaal-shares` beside the library, at `skills/kaal-shares/SKILL.md` in the built output (the `dist` that becomes the tarball root). It is a LASER Skill: `SKILL.md` is mandatory, any `references/`, `scripts/` or `libs/` it needs sit inside its own folder, and it is self-contained, so the folder works wherever it is placed. Its frontmatter `name` equals its folder name and its `description` is a non-empty statement of what it does and when to use it, at most 1024 characters.

The Skill guides an agent or a consumer to make a command speak the SHARES contract by reference: which library functions to call, how to check a command with `kaal-shares check`, and where the authoritative vocabulary and exit codes are (`kaal-shares help`), so a consumer points to SHARES and never restates it. Whatever it names must exist: every library function it names is exported by the library, every `kaal-shares` subcommand it names runs, and every relative link in it resolves inside the Skill folder. It names no other KAAL capability and no OS, Git or GitHub mechanism, and no TypeScript source ships with it.

**Verified by:** the built package only (`test-cases/REQ8-skill.test.ts`).
