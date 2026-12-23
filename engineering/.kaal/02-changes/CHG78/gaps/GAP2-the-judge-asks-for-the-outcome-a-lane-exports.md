---
id: GAP2
guid: 1ca43345-9648-48bf-832f-a413b1a3eef8
---

# GAP2 - nothing asks that a lane's exported outcome reaches the aggregate

**Current (main):** the judge checks that the helper receives each lane's job result and nothing about an outcome.

**Target:** a lane that declares the job output `outcome` must have it passed in the helper call; an aggregate that drops it is an item 11 FAIL, and workflows whose lanes export nothing are judged as before.

A declaration only: no status and no Test Case pointer.
