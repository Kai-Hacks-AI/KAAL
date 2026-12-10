---
id: GAP1
guid: 4affefff-4a5c-4977-9bfc-fa5d9bfd4ab7
---

# GAP1 - a skipped matrix row has no usable name, and the source test accepts an empty run in nobody's Case

**Current (main):** the OS row takes its name from a matrix, so skipped it reads `verify OS (${{ matrix.host }})`; the positive-evidence rule of `verify hosts` is not asserted by any Case.

**Target:** every row that may be required has a fixed name, a Case asserts that the source test fails on a missing summary, an empty run and any failed, cancelled, skipped or TODO test, and every identify, prepare and verify row states its decision or result for people and for agents.

A declaration only: no status and no Case pointer.
