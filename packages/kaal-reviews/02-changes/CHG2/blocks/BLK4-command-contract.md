---
id: BLK4
guid: ea99db25-253a-466a-baba-42c9fb93fdc0
from: Command contract supplier
---

# BLK4 - command contract

**Need:** A common command contract for kaal-reviews: exit codes, structured output, diagnostics, and the distinction between execution status, evidence outcomes and judgement conclusions.

**Why:** A consumer composes capabilities by their commands and JSON. `validate` must follow one contract shared by all capabilities, not a private one.

A block only declares the need: no status, no evidence, and it names no Case. It executes nothing. kaal-reviews names no solution and no owner. The supplier is expected to be SHARES, which does not exist yet; until its Case guid is confirmed the need is UNKNOWN.
