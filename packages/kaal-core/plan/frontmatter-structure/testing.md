# Frontmatter structure: Testing

The planned outer tests live in `packages/kaal-core/test/plan/frontmatter-structure.test.mjs`. They are immutable to DO and CHECK. The shared corpus is cited from `foundation/T2235` and `foundation/T2236` (Foundation's PLAN #3725); Foundation's reader is loaded when it is delivered, and until then the Cases that need it are RED, held to Foundation's DO.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2221: for the inputs of foundation/T2235, Core's reader returns the same data as the known answers, under LF, CRLF and a byte order mark | core/F157, core/A79 | Requirements |
| core/T2222: for the seven refused inputs of foundation/T2236, Core's reader refuses or reads them as full YAML, and never returns data that differs from what the full reading of that text gives; the subset's refusal is named | core/F157, core/A79 | Requirements |
| core/T2223: the schema judgement of one data object is identical whichever reader produced it, for a Capability, an Agent, a Skill and a Script frontmatter | core/F156, core/A79 | Requirements |
| core/T2224: Core's `package.json` still declares `yaml` and no import of Foundation's reader exists in Core's sources, and Foundation's manifest declares no YAML dependency | core/F156, core/A79 | Requirements |

## RED evidence

Run with `node --test packages/kaal-core/test/plan/frontmatter-structure.test.mjs`, outside Core's `npm test` until the DO. All four are RED at `core/C319`: Foundation's `lib/frontmatter.mjs` is not delivered, and the common structure is not yet stated.
