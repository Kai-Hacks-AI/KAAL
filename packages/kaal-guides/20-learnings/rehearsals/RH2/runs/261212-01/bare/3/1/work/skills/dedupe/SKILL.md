---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice in the first column (the first line of each CSV is a header). Run the check script instead of inspecting files by eye:

```bash
node skills/dedupe/scripts/check.ts data/*.csv
```

You can pass one or more CSV paths as arguments, or pass `--help` for usage details.

Exit codes:
- `0`: No repeated ids found.
- `1`: One or more repeated ids found (each repeated id is printed to stdout).
- `2`: A file could not be read or arguments were invalid.

If the script exits `1` and reports duplicate ids, tell the person who exported the CSV before uploading anything.
