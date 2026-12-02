# Package scope: Architecture

Each element names, in brackets, the Requirements it answers.

- **core/A78** [core/F154, core/F155]: The DO changes the name in `package.json`, and replaces the specifier in Core's own sources, Cases, documents, Skill and `AGENTS.md`, found by searching `packages/kaal-core` for `kaal-core` as a package specifier. A bare name that is only a title or a prefix of a Case name (`kaal-core Architecture loop`) is not a specifier and stays. The consumer references outside the package, in Change, Engineering, the workflows and the root manifest, are listed by the same search in the DO's report with their owner, and are edited by those owners in the unit's sub-PRs, never by Core (core/I57). The packed artifact is judged by a Case that runs `npm pack` and installs the tarball in a temporary directory with Hosting's file access, and removes it.

## Design questions

| Question | Recommendation |
| --- | --- |
| **Q1.** Rename first, consumers later? | **No.** The unit is one collector (`kaal/core/package-scope`) in which Core's rename and each owner's own edits are PRs, and main sees the whole unit once, as `release/C312` recommends. The Owner decides between its options. |
| **Q2.** An alias for the old name? | **No.** A temporary alias resolves silently and tends to stay. A leftover old name fails visibly. |
| **Q3.** How is it consumed independently? | **From the packed tarball.** The registry is not used and nothing is published. When the Owner approves a release candidate, a consumer can qualify against it under `next` (`release/C313`). |
| **Q4.** What of Core's dependency on `kaal-graph`? | **Out of scope here.** Capability packages may depend only on Foundation and Hosting, so Core's development dependency on Graph is a finding for the dependency alignment Change. This Change neither fixes nor hides it. |
