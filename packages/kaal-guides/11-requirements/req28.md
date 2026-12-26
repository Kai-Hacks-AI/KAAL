---
id: REQ28
guid: 45e85527-cd61-490d-860d-fe97bacfb1df
---

# REQ28 - A declared exploratory evaluation may set its repetitions per task

An evaluation that declares itself exploratory (REQ27) may state, for a task, how many fresh runs each executed arm makes for that task, instead of one count for every task. The task's own count applies to that task's cells and to the measurement of any contrast declared for it; a task without its own count uses the evaluation's count. A count is a whole number of at least 1. A task-specific count in an evaluation that does not declare itself exploratory is refused, so the default of three repeats for authoring tasks cannot be weakened by it. The total of cells a run must hold is derived from these counts and from the declared equivalent arms, never assumed; a missing cell stays UNKNOWN, and a cell outside the declared counts is a contradiction. Nothing in this changes an existing evaluation, verdict or the exploratory statement that the result is not a qualification.
