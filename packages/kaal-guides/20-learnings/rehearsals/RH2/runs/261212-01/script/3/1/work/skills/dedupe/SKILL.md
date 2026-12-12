---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice. Run [scripts/check.ts](scripts/check.ts) on the CSV files instead of checking them by eye; it checks the first column of each CSV (skipping the first header line) for repeated ids:

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

- Exit `0`: no repeated ids found; safe to upload.
- Exit `1`: one or more repeated ids were found and printed to stdout. Tell the person who exported the CSV before uploading anything.
- Exit `2`: a file could not be read (or no files were provided). Fix the path or permissions and re-run before uploading.

