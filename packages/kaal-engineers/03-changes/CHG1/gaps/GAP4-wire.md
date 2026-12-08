---
id: GAP4
guid: dcc4ae0a-df79-4428-b7c7-0816720fabde
targets: [9db4e00d-8223-4040-a906-23aeef432ac9]
---

# GAP4 - wire

**Targets:** REQ4

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** `kaal-engineers wire SOURCE TARGET` installs the workflow source at the target byte-identical, then checks that the live copy equals the source, and returns a SHARES result: `PASS` when the target equals the source afterwards, `FAIL` when it differs afterwards, `UNKNOWN` when the source is missing or unreadable, `ERROR` (3) on wrong usage. With `--check` it only compares and writes nothing, so a consumer can detect drift of the live copy. It never commits, pushes or opens a pull request: that stays with the consumer.
