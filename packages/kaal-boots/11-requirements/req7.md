---
id: REQ7
guid: 3ae73162-7d2a-42f3-af01-44ca7e837b85
---

# REQ7 - Registered commands are the capability's own

`kaal <name> <arguments>` runs the command of a registered capability package, where `<name>` is the package's declared command `kaal-<name>` (its `bin`) with the `kaal-` prefix removed. BOOTS owns only registration, discovery and dispatch: it passes the arguments, standard streams and exit code through unchanged and never holds a copy of a capability's commands or help text. So `kaal <name> help` and `kaal-<name> help` give the same help content and the same exit code, and so does every other command. A name that no registered package declares fails with a clear error and does nothing, and a capability named like a BOOTS command (`init`, `install`, `place`, `list`) is refused at registration. Registration is optional: the capability's own command works the same without BOOTS. `kaal list --json` reports each registered package's commands.
