---
id: GAP4
guid: 
---

# GAP4 - the JSON result is a job output only, and the summary does not say where it is or how an agent fetches it.

**Current (main):** the row uploads the JSON as the artifact `workflow-judgement` of the run, and the summary ends with one fixed line `For agents:` naming the artifact, how to fetch it (`gh run download <run id> -n workflow-judgement`), the standard file with its revision, and that each finding carries its standard item, location, expected and observed. The line is the same in every run, so an agent can rely on it.

**Target:** 89d23415-f8f3-47e1-8659-cf886b1fd59a

A declaration only: no status and no Test Case pointer.
