---
id: NFR3
guid: 6ea2c7ad-eaf6-47c1-b515-465874463d6d
---

HOSTS exclusively abstracts OS-specific execution, Git and GitHub. GUARDS implements no OS specifics (process spawning, shell selection, platform checks) and uses neither Git nor GitHub directly; it reaches them only through HOSTS.

**Verified by:** the shipped source of the package imports no `node:child_process`, reads no `process.platform` and runs no `git`.
