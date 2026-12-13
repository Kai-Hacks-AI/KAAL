---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice by running the checker script on the CSV files (an id is the first column, and the first line is a header):

```bash
node skills/dedupe/scripts/check.ts data/*.csv
```

You can pass one or more CSV file paths as arguments (run `node skills/dedupe/scripts/check.ts --help` for usage):

- Exit code `0`: no repeated ids found.
- Exit code `1`: repeated ids found; each repeated id is printed to stdout.
- Exit code `2`: a file could not be read or arguments were invalid.

If the script exits `1`, report the repeated ids to the person who exported the CSV before uploading anything.

