---
id: GAP1
guid: 7857ce89-1132-4045-aaa3-2e641230ed0f
targets: [c83eb4b5-eac4-4f10-8a89-9710c84fc000]
---

# GAP1 - Run paths are judged by separator characters

The result-name rule and the `work/` exemption in `judgeRuns` split on `/`. On a host whose paths use `\` the rule flags allowed result names and misses the exemption. KHAI PLAYS #45 and #47 recorded the false diagnostics.
