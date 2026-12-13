---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column of each CSV (the first line is a header).

Run [scripts/check.ts](scripts/check.ts) with Node on the CSV files to check (for example, the exports in `data/`):

```sh
node scripts/check.ts <csv-file>...
```

Run `node scripts/check.ts --help` for usage details.

## Exit codes

- `0`: No repeated ids found. Safe to proceed.
- `1`: One or more repeated ids found; each repeated id is printed to stdout. Tell the person who exported the CSV before uploading anything.
- `2`: A file could not be read (or no files were provided). Check the file paths and permissions before continuing.
