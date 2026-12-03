# C339 baseline

Read from `main` on 3 December; nothing was changed.

- `update(dir, plan)` (`scripts/index.ts`) holds a lock across processes, hands `plan` the current files and publishes the returned change all or nothing as a new directory `prefix`, which must not exist (`EXISTS` otherwise). `plan` returning nothing is a no-op. `initialize` fills a missing or empty directory.
- Nothing names a key, compares an existing record with new bytes, or reports "recorded" against "already recorded". No append or JSON-lines store exists.
- The pattern is composable today from `update`; no Case states it.
