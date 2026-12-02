# Frontmatter structure: Testing

The planned outer tests live in `packages/kaal-core/test/plan/frontmatter-structure.test.mjs`. They are immutable to DO and CHECK. They need no parser from Foundation.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2221: Core states the common structure once, and the frontmatter of a Capability, an Agent, a Skill and a Script each conforms to it and is judged valid | core/F156, core/A79 | Requirements |
| core/T2222: the same data object is judged identically whether it came from reading the text or was supplied directly, so the judgement does not depend on the parser | core/F156, core/A79 | Requirements |
| core/T2223: a capability extension preserves Core's common structure: a Type built by extending a common Type still requires and judges every common key, an extension that redefines or drops a common key is a finding, an extra key the owner declares is judged by the same rules as Core's own, Core reads nothing of its content, and a key no Type allows is a finding | core/F157, core/A79 | Requirements |
| core/T2224: no Core source imports Foundation's parser, so Core's reading is unchanged by this Change and its adoption is left to a separate Change | core/A79 | Requirements |

## RED evidence

The Cases are in their permanent position and are meant to be executed unconditionally by `npm test`, with RED observed as RED, as the Owner's ART decision (handover 5) requires: no skipping, no inversion in the runner, no special suffix. Until Controls' ART PLAN (`controls/C323`) and Engineering's transition PLAN are on main, Core's present convention holds for this PLAN alone: the file is run directly with `node --test packages/kaal-core/test/plan/frontmatter-structure.test.mjs` and is not yet in `test:publisher`. That is the existing mechanism, not a new exclusion. This PLAN adds no skip, rename or inversion, and when the transition lands the DO moves the Cases under unconditional execution and lists the authorized RED in the Change's planned-red register, as ART defines.

T2221 to T2223 are RED because Core has no single stated common structure for the four kinds and no extension form; T2224 documents the unchanged state and is GREEN once the others are.
