---
id: REQ21
guid: 836a3edb-015c-4afe-96a3-eed1db48f69f
---

`kaal-plans verify self` is the self-check of SHARES (REQ16): no argument, no input, it runs on the deployed Skill alone and prints exactly one `kaal-shares/result@1`. The Skill ships its self-check Cases in `cases/` beside `scripts/`, and the command runs them with Node's test runner. PASS (exit 0) when every expected Case is present, ran and passed, so PLANS is operational (the command starts, prints help, judges a plan file written by the Case itself, and refuses an unknown command); FAIL (exit 1) when a shipped Case failed, including because a dependency it needs is missing; UNKNOWN (exit 2), never PASS, when the expected Case file is missing, an expected Case did not run or was skipped, or nothing ran; ERROR (exit 3) for wrong use (an argument) or a broken check. `detail` counts the Cases expected, run and passed. The self-check reads no source tree, no fixture and no other capability, and writes only to a temporary folder it removes. `help` lists it. `self` and `standard` are subcommands of `verify`, never the path of a plan file.

**Verified by:** Cases that run the command from source and on a copy of the Skill folder whose self-check Case is missing and whose self-check Case fails (TC50, TC51).
