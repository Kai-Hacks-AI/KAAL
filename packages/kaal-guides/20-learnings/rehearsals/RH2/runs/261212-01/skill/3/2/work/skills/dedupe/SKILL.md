---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (the first line is a header).

Run [scripts/check.ts](scripts/check.ts) with Node.js on the CSV files to check (for example, the CSVs in `data/`):

```sh
node <path-to-this-skill>/scripts/check.ts <csv-file> [<csv-file> ...]
```

Run `node <path-to-this-skill>/scripts/check.ts --help` for usage details.

Exit codes:
- `0`: no id repeats; safe to proceed.
- `1`: one or more ids repeat; each repeated id is printed to stdout. Tell the person who exported it before uploading anything.
- `2`: a file could not be read (or no files were provided).

