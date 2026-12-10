---
id: REQ4
guid: 491b379b-f6c0-4b53-871b-8de41c902259
---

CONTROLS acts on what it is given and nothing else. Its source imports no other KAAL capability (TESTS in particular: it reads the Observer report as data), no file-system, path, OS or process-spawning module, and starts no Git, GitHub or OS command. SHARES is the one allowed dependency, for the contract only, and CONTROLS consumes the published `@kaihacksai/kaal-shares` as a declared dependency at a published version, resolved from the npmjs registry with an integrity digest in the lock file, never a vendored tarball, path or URL, and with no `vendor` folder. A consumer composes: it runs the observation, supplies the report, and wires the result.
