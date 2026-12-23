---
id: GAP1
guid: 84e71034-b7c3-4652-bfa6-4d28c6eb0d42
targets: [4e0a3564-38d8-40d7-8080-effd638dd127]
---

# GAP1 - Ship delivers whatever the release tag says

**Current (main):** Ship never reads the release tag. It refuses the options `--repository` and `--remote` as unrecognized. CHG35's Case TC85 is RED on main for that reason. `verify package tag` (REQ36) checks the correspondence apart from a delivery, but nothing requires it before one.

**Target:** [REQ34](../../../11-requirements/req34.md), as CHG35 decided. Before any destination is asked, for a registry delivery and a local delivery alike, Ship refuses unless all of these hold:
- the authorization names the source commit M as a full commit id;
- the tag `<name>@<version>` resolves to M in the repository of record (`--remote`), by `verify package tag`'s own function;
- M is in the repository (`--repository`) and is an ancestor of the revision that carries the delivery;
- the content at M has the Pack receipt's identity, by bind's own helper.

Whether the package changed between M and the delivering revision is not judged here. The dispatch guard (Engineering CHG30) refuses it before anything is picked or asked, and the gate's report names that boundary (D3).

A contradiction is FAIL. Evidence that cannot be obtained is UNKNOWN: no repository, no repository of record, an unreadable one, M absent, or Pick unable to select the content at M. FAIL takes precedence, and every reason is named.

A declaration only: no status and no Test Case pointer.
