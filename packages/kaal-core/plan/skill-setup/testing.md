# Skill setup: Testing

The planned outer tests live in `packages/kaal-core/test/plan/skill-setup.test.mjs`. They are immutable to DO and CHECK. They run as Cases in their permanent position and, under the Owner's ART decision, are to be executed unconditionally with RED observed as RED; until the transition lands they are run directly, as today, with no new skip, rename or inversion.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2259: the Definition `payload/core/Skill-Setup.md` states the shape: the command `skill install`, run on purpose, idempotent by the Installation Contract, following the Skill Script Contract, never by an install lifecycle script; and `CASE.md` names it | core/F158, core/A80 | Requirements |
| core/T2260: the judge finds `lifecycle` when `install`, `postinstall` or `prepare` runs the setup command, and `command` when the manifest exposes no `skill install` | core/F158, core/A80 | Requirements |
| core/T2261: the judge finds `readme` or `agents` when either text omits the command or the statement that the Skill is not installed until it runs, and passes when both state it | core/F159, core/A80 | Requirements |
| core/T2262: the verdict is the same for two packages of different names with the same shape, and any fact not supplied is UNKNOWN, never PASS | core/F160, core/N37, core/A80 | Requirements |

## RED evidence

At `core/C326` all four are RED: the Definition and the judge do not exist.
