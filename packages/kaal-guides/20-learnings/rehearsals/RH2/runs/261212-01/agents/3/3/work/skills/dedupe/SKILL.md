---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (the first line is a header). Do not check the files by eye; run the check script against the CSV files in `data/`:

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details. The script exits `0` when no id repeats, exits `1` and prints each repeated id when duplicates are found, and exits `2` if a file cannot be read.

If you find a duplicate, tell the person who exported it before uploading anything.
