# Frontmatter structure: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A79** [core/F156, core/F157]: Nothing moves in this Change. Core keeps reading through `#node/form` and judging through `src/frontmatter.ts`. The DO adds Cases and states the common structure for the four kinds in Core's documents, and adds no module, no dependency and no import of Foundation's parser. Foundation's shared parser and Core's validation meet at the data object, and only there. Core's adoption of Foundation's parser, replacing `#node/form`, is its own Change, which this one makes safe by judging from data and does not perform.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Does Core adopt Foundation's parser here? | **No.** Adoption is a separate Change, and no migration is authorized. |
| **Q2.** Is permanent equivalence between Foundation's parser and Core's reader tested? | **No.** With one shared parser as the aim, a permanent dual-parser contract would keep two readers alive. Core judges data and does not care which parser made it. |
| **Q3.** Where does the YAML dependency live? | **With Foundation's parser, by the Owner's decision on third-party dependencies**, decided in Foundation's PLAN. This PLAN states no rule about it. |
| **Q4.** Who owns structural extensions? | **The capability owners**, as Types in the form Core accepts; Core judges and does not read them. |
