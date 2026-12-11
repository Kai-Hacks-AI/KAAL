---
id: GAP1
guid: 43da9d64-af2f-4b67-9155-9f8b3f4ad618
targets: [836c6a30-2ab3-4b73-bdcc-4e71b0fe919d]
---

# GAP1 - the build declares the consumer AGENTS.md

**Current:** A package that wants an AGENTS.md in its delivery lists the root `AGENTS.md` in `files`, so the delivered file is the development file copied through. The standard says nothing about a consumer AGENTS.md.

**Target:** The build declaration names the source of the consumer AGENTS.md (`kaalBuild.agents`, a package-relative file). Pick places it at `dist/AGENTS.md`, replacing the development file the staged root holds, and the receipt covers it. A missing source, a source that is not a regular file, or a source outside the package yields no successful receipt. Without the declaration the verdict does not change, and a delivered `AGENTS.md` that no declaration accounts for is reported as an advisory (`advisories`, naming the file) in the report, so the legacy delivery is visible and nothing breaks.
