---
name: kaal-boots
description: Install an Agent Skill shipped by an independently installed npm package and register it in the consumer's agent instructions.
---

# Reading results

Every BOOTS command except `help` prints one `kaal-shares/result@1` line and exits with the status the common contract of `@kaihacksai/kaal-shares` defines. Read that contract in the SHARES Skill, or use `kaal-shares check <result.json>` to judge a result; do not guess meanings from the exit status alone. `help` is the exception: it prints usage text for people and agents, not a result line, and exits as the contract's help convention says. A refused command changes nothing and says why in `diagnostics`.

# Bootstrap a consumer

To see the commands and their usage, run `node node_modules/@kaihacksai/kaal-boots/dist/kaal.js help` (also `--help`, `-h`, or no arguments); it exits 0 and writes nothing to the workspace.

To give a consumer the KAAL CASE standard, run from the consumer workspace `node node_modules/@kaihacksai/kaal-boots/dist/kaal.js init [--dir .kaal] [--instructions AGENTS.md]`. It writes the Capability, Agent, Skill and Exchange definitions under `.kaal/case/` and registers one link to `CASE.md` in the agent instructions. Repeating it changes nothing. If `.kaal/case/` already holds a different standard it refuses and changes nothing; there is no upgrade command yet, so tell the consumer instead of deleting their files.

# Install a Skill

Confirm which package and Skill the consumer wants to install and which workspace paths it uses for Skills and agent instructions. From the consumer workspace, run:

```sh
node node_modules/@kaihacksai/kaal-boots/dist/kaal.js install <package> <skill> --skills-dir <directory> --instructions <file>
```

The package must already be installed in the workspace. The installer prints the workspace-relative path to the deployed `SKILL.md`. In the configured instructions file, it registers a Markdown link labeled with the Skill name. The destination is relative to that instructions file and is enclosed in angle brackets, as in `[workspace-greeting](<../.agent skills/workspace-greeting/SKILL.md>)`. Follow that link to use the Skill. Repeating the same install keeps one discovery link.
