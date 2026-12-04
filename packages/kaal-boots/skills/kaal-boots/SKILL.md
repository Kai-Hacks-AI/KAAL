---
name: kaal-boots
description: Install an Agent Skill shipped by an independently installed npm package and register it in the consumer's agent instructions.
---

# Install a Skill

Confirm which package and Skill the consumer wants to install and which workspace paths it uses for Skills and agent instructions. From the consumer workspace, run:

```sh
node node_modules/@kaihacksai/kaal-boots/skills/kaal-boots/scripts/kaal.mjs install <package> <skill> --skills-dir <directory> --instructions <file>
```

The package must already be installed in the workspace. Read the indicated instructions file and follow the registered link to use the Skill.
