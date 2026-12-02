# Frontmatter structure: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F156** [core/I58]: Core states the common structure of the frontmatter of Capabilities, Agents, Skills and Scripts in one place, as the schema form it already judges (`src/frontmatter.ts`), and judges it from the data a reader returns, never from text. The judgement of a given data object is the same whichever reader produced it. A capability owner adds its structural extensions through the Types it supplies, and Core does not read them.
- **core/F157** [core/I58]: Where Foundation's subset reader accepts an input, Core's full YAML reader returns identical data for it. Where the subset refuses an input, Core's reader either refuses it too, or accepts it as full YAML, and the difference is named by the subset's refusal, never a different value for the same input. The shared corpus is the inputs of `foundation/T2235` (scalars, a quoted string and an inline list, under LF, CRLF and a byte order mark) and `foundation/T2236` (the seven refused inputs), cited by those ids.
