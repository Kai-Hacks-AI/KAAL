---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice by running `scripts/check.ts` on the CSV files (an id is the first column, and the first line is a header):

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

Exit codes:
- `0`: no repeated ids found.
- `1`: one or more repeated ids were found; each repeated id is printed to stdout.
- `2`: a file could not be read (or no files were provided).

If you find a duplicate, tell the person who exported it before uploading anything.
