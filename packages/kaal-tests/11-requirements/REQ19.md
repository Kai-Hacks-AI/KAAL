---
id: REQ19
guid: dcae7d2e-5bb2-4db8-a2a5-0354f89f5941
---

kaal-tests ships a testing way of working an agent can follow without any kaal-tests command: a Skill that teaches it to verify an executable (a workflow step, a script, a guard) by running its real text with the environment faked, and to read the outcome as PASS, FAIL or UNKNOWN. Fakes are validated against the observed contract of the external system, not against the implementation's assumption. A decision is exercised in a successful, an unsuccessful and an inconclusive scenario. A Case that only shows code is present is not evidence that it works. When a check does not pass, its one-line failure points to the Skill that applies, and the pointer guides the investigation; it does not authorize remediation. The Skill carries one executable worked example in which a defective step is an execution ERROR when it is run (it could not run, which is not a verification FAIL) and the corrected step passes, both run for real with only the environment faked. The example needs no kaal-tests command.
