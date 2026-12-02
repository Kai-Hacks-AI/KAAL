# Frontmatter structure: Intent

This is `core/C319`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. It is Core's half of the aligned Core/Foundation frontmatter PLAN the CPO asked for on 2 Dec 2026. Foundation's half is `foundation/C322` (#3725). The id is provisional until both are approved.

The Owner decided that Foundation may depend on third-party packages. The split is therefore: Foundation, the shared parser (extraction and parsing); Hosting, file access; Core, the common structure and validation of the frontmatter of Capabilities, Agents, Skills and Scripts; the capability owners, structural extensions. Core today reads through `#node/form`, which is Graph's reader delivered inside `kaal-core` (`src/frontmatter.ts`), and judges the result against schemas the Capabilities supply.

- **core/I58.** Core's common frontmatter structure for Capabilities, Agents, Skills and Scripts is stated once and judged by Core from the data a parser returns, never from text, so it does not depend on which parser produced the data. The capability owners add structural extensions through the Types they supply, which Core judges as it judges its own and never reads.

Not in this Change: Core's adoption of Foundation's parser (a separate Change; no migration is authorized); a permanent equivalence between two parsers, or a rule that any package declares no YAML dependency; Hosting's file access; the capability owners' extensions themselves.
