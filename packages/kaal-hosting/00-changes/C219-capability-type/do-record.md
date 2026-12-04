# C219 DO record

Hosting's registry Node is a KAAL Capability. The collector is `kaal/hosting/capability-type`; it waits for core/C51's set and merges to nothing before.

## What changed

- `kaal/Hosting.md`: `type.name` is `KAAL Capability` and `type.id` is `56fe97bfa390114264f234bc3198103cb46da306736200af7bc47c0484bcf02e`, the SHA-256 of Core's KAAL Capability Definition as it stands on `main`. `name: Hosting` and the body are unchanged. The old id (`f72271c2…83267a94`) is gone.
- Words: `README.md`, `package.json` (description), `05-src/AGENTS.md`, the Skill and `references/operations.md`, the comment of `contribution()`, the Intent statement of what Hosting is, F52, A21's sentence, `kaal/core/README.md`, `kaal/core/register.md` and a comment of `.gitattributes` say Capability, or "the Node". The name `contribution()`, its result and every export are unchanged.
- Cases that named the old type (as the PLAN allowed): the F52 Case (`hosting.test.mjs`) asserts `KAAL Capability`; T70 (`engineering-check/plan/ownership.test.mjs`, dormant: Hosting carries no `ownership.kaal.json`) asserts `KAAL Capability` and the owner kind `capability`. Nothing else in either changed.
- New Case hosting/T1894 in `04-test/package-check/capability-type.test.mjs`, delivered unchanged from `retype.red.mjs` except that it reads `dist` of the installed package (the installed-package execution the CPO asked for) instead of building one. It scans every file under `dist`.

## Evidence

- T1894 was RED on the PLAN's head and is GREEN on this one. The F52 Case and the package-check loops of intent, requirements and architecture pass (40 Cases) on Node 22 locally; CI runs Node 24.
- Searching the package sources for the old type name and id finds them only in this Change's own folder and in earlier Change records, which do not ship.
- No claim file, WIRE, flag, publication or version bump. The cross-product check that the id equals the hash of Core's Definition is Engineering's Case (T1888).

## Delivery

D11: the Node must land with core/C51 and Engineering's redelivery as one set. This collector is not promoted. After the check 4 WIRE the net content is re-landed on `kaal/core/exchange` as one PR per Change, with the same ids.

## Amendment: OS-need header (2 December 2026)

C293 put the OS-need declaration in each Hosting test file (Engineering F255). capability-type.test.mjs, delivered by this Change, now declares its own on its first line: all three platforms, text-scan (it reads the installed package files), estimated. No Case, assertion or source changed.
