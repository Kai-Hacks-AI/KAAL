---
id: REQ9
guid: 6f0b1c52-3d7a-4e18-9a45-b2c8d1e7a903
serves: [hosts/I3]
---

# REQ9 - HOSTS observes and retrieves what a distribution destination holds

`kaal-hosts destination read` and `kaal-hosts destination retrieve` are the technical interaction with a distribution destination. PACKAGES owns the generic Pick, Pack, Ship, Confirm contract and the shape of the observation. HOSTS owns how a destination is reached, and the destination is named by an id with a mechanism that selects the adapter. npmjs is the first adapter.

`read` takes the destination id, a name and a version and prints one SHARES result whose `detail` is the destination observation: `{destination, name, version, state: absent|staged|published, integrity, channels: {channel: version}, available}`. A field the destination does not expose is null, never guessed. `state: absent` is reported only when the destination answered that the name and version do not exist. An answer HOSTS cannot classify, a destination that cannot be reached for reading, or a missing credential where one is needed, is UNKNOWN or an execution ERROR as SHARES defines, never `absent`.

`retrieve` takes the same inputs, fetches the bytes the destination holds into a file and reports the file path and the integrity computed on those bytes, not the integrity the destination claims. It writes nothing to the destination.

Both commands only read. Staging and release stay outside HOSTS until a Change asks for them. The commands answer help, and no command of this requirement publishes, tags or changes a destination.
