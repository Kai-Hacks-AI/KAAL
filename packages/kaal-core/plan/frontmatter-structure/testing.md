# Frontmatter structure: Testing

The planned outer tests live in `packages/kaal-core/test/plan/frontmatter-structure.test.mjs`. They are immutable to DO and CHECK. They need no parser from Foundation.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2221: Core states the common structure once, and the frontmatter of a Capability, an Agent, a Skill and a Script each conforms to it and is judged valid | core/F156, core/A79 | Requirements |
| core/T2222: the same data object is judged identically whether it came from reading the text or was supplied directly, so the judgement does not depend on the parser | core/F156, core/A79 | Requirements |
| core/T2223: a capability owner's supplied Type is judged by the same rules as Core's own, Core reads nothing of its content, and a key no Type allows is a finding | core/F157, core/A79 | Requirements |
| core/T2224: no Core source imports Foundation's parser, so Core's reading is unchanged by this Change and its adoption is left to a separate Change | core/A79 | Requirements |

## RED evidence

Run with `node --test packages/kaal-core/test/plan/frontmatter-structure.test.mjs`, outside Core's `npm test` until the DO. T2221 to T2223 are RED because Core has no single stated common structure for the four kinds; T2224 documents the unchanged state and is GREEN once the others are, and is held with them.
