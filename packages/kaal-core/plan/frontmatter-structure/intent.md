# Frontmatter structure: Intent

This is `core/C319`, a PLAN Change. It ships no code. A DO turns its planned tests GREEN. It is Core's half of the aligned Core/Foundation frontmatter PLAN the CPO asked for on 2 Dec 2026. Foundation's half is `foundation/C322` (#3725). The id is provisional until both are approved.

Core reads the frontmatter of its artifacts through `#node/form`, which is Graph's reader delivered inside `kaal-core` (see `src/frontmatter.ts`), and judges the result against the schemas the Capabilities supply. Foundation proposes a strict, dependency-free subset reader of its own. The Owner's split is: Foundation, pure extraction and parsing; Hosting, file access; Core, the common YAML structure for Capabilities, Agents, Skills and Scripts; the capability owners, structural extensions.

- **core/I58.** Core's common frontmatter structure for Capabilities, Agents, Skills and Scripts is stated once, judged by Core, and the same whichever reader produced the data. Foundation's subset reader and Core's full YAML reader agree wherever both accept an input, and where the subset refuses, it says so by name, so the difference is visible and never a silent mismatch.

Not in this Change: any migration of Core, Graph or another package to Foundation's reader; any new Foundation dependency (Foundation's own N2 holds: no YAML library lands in Foundation); any change to Hosting's file access; the capability owners' structural extensions.
