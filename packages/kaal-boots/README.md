# KAAL BOOTS

From the consumer workspace, install an Agent Skill shipped by a local npm dependency.

```sh
kaal install <package> <skill> --skills-dir .kaal --instructions AGENTS.md
```

BOOTS copies `node_modules/<package>/skills/<skill>/` to `<skills-dir>/<skill>/` and appends a relative link to its `SKILL.md` in the designated instructions file. The consumer selects both paths relative to its working directory. Repeating the invocation reuses an identical deployment and its link. If a different Skill is already present at that path, the consumer can choose a different destination.

Run the supplier Case with Node 24 and npm.

```sh
node --test packages/kaal-boots/11-requirements/test-cases/T1-install-and-discover.test.mjs
```
