---
id: GAP6
guid: 5c8bbcfc-8b35-4b4a-821b-23fa18400f37
targets: [455f592b-1263-4332-a07f-b91b5ec8a087]
---

# GAP6 - An eval definition cannot be checked without its run

`verify eval` always looks for a run, so a conforming definition with no run exits UNKNOWN (2) with `RUN_MISSING`, and a definition cannot stand as its own check (for example a "KAAL guides" check in the GitHub UI). There is no check that a task states an outcome instead of naming a command of the package.
