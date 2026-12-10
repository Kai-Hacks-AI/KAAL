---
id: GAP24
guid: de56d4da-4178-4c79-a97a-46b887d90221
targets: [07185a14-0fed-4c04-b175-673d5aeb5cca]
---

# GAP24 - a retired verb in a shipped file

**Targets:** REQ21.

**Current (main and the published rc.0):** `skills/kaal-shares/references/external-eval.json` still tells an evaluator that a command's result "passes `kaal-shares check`", the verb REQ19 retired (finding F1 of the RH3 run 261208-01, non-blocking). TC315 scans only `libs/` and `scripts/`, so nothing found it.

**Target:** no shipped file names a retired verb, and the Case that says so reads every shipped file.
