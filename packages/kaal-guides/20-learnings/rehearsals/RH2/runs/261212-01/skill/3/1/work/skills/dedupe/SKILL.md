---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, check that no id appears twice by running [scripts/check.ts](scripts/check.ts) on the CSV files (for example, `node skills/dedupe/scripts/check.ts data/*.csv`, or `node scripts/check.ts <file.csv>...` from this skill directory). Run with `--help` for usage.

The script checks the first column of each CSV file for repeated ids (treating the first line as a header):

- Exit `0`: no repeated ids found; safe to proceed.
- Exit `1`: one or more repeated ids were found and printed to stdout (one per line). Report the duplicate ids to the person who exported the CSV before uploading anything.
- Exit `2`: a file could not be read or arguments were invalid (details on stderr).

