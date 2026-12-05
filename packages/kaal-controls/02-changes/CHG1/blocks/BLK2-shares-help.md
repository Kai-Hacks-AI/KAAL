---
id: BLK2
guid: a09f326b-1ee6-4d11-a9ee-78afb1e2a093
from: SHARES
---

# BLK2 - mandatory help through SHARES

**Need:** A common help facility every KAAL command uses.

**Why:** `kaal-controls help` is mandatory (REQ7) and CONTROLS writes no help machinery of its own.

**The need, stated precisely:** SHARES declares and supplies `help` for a command (usage, inputs, exit codes as the contract states them), so a command's help is the same through its own bin and through BOOTS registration. SHARES exposes `isHelpRequest(args)` and `helpText({command, purpose, usage, examples})`, answering `help`, `--help` and `-h` with exit 0 (SHARES REQ7). The supplier owns the format.

A block only declares the need. It carries no status and no evidence.
