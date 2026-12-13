---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (the first line is a header). Do not inspect CSVs by eye; run the bundled check script on the CSV file(s) instead:

```sh
node skills/dedupe/scripts/check.ts <file.csv> [file2.csv ...]
```

For example:

```sh
node skills/dedupe/scripts/check.ts data/orders.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

Exit codes:
- `0`: No repeated ids found. Safe to proceed.
- `1`: One or more repeated ids were found; each repeated id is printed to stdout. Tell the person who exported the CSV before uploading anything, and include the repeated ids.
- `2`: A file could not be read or arguments were invalid (details on stderr). Fix the path or permissions and re-run before uploading.

