---
id: change
guid: 5d2eaf1e-e4e9-4a1c-bb7f-3e61d9223ec2
declares: [change-container, case-placement]
---

# The Change container

A Change lives in one folder, `02-changes/CHG<n>/`, inside the package it changes. The folder holds:

- `plan.md`, the plan of the Change,
- `gaps/`, one file per gap between the current truth (main) and the intended truth,
- `blocks/`, one file per need on another capability.

Nothing of a Change lives anywhere else in the package. The solution folders (`10-intent` to `15-defects`) hold the intended truth only.

Every element of the container (plan, gap, block, Case) carries an `id` for people and a random `guid` for machinery in its frontmatter. Links use the guid.

A Change is `CHG<n>`, a gap `GAP<n>` and a block `BLK<n>`, three letters like `REQ` and `NFR`. The Change folder is named by its id, and a gap or block file name starts with its id. Renaming an id never changes its guid.

## Case placement

Change Cases live in the Change folder. A change Case verifies a gap or a block by guid, and ceases to exist when the Change is done.

Target Cases live in the solution, in `11-requirements/test-cases/`. A target Case verifies a requirement or other target, never a gap or a block, and outlives the Change.

This reference states where a Change lives and where its Cases live. What a gap or a block states is not defined here.
