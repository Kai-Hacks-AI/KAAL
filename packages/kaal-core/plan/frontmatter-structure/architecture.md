# Frontmatter structure: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A79** [core/F156, core/F157]: Nothing moves. Core keeps reading through `#node/form` and judging through `src/frontmatter.ts`; the YAML dependency stays Core's (`yaml`, already declared) and Graph's. The DO adds Cases only, plus the statement of the common structure in Core's documents, and adds no module, no dependency and no import of Foundation's reader. Equivalence is shown in Core because only Core carries `yaml`: a Case reads each corpus input through Core's reader and through Foundation's `frontmatter` when it is delivered, and compares data. Foundation's own N2 means no YAML dependency lands in Foundation.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Does Core adopt Foundation's reader? | **Not in this Change.** Adoption is a migration, and none is authorized. This Change makes the two readers' agreement a tested fact so that a later migration is a safe decision. |
| **Q2.** Does the schema judgement depend on the reader? | **No.** It is a function of the data object, so either reader feeds it. Case T2223 proves it by feeding both. |
| **Q3.** Do separate exports stop npm installing a declared YAML dependency? | **No.** A declared dependency installs for the package that declares it, whatever it exports. Core keeps its own; Foundation declares none (foundation N2). |
| **Q4.** Where full YAML goes beyond the subset (anchors, tags, block style, multi-line scalars)? | **Stays with Core and Graph.** The subset refuses it by name; Core reads it. |
