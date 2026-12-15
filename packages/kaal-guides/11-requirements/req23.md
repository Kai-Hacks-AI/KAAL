---
id: REQ23
guid: c83eb4b5-eac4-4f10-8a89-9710c84fc000
---

# REQ23 - Evaluation evidence is judged the same on every platform

The same evaluation evidence gives the same verdict whatever the host platform and path separator. A result file of an allowed name (`run.json`, `benchmark.json`, `grading.json`, `timing.json`) is never reported as misnamed because of the separator used in its path, and files under a run's `work/` folder stay exempt from the result-name rule on every platform. Path and file-name handling comes from the platform capability KAAL already depends on (HOSTS), not from separator characters written in GUIDES.
