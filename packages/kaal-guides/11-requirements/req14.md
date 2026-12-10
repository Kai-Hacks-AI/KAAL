---
id: REQ14
guid: 14c11125-81f3-4518-a96d-de40b3dcb8cb
---

# REQ14 - `kaal-guides verify self` shows that the installed GUIDES works

`kaal-guides verify self` runs the self-check Test Cases that the Skill ships, on the deployed Skill alone, and answers with a `kaal-shares/result@1` result. They prove that the installed command starts, that it judges a valid Skill PASS, an invalid Skill FAIL and a missing location ERROR, and that its answers conform to SHARES, judged with the authoritative SHARES contract (`interpretRun`), not with field assertions of their own. The Skill carries the list of Test Cases it expects. PASS means every expected Test Case ran ok. A Test Case that failed is FAIL. A missing Test Case file, an expected Test Case that did not run ok, a skipped one, one marked `todo`, a runner that ended abnormally (a non-zero exit or a signal) with no observed failure, or none at all is UNKNOWN (exit 2), never PASS: observed failure is FAIL, missing evidence is UNKNOWN. `verify self` reads no source tree, runs no Test Case of the package's own source, and judges no Skill it was not given; it is the outward command's counterpart ([REQ4](req4.md)): `verify skill <location>...` judges Skills, `verify self` judges GUIDES.

The permanent Test Case that drives the built command is added by the Change that delivers it ([CHG8](../02-changes/CHG8/plan.md)).
