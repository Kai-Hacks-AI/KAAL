---
id: change
guid: 5d2eaf1e-e4e9-4a1c-bb7f-3e61d9223ec2
declares: [change-container, element-identity, case-placement]
---

# The Change container

A Change lives in one folder, `02-changes/CHG<n>/`, inside the package it changes. The folder holds:

- `change.md`, the record of the Change: `id`, `guid` and an optional `release`, an opaque pointer that is carried as written and never validated or resolved (a folder without one is a legacy Change, read from its `plan.md`),
- `plan.md`, the plan of the Change (its content belongs to the planning capability and it carries its own id),
- `gaps/`, one file per gap between the current truth (main) and the intended truth,
- `blocks/`, one file per need on another capability.

Nothing of a Change lives anywhere else in the package. The solution folders (`10-intent` to `15-defects`) hold the intended truth only.

## Element identity

Every element (intent, requirement, component, plan, gap, block, Case) carries an `id` for people and a `guid` for machinery in its frontmatter. The guid is a random UUID, never changed, and unique in the package. Links use the guid only. A Change is `CHG<n>`, a gap `GAP<n>` and a block `BLK<n>`, three letters like `REQ` and `NFR`. The Change folder is named by its id, and a gap or block file name starts with its id. Renaming an id never changes its guid. A Case names what it verifies with `verifies: [guid]`.

## Case placement

Change Cases sit in the Change folder, beside their gap or block. A change Case verifies a gap or a block by guid, and ceases to exist when the Change is done.

Target Cases sit beside their target: in the solution, in the same folder as every target they verify. A target Case verifies a requirement or other target, never a gap or a block, and outlives the Change.

This reference states where a Change lives and where its Cases live. What a gap or a block states is not defined here.

## Cross planning

A Block is an external need on a supplier. A Test Case that sits in a Change beside a Block (a plan Test Case) names with `verifies` the Block and, as written, the guid of a Change of the supplier: Block <-verifies- plan Test Case -verifies-> the supplier's Change. The guid is opaque: it is carried as written, never resolved, and nothing of the supplier is imported. Only a plan Test Case beside a Block may name a guid outside the package; a Test Case of the solution and a change Test Case beside a Gap verify elements of their own package only. `check` reports each guid outside the package as a REQ19 fact whose `element` is the Test Case path: `found` and `expected` are both `foreign Change guid <guid> beside a Block` where it is allowed, and otherwise `found` is `guid outside the package <guid>` and `expected` is `a guid of this package`. Delivery of your own Change is still derived from the evidence of its own verifying Test Cases, never from the supplier's Change.
