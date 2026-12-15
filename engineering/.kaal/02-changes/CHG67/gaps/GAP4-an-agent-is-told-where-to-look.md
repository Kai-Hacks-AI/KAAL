---
id: GAP4
guid: 89d23415-f8f3-47e1-8659-cf886b1fd59a
---

# GAP4 - an agent is not told where the judgement is or how to fetch it

**Current (main):** the JSON result is a job output only, and the summary does not say where it is or how an agent fetches it.

**Target:** the row uploads one file, the judgement, as the artifact `workflow-judgement` of the run, and that file is the same value as the job output `result` and the source of the summary (it holds the revision judged and the revision of the judge); a failure to write or upload it is ERROR, never a success (CHG66). The summary ends with one fixed line `For agents:` naming the artifact, how to fetch it (`gh run download <run id> -n workflow-judgement`), the standard file with its revision, and that each finding carries its standard item, location, expected and observed. The line is the same in every run.

A declaration only: no status and no Test Case pointer.
