---
id: GAP4
guid: 6fbb85bf-f353-4761-a1aa-af75fd76b993
---

# GAP4 - the verdict is reproducible from a repository revision

**Current (main):** nothing ties a judgement of the workflows to a revision.

**Target:** the same revision, judged by the same judge and standard, gives the same JSON, and the row's result carries the revision it judged (`artifact`) and the revision of main whose judge and standard decided (`judge`), and nothing that changes between runs of the same revision (no time, no run number). A person can check out the revision and run the judge by hand and get the same outcome and findings as the row recorded. No baseline file, tolerance list or exemption exists.
A declaration only: no status and no Test Case pointer.

