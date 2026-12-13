---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (the first line is a header). Run [scripts/check.ts](scripts/check.ts) on the CSV files instead of checking them by eye:

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

- Exit `0`: no repeated ids found; safe to proceed.
- Exit `1`: repeated ids were found and printed to stdout. Tell the person who exported the CSV before uploading anything.
- Exit `2`: a file could not be read (or no files were passed). Check the file paths and try again.
