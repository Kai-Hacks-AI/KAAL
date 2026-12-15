---
id: REQ26
guid: d7b60461-5ab4-4e10-a3e1-eb678b9095bc
---

The package states its intent in `10-intent/intent.md` at the package root, each intent with an `id` and a `guid` in frontmatter, so that an eval of the package can derive its tasks from it. The folder is not listed in `files` of `package.json`: it is repository-side input and never ships.
