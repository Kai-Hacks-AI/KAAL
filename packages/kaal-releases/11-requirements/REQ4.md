---
id: REQ4
guid: 66c48a5b-4b71-42f9-9873-cdabc3a93ae3
---

The package declares three test scripts in `package.json`: `test:source`, `test:changes` and `test:releases`. Together they run every test file the package has, each exactly once, split by whole folders: the files under `02-changes/` are run by `test:changes`, those under `02-releases/` by `test:releases`, all others by `test:source`. Each script passes the runner's own arguments through.

Completeness is a property of execution, not of the scripts' text: the files the three scripts actually select equal the files plain `node --test` discovers, with no file selected by two scripts and none by none. A script exits with the runner's status; 2 when it cannot tell (discovery unfinished, or nothing to run for `test:source`); 0 with a message when its scope is empty (`test:changes`, `test:releases`). It never turns a missing result into a pass.

This is the shape `verify releases` runs; the runners are a temporary bridge, as in HOSTS and GUIDES.

**Verified by:** TC9.
