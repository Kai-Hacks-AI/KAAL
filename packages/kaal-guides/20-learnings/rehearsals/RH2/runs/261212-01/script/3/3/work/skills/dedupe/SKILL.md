---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice. Run [scripts/check.ts](scripts/check.ts) on the CSV files instead of checking them by eye:

```bash
node skills/dedupe/scripts/check.ts <file.csv> [file2.csv ...]
```

For example, to check exports in `data/`:

```bash
node skills/dedupe/scripts/check.ts data/*.csv
```

The script treats the first line of each file as a header and checks the first column for repeated ids. Run with `--help` for usage details.

## Exit codes

- `0`: No repeated ids found.
- `1`: One or more repeated ids found; each repeated id is printed to stdout. Tell the person who exported the CSV about the repeated ids before uploading anything.
- `2`: A file could not be read (or no files were provided).
