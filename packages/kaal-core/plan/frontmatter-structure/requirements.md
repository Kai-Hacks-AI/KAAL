# Frontmatter structure: Requirements

Each Requirement names, in brackets, the Intents it serves.

## Functional

- **core/F156** [core/I58]: Core states the common structure of the frontmatter of Capabilities, Agents, Skills and Scripts in one place, as the schema form it already judges (`src/frontmatter.ts`), and judges it from the data object a parser returns. The judgement of a given data object is the same whichever parser produced it, and the same text read to the same data is judged the same.
- **core/F157** [core/I58]: A capability owner's structural extension is a Type the owner supplies, in the form Core already accepts. Core judges it by the same rules as its own Types and reads nothing of its content. A key neither the common structure nor a supplied Type allows is a finding, never silently accepted.
