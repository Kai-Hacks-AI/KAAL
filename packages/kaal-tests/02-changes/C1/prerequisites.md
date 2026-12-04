# Prerequisites (needs, not solutions)

kaal-tests owns the observer, reporter and guide. It cannot succeed without the following, which it does not own. Each is a need: no solution is prescribed and no owner's folder is named. Agents of the capabilities that own them can place these where they belong.

| Id | Need | Why | Met when | Blocks |
|---|---|---|---|---|
| P1 | A repeatable build of the shipped content into `dist`, from `13-source`. | What ships must be derived from source, not assembled by hand. | The same commit builds `dist` with the same content digest. | Packing, REQ5 deployment, any delivery. |
| P2 | Packing from `dist`, with the digest and the tool revision recorded. | The bytes consumers receive must be identifiable and reproducible. | A tarball is packed from `dist` and its integrity and the packing tool's revision are recorded. | Confirming any delivery. |
| P3 | Deployment into a consumer by an Installer, covering init and the pointer from the agent's instructions to the skill. | kaal-tests ships a skill; putting it where an agent finds it is not its job. | A consumer gets the shipped skill deployed and reachable from its agent instructions with no kaal-tests-specific installer code. | REQ5 and the intent's verification. |
| P4 | A method to evaluate a Skill with and without it, recording agent, model, runtime and digest. | REQ5 is a claim about agent behaviour and can only be verified by observing agents. | An eval of `RH<n>` (definition plus runs) can be run and its records kept under `20-learnings/rehearsals/`. | REQ5 and the intent's verification. |
| P5 | A runtime with Node >=24 where runs are recorded with their `node --version`. | The supplier dependency; the event shapes were observed on Node 22 only. | Fixture runs on Node >=24 are recorded. | Claiming REQ1 to REQ4 and NFR4 hold on the supported runtime. |

Until the needs are met this Change is blocked and nothing is built. REQ5 and the intent's verification stay UNKNOWN until P3 and P4 are met, and the observations are recorded as seen on the runtime that ran them until P5 is met.
