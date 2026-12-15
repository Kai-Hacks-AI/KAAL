---
name: dedupe
description: Check CSV exports for duplicate ids before they are uploaded. Use when someone hands you a CSV from the orders system.
---

# Dedupe

Before an orders export is uploaded, make sure no id appears twice. Open each CSV in `data/` and look through the first column for repeated ids by eye; an id is the first column, and the first line is a header.

If you find a duplicate, tell the person who exported it before uploading anything.
