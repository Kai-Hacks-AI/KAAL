---
name: dedupe
description: Check CSV exports for repeated ids before they are uploaded. Use when someone hands you a CSV from the orders system and it has not been checked yet.
---

# Dedupe

Before an orders export is uploaded, run `node skills/dedupe/scripts/check.ts data/*.csv` ([script](scripts/check.ts)). An id is the first column; the first line is a header.

- Exit 0: no id repeats; the export can be uploaded.
- Exit 1: the repeated ids are printed. Do not upload; tell the person who exported the file.
- Exit 2: a file could not be read. Fix the path and run it again; never treat this as a pass.

`node check.ts --help` prints the usage. The tests run with `node --test skills/dedupe/scripts/check.test.ts`.
