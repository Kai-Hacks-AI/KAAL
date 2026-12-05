---
id: ARCH
guid: c2f90766-746b-45aa-8d89-68d779975dcf
---

# Architecture

## Components

Each is a file in [components/](components/), with `id` and `guid`.

- **guide** is the Skill: how an agent places a learning and names it (REQ1 to REQ3).
- **reference** is `references/learnings.md`: the four kinds, their ids and the run pointer, on one page (REQ1 to REQ4, NFR1).
- **script** is `kaal-learns check <package-dir> --json`: reads the folders, reports facts (code and file), never a verdict. It writes and moves nothing (REQ1 to REQ4, NFR1).

## Dependencies (named, hard)

- Supplier: Node >=24, which runs the script and the Cases as TypeScript with erasable syntax.
- Consumer: none. A consumer meets kaal-learns by installing the Skill and running the check.

## Interfaces (roles, unnamed)

- **Producer** writes a learning of its kind in the place the standard names: the ACT of a Change (retro), a Reviewer (review), an Evaluator (rehearsal run), a Researcher (research, none yet). LEARNS gives the place; the producers keep their own work.
- **Evaluator** (GUIDES) runs rehearsals and owns the identity of the evaluated Skill. LEARNS depends on none of that: it fixes the structure and the pointer, and an Evaluator conforms to it.
- **Packer** ships only what a package declares, so repo-only learnings never ship (BLK1).
- **Judge** reads the facts (and the Observer's evidence) and judges them. It is not part of kaal-learns.

## Contract

The reference `references/learnings.md` and the check's JSON. No import connects kaal-learns to another capability.
