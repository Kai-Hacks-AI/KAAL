---
id: REQ9
guid: 6f0b1c52-3d7a-4e18-9a45-b2c8d1e7a903
serves: [hosts/I3]
---

# REQ9 - HOSTS observes and retrieves what a distribution destination holds

The library functions `readDestination` and `retrieveDestination` are the technical interaction with a distribution destination. PACKAGES owns the generic Pick, Pack, Ship, Confirm contract and the shape of the observation. HOSTS owns how a destination is reached, and the destination is named by an id with a mechanism that selects the adapter. npmjs is the first adapter.

`readDestination({ destination, name, version, registry? })` takes the destination id, a name and a version and returns one result whose `detail` is the destination observation: `{destination, name, version, state: absent|staged|published, integrity, channels: {channel: version}, available}`. A field the destination does not expose is null, never guessed. `state: absent` is reported only when the destination answered that the name and version do not exist. An answer HOSTS cannot classify, a destination that cannot be reached for reading, or a missing credential where one is needed, is UNKNOWN, or an execution error (the library throws `Unreachable`), never `absent`.

`retrieveDestination({ destination, name, version, registry?, out })` takes the same inputs, fetches the bytes the destination holds into a file and reports the file path and the integrity computed on those bytes, not the integrity the destination claims. It writes nothing to the destination.

The npmjs adapter reads the public registry's answer for the name. Its endpoint is `https://registry.npmjs.org`, and `registry` selects another one, which must be https or an http loopback address, otherwise the result is FAIL `registry-origin-untrusted` before any request is made. No credential is sent. The adapter reports `published` when the answer lists the version and `absent` when the registry answers that the name, or the version of an existing name, is not there. It never reports `staged`, because the public registry does not show staging, so `absent` says nothing about staging. `channels` is the registry's dist-tags, `integrity` is the integrity the registry lists for the version, and `available` is true when the registry lists a tarball for it. An answer that does not name the requested package is UNKNOWN `answer-mismatch`, an answer that is not a registry answer or a server failure is UNKNOWN `destination-unreadable`, and a registry that cannot be reached is an execution error (`Unreachable`). `retrieveDestination` takes `out`, a folder, fetches the tarball the registry lists, writes it there and reports `{path, integrity, claimedIntegrity}`, where `integrity` (sha512, computed on the written bytes) is never copied from the registry. A version the registry does not hold is FAIL `not-held` and writes nothing.

Both functions only read. Staging and release stay outside HOSTS until a Change asks for them. No function of this requirement publishes, tags or changes a destination.
