---
id: BLK3
guid: e95351f4-66b3-4372-8944-52ed108183f7
from: PACKAGES
---

# BLK3 - the packaged `kaal-controls` bin

**Need:** A declared build and pack that deliver the `kaal-controls` command as the package's `bin`.

**Why:** Every requirement Case reaches CONTROLS only through the public `kaal-controls` bin that `package.json` declares, so the entry Pick and Pack produce must be stated.

**The need, stated precisely:** For a package that declares one command, PACKAGES (Pick, Pack) produces a runnable `bin` entry under that command's name in the shipped package, declared in `package.json`, that runs on Node >=24 from an installed package. PACKAGES states the contract: the public entry is the `package.json` `bin`, the only command entry Pick and Pack deliver, and Pack refuses a tarball whose declared `bin` target is missing (PACKAGES REQ2). CONTROLS names no path.

A block only declares the need. It carries no status and no evidence.
