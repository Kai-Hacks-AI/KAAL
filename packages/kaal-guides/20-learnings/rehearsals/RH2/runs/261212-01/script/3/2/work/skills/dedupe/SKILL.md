---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice. Do not inspect the CSVs by eye; run [scripts/check.ts](scripts/check.ts) on the CSV files to check the first column for repeated ids (the first line is treated as a header):

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for usage details.

- Exit `0`: no repeated ids were found.
- Exit `1`: repeated ids were found and printed one per line to stdout. Tell the person who exported the CSV before uploading anything.
- Exit `2`: a file could not be read or arguments were invalid. Report the error and do not upload.
