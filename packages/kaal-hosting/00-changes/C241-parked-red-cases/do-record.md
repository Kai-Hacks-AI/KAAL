# C241 DO record

The DO on the merged PLAN (#3426): the parked red files are classified, renamed and, where they are Cases, run.

- Eight drafts of finished Changes (C117, C169, C174, C210, C211, C212 and the two of C214) are renamed from `*.red.mjs` to `*.red-draft.txt` with `git mv`; their bytes are unchanged. The names in those Changes' records and in the headers of the delivered Cases follow. A draft of a Change in flight keeps `.red.mjs`; the C241 draft is renamed in this Change's ACT.
- The seven defect Cases `06-defects/*.red.mjs` are now `04-test/package-check/<name>.test.mjs` and run in `test:publisher`. Assertions are byte-identical. Three things differ from the PLAN's wording and are stated here: the header no longer says RED or run by hand; the two imports of the built files (`boundary-core.js`, `couplings.js`) name the exports `@kaihacksai/kaal-hosting/boundary` and `/conformance`, because a package-check Case reaches the package only by its name; and in D7's Case the root is the package's shipped tree (`dist/skills`, `dist/docs/{intent,requirements,architecture}` and the README), where the old path (`<package>/skills`) did not exist. D7's Case does not read `dist/docs/defects`: the defect records quote the legacy name on purpose and are not guidance.
- D5 to D8 and D11 to D14 change only their file links, the run command and the Case-version blob ids. No `status` is edited.
- T1953 is delivered as `04-test/engineering-check/publisher/parked-red.test.mjs` (it reads the source tree, so it cannot live where Cases run against the installed package) and added to `test:publisher`. It finds a `.red.mjs` anywhere in the package unless it lies in a Change folder with no `act.md`, looked up at the Change's root, so a file nested under a finished Change is found. A control Case checks that lookup.
- No element is added, so no row is added to the testing table.
- Locally on Node 22 the installed-package Cases fail as they did before this Change (T79, T84, T85 and the release interoperability Cases); the three-host run is CI's.

Not done: no WIRE, no ruleset, no activation, no baseline file for the ratchet (Hosting's baseline is 0), no promotion.
