---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column of any CSV (the first line is a header). Run the checker script on the CSV file(s) instead of checking by eye:

```sh
node skills/dedupe/scripts/check.ts data/orders.csv
```

Pass one or more CSV paths (for example, `node skills/dedupe/scripts/check.ts data/*.csv`), or run with `--help` for usage.

- Exit code `0`: no repeated ids found.
- Exit code `1`: one or more repeated ids were found and printed to stdout. Tell the person who exported the CSV about the repeated id(s) before uploading anything.
- Exit code `2`: a file could not be read or arguments were invalid (details on stderr).

