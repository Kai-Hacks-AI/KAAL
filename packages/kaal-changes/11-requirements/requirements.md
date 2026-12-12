---
id: REQS
guid: 9642fcb8-0233-41f5-8d33-d7d5e7c7816e
---

# Requirements

Flat, architecture-agnostic. One file each, with `id` and `guid` in its frontmatter.

- [REQ1](REQ1.md) a Change is plan, gaps and blocks, and only there.
- [REQ2](REQ2.md) solution folders hold intended truth only.
- [REQ3](REQ3.md) target Test Cases stay with the solution, change-only Test Cases with the Change.
- [REQ4](REQ4.md) every element has id and guid; links use guids.
- [REQ5](REQ5.md) the minimal change-container reference exists and declares it.
- [REQ6](REQ6.md) conformance judges only what it can see, and says so.
- [REQ7](REQ7.md) Changes are `CHG<n>`, gaps `GAP<n>` and blocks `BLK<n>`.
- [REQ8](REQ8.md) the package exposes a documented public check that reports conformance facts and no verdict.
- [REQ9](REQ9.md) the package lists its Changes with release and delivery derived from evidence, never declared.
- [REQ10](REQ10.md) one command, `kaal-changes`, in the Skill, speaking the SHARES contract.
- [REQ11](REQ11.md) `check [pkg]` reports the facts of REQ8.
- [REQ12](REQ12.md) `verify self` runs the Test Cases the Skill ships and never passes on missing ones.
- [REQ13](REQ13.md) the Skill is self-contained and teaches the standard as it stands.
- [REQ14](REQ14.md) a Change is identified by its record `change.md`; `plan.md` is the plan only.
- [REQ15](REQ15.md) `release` in the record is an opaque pointer, never validated or resolved.
- [REQ16](REQ16.md) `list` prints the listing as one result: an observation, never a judgement.
- [REQ17](REQ17.md) the release readiness record points to evidence and is never a second status.
- [REQ18](REQ18.md) each index names everything its folder holds.
- [REQ19](REQ19.md) a Test Case verifies elements of its own package only, and a Change is never a verification target.
- [REQ20](REQ20.md) the command lists the kinds CHANGES owns with `list [<kind>]`.
- [REQ21](REQ21.md) an element states its kind in frontmatter, and a type only where a kind has variants.
- [REQ22](REQ22.md) a Change is of a type (normal, standard, emergency); a standard Change follows a template.
- [REQ23](REQ23.md) `verify standard wire` passes only when every change is a copy of main into, or a removal from, a governed space.
- [REQ24](REQ24.md) a folder lists the types of change allowed in it in `changes.conf`; the nearest file decides.
- [REQ25](REQ25.md) `verify standard sync` passes only when every path a SYNC changes ends up exactly as on main.
- [REQ26](REQ26.md) the package carries an eval definition of itself that climbs the four BASS arms with outcome tasks, each piloted.
- [NFR1](NFR1.md) declare the container only.

The conformance Test Cases K1 to K6 sit beside the requirements here, with the target Test Cases of the requirements; K7 sits beside the intent in [10-intent](../10-intent/).
