---
name: kaal-changes
description: Place a Change in a package so its plan, gaps, blocks, ids and Cases can be found. Use when planning or recording a move from a package's current state to its intended state.
metadata:
  id: kaal-changes
  guid: c5e96027-c2c5-4c34-912f-431cc95a02f8
---

# Place a Change

A Change moves a package from its current truth (main) to its intended truth (the solution folders). Place it by the standard in [the Change container](references/change.md):

1. Create `02-changes/CHG<n>/` with `change.md` (id `CHG<n>`, guid, optional `release`), `plan.md`, `gaps/` and `blocks/`. Keep Change content nowhere else.
2. Write the intended truth into the solution folders (`10-intent` to `15-defects`) as it will be, with no Change ids or change talk. The Change folder holds only the delta.
3. Give every element an `id` and a random UUID `guid` in its frontmatter. Link by guid. A Change is `CHG<n>`, a gap `GAP<n>` and a block `BLK<n>`.
4. A gap says what differs and declares `targets` (guids of the requirements or intent it closes). A block names a need on another capability, with no status and no owner.
5. Put Cases where the standard says: a Case that tests the target sits beside its target, in the same folder as every target it verifies (a requirement's Case in `11-requirements/`, the intent's Case in `10-intent/`); a Case that only tests the Change sits beside its gap or block, in the Change folder.

Check a package against the standard with `kaal-changes check [package]`: it reports facts (`rule`, `element`, `found`, `expected`) and never a verdict. A package in which no Change is found is UNKNOWN (exit 2), not conformant. `kaal-changes list [<kind>] [--package <dir>] [--report <file>] [--open]` lists the objects CHANGES owns, the kinds `change` and `gap` (both, grouped, with no kind; any other kind is an ERROR that names them). A Change comes with its `release` and a `delivered` derived from the Observer report you pass in (UNKNOWN without one, or without a Gap); a Gap is found by `kind: gap` in its frontmatter wherever it is kept, with `change` null when no Change holds it. State `kind:` in a record and in a Gap; `type` is only the variant of a Change (normal, standard, emergency). It observes and never judges. `kaal-changes verify self` runs the self-check Cases this Skill ships and shows that the command works where it is installed. `kaal-changes help` lists both.

Types of Change: `change.md` may state `type: normal | standard | emergency` (absent means normal); a standard Change names `template: wire` or `template: sync`. A folder says which types may change in it in `<folder>/.kaal/config/changes.conf` (tokens `normal`, `emergency`, `standard:<template>`, nearest file wins, the base governs). `kaal-changes verify standard wire --base <dir> --head <dir>` judges a WIRE on two checked-out trees: every change must lie in a space listing `standard:wire` and be a copy of a file of the base (or a removal there). `kaal-changes verify standard sync --base <dir> --head <dir> --main <dir> [--ancestor <dir>]` judges a SYNC, the mirror of `wire`: every changed path must end up exactly as on main, and a removal is main's only when the ancestor tree held the path (no ancestor: UNKNOWN); SYNC first, change second, so a conflicted path takes main's version and your own content comes back as a normal change. A type or template without a verifier (`verify emergency`) is UNKNOWN, never PASS. Conformance is not authorization.

kaal-changes declares the container. It does not run your Cases, judge whether a Change is blocked, ready or done, or say what a gap states.

Cross planning is negotiation, not verification: a Block may reference a Gap of another capability, which commits neither side. A Test Case verifies a Gap, a Block or a Plan of its own package only; `check` reports a guid outside the package, or a Change used as a verification target, as a REQ19 fact (guid as written, never resolved). See `references/change.md`.
