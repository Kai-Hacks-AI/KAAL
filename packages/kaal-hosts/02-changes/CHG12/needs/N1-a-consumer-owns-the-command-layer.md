---
id: N1
guid: 626a0d20-b4a8-4205-8232-0bb1070ad5d4
need: a consumer package takes over the command layer of HOSTS (the `kaal-hosts` commands, their SHARES result, exit codes and help) with the same behaviour, before HOSTS drops its SHARES dependency
role: consumer (to be named by the CPO; candidates: PACKAGES for `destination read|retrieve`, the Publisher consumer for `github-app` and `publisher identity`)
---

# N1 - Someone else carries the command layer

HOSTS states a need and places nothing in another package's folders. Today the only users of the `kaal-hosts` commands are HOSTS' own Cases; no other package calls them yet. The owner of each command is therefore not yet known and is for the CPO to name. The commands, so that nothing is lost: `github-app check|create-tag`, `publisher identity`, `run`, `host`, `destination read|retrieve`. A need only: no solution, no status and no Case pointer.
