# Skill setup: Testing

The planned outer tests live in `packages/kaal-core/test/plan/skill-setup.test.mjs`. They are immutable to DO and CHECK. They run as Cases in their permanent position and, under the Owner's ART decision, are to be executed unconditionally with RED observed as RED; until the transition lands they are run directly, as today, with no new skip, rename or inversion. Core runs a fixture command in a scratch directory to obtain real evidence; Testing's observation tooling and Engineering's composition are theirs.

| Test | Checks | Loop |
| --- | --- | --- |
| core/T2259: the Definition `payload/core/Skill-Setup.md` states the shape (`skill install`, run on purpose, idempotent by the Installation Contract, the Skill Script Contract, never an install lifecycle script), the README and AGENTS.md duty, the declared-versus-observed distinction and the evidence record; and `CASE.md` names it | core/F158, core/F159, core/F160, core/A80 | Requirements |
| core/T2260: the judge finds `lifecycle`, `command`, `readme` and `agents` from the manifest and texts alone, and a declaration alone never gives behavioural PASS: with no run evidence the behaviour is UNKNOWN | core/F158, core/F159, core/F160, core/A80 | Requirements |
| core/T2261: actual invocation of the fixture's `skill install` in a scratch project installs the Skill with exit 0 and one JSON report, a second run changes nothing, a modified file is kept and reported, and the judge passes that evidence; a fixture that declares the command but fails when run is judged FAIL on the `run` rule | core/F158, core/F160, core/A80 | Requirements |
| core/T2262: any evidence not supplied is UNKNOWN, never PASS, and the verdict is the same for two packages of different names with the same shape | core/F160, core/N37, core/A80 | Requirements |

## RED evidence

At `core/C326` all four are RED: the Definition, the judge and the reference fixture do not exist.
