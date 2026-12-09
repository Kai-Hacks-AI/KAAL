---
id: GAP3
guid: 39ee45e4-a544-4026-92a5-ce90b32ba162
targets: [ea8f0edf-fc73-4388-96b1-048ac0ef5f03]
---

# GAP3 - plain node --test does not pass

**Current:** there is no `test` script, and plain `node --test` fails because it discovers the parameterised rules suite `skill-rules.test.mjs`, which needs a location and is run by the command.

**Target:** `test` is plain `node --test`, the rules suite has a name that default discovery does not pick up, and the command still runs it by path.
