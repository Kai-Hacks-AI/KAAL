---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in any CSV. An id is the first column, and the first line of each file is a header.

Run [scripts/check.ts](scripts/check.ts) with Node, passing the CSV file paths as arguments (for example, `node skills/dedupe/scripts/check.ts data/*.csv` or `node <skill-dir>/scripts/check.ts <file>...`). Run with `--help` to see usage details.

Interpret the exit code:

- `0`: No repeated ids found; the file(s) are safe to upload.
- `1`: One or more repeated ids were found and printed to stdout. Do not upload; report the repeated ids to the person who exported the CSV.
- `2`: A file could not be read (or no files were provided). Fix the path or permissions and run the check again.

