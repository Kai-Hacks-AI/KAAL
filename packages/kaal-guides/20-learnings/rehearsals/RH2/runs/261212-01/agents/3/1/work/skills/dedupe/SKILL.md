---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice. Run the check script on the CSV files to verify (for example, all CSVs in `data/`):

```sh
node skills/dedupe/scripts/check.ts data/*.csv
```

Run `node skills/dedupe/scripts/check.ts --help` for full usage details.

- Exit `0`: no repeated ids were found; the export is safe to upload.
- Exit `1`: one or more ids repeat (each repeated id is printed to stdout); tell the person who exported it before uploading anything.
- Exit `2`: a file could not be read or the command was invoked incorrectly; fix the path or permissions and re-run.
