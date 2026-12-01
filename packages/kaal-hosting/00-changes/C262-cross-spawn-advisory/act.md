# C262 act (4L)

## Liked

The Change stayed one entry wide: the lock moved by one hoisted `cross-spawn` entry, and the two Cases read the lock itself, so the floor is kept by a test, not by memory. The red was observed on the base (pin and lock at 7.0.6) before the fix. The hotfix question had an evidence answer: Hosting starts `npm` and `npx` as Node running the package manager's own script, `viaShim` is used nowhere, and every in-repo caller passes fixed arguments.

## Learned

A package-manager refresh is not a one-entry change: `npm install` nested a second copy and added bin entries that were stale in the lock; `npm update` hoisted 7.1.2 instead of the pinned 7.1.0. Editing the one entry by hand, from the version npm itself had resolved, kept the diff exactly to the advisory. A Hosting test added under `engineering-check/publisher` is not a delivered Case, so its element must be allocated in testing.md.

## Lacked

A route that raises a dependency floor for a transitive pin (`foreground-child ^7.0.6`) without hand-editing the lock. The glob advisory (alert #4) came in through coverage tooling Hosting does not own and stays with its owner.

## Longed For

A control that reads open advisories and names the owner of the file that pins the vulnerable version, so the next bump needs no triage by hand.
