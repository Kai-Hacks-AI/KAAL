# G1 - Pick produces dist

**Current:** Pick writes the selected files into temporary `content/`.

**Target:** Pick materializes the declared release files from source directly into a clean `dist/`.

**RED case T1:** Install PACKAGES by itself, then run the tool twice on identical declared package source in two clean Node 24 workspaces without a preassembled `dist/`. Both runs must exit zero and produce the same declared paths and content integrity in `dist/`. The collector's temporary handoff does not satisfy this case.

**Trial needs:** B1.
