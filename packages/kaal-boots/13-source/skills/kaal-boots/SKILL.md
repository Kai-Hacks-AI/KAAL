---
name: kaal-boots
description: Install an Agent Skill shipped by an independently installed npm package and register it in the consumer's agent instructions.
---

# Reading results

Every BOOTS command except `help` prints one `kaal-shares/result@1` line and exits with the status the common contract of `@kaihacksai/kaal-shares` defines. SHARES travels inside this Skill, in a `node_modules/@kaihacksai/kaal-shares/` folder in the folder that holds this file (in a consumer: `node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/`). All paths in this paragraph are relative to that Skill folder. Read the SHARES Skill at `node_modules/@kaihacksai/kaal-shares/skills/kaal-shares/SKILL.md` for the contract, and judge a result with `node node_modules/@kaihacksai/kaal-shares/dist/cli.js check <result.json>` run from the Skill folder. Do not guess meanings from the exit status alone. `help` is the exception: it prints usage text for people and agents, not a result line, and exits as the contract's help convention says. A refused command changes nothing and says why in `diagnostics`.

# Install BOOTS

Install BOOTS so that the consumer records it: `npm install --save @kaihacksai/kaal-boots`. Installing another package later prunes anything that is not in the consumer's dependency declarations, so a BOOTS installed without `--save` disappears the next time another package is installed.

# Bootstrap a consumer

To see the commands and their usage, run `node node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/scripts/kaal.js help` (also `--help`, `-h`, or no arguments); it exits 0 and writes nothing to the workspace.

To give a consumer the KAAL CASE standard, run from the consumer workspace `node node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/scripts/kaal.js init [--dir .kaal] [--instructions AGENTS.md]`. It writes the Capability, Agent, Skill and Exchange definitions under `.kaal/case/` and registers one link to `CASE.md` in the agent instructions. Repeating it changes nothing. If `.kaal/case/` already holds a different standard it refuses and changes nothing; there is no upgrade command yet, so tell the consumer instead of deleting their files.

# Install a Skill

Confirm which package and Skill the consumer wants to install and which workspace paths it uses for Skills and agent instructions. From the consumer workspace, run:

```sh
node node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/scripts/kaal.js install <package> <skill> --skills-dir <directory> --instructions <file>
```

The package must already be installed in the workspace. The result line carries the workspace-relative path to the deployed `SKILL.md` in `detail.path`. In the configured instructions file, it registers a Markdown link labeled with the Skill name. The destination is relative to that instructions file and is enclosed in angle brackets, as in `[workspace-greeting](<../.agent skills/workspace-greeting/SKILL.md>)`. Follow that link to use the Skill. Repeating the same install keeps one discovery link.
