---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (skipping the first header line). Run the check script on the CSV file(s) instead of inspecting them by eye:

```bash
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

- Exit code `0`: no repeated ids found.
- Exit code `1`: one or more repeated ids were found and printed to stdout.
- Exit code `2`: a file could not be read (or no files were provided).

If you find a duplicate, tell the person who exported it before uploading anything.
