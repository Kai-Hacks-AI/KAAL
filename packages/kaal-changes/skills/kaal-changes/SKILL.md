---
name: kaal-changes
description: Place a Change in a package so its plan, gaps, blocks, ids and Cases can be found. Use when planning or recording a move from a package's current state to its intended state.
---

# Place a Change

A Change moves a package from its current truth (main) to its intended truth (the solution folders). Place it by the standard in [the Change container](references/change.md):

1. Create `02-changes/C<n>/` with `plan.md`, `gaps/` and `blocks/`. Keep Change content nowhere else.
2. Write the intended truth into the solution folders (`10-intent` to `15-defects`) as it will be, with no Change ids or change talk. The Change folder holds only the delta.
3. Give every element an `id` and a random UUID `guid` in its frontmatter. Link by guid.
4. A gap says what differs and declares `targets` (guids of the requirements or intent it closes). A block names a need on another capability, with no status and no owner.
5. Put Cases where the standard says: a Case that tests the target sits beside its target, in the same folder as every target it verifies (a requirement's Case in `11-requirements/`, the intent's Case in `10-intent/`); a Case that only tests the Change sits beside its gap or block, in the Change folder.

kaal-changes declares the container. It does not run Cases, judge whether a Change is blocked, ready or done, or say what a gap states. Run the conformance Cases (`dist/11-requirements/K*.test.js` and `dist/10-intent/K7.test.js`) with Node 24 against your package by setting `KAAL_CHANGES_TARGET`. A package where no Change is found is UNKNOWN, not conformant.
