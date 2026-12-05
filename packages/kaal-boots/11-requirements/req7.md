---
id: REQ7
guid: 3ae73162-7d2a-42f3-af01-44ca7e837b85
---

# REQ7 - Registered commands are the capability's own

`kaal <name> <arguments>` runs the command of a registered capability package, where `<name>` is the package's declared command `kaal-<name>` (its `bin`) with the `kaal-` prefix removed. BOOTS owns only registration, discovery and dispatch: it passes the arguments, standard streams and exit code through unchanged and never holds a copy of a capability's commands or help text. The standalone `kaal-<name> help` is the authoritative help. `kaal <name> help` preserves it: its output contains the authoritative help in full and never contradicts it, and it may add context from the registry (and later from Exchanges), so equivalent does not mean identical. For rc.0 BOOTS forwards the standalone help, which suffices, and the exit code is the same. Every other command passes through unchanged. A name that no registered package declares fails with a clear error and does nothing, and a capability named like a BOOTS command (`init`, `install`, `place`, `list`) is refused at registration. Registration is optional: the capability's own command works the same without BOOTS. `kaal list --json` reports each registered package's commands.
