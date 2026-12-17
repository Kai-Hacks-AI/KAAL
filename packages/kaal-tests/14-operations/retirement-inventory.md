# kaal-tests retirement inventory (evidence for a separate review)

Read-only. Taken on main at f023bb8 (after the harvest, #4672), by searching the repository for `kaal-tests` outside `packages/kaal-tests` (150 files). Nothing is retired by this file. Retirement needs the CPO's separate review.

## Live dependencies (retiring the machinery breaks these)

| Consumer | What it uses | Kind |
|---|---|---|
| `.github/workflows/kaal-guides.yml` (and its copy in `engineering/.kaal/wiring/workflows/`) | `npm ci --prefix packages/kaal-tests`, then the packaged `kaal-tests` (found by Engineering's `tests-bin.sh`) `verify <package-dir>` and `verify <guid> <package-dir>` | Live CI row (WIRE) |
| `engineering/.kaal/wiring/workflows/kaal-tests.yml` | `npm ci` of kaal-tests, then `verify packages/<pkg>` per package; uploads the Observer reports | Live CI row (WIRE) |
| `engineering/.kaal/ci/tests-gate.mjs` | Reads `kaal-tests/observer@1` reports and judges them | Report schema, not the binary |
| Engineering CHG1, CHG3 to CHG5, CHG8, CHG12, CHG16, CHG21, CHG26 Cases and `support.ts` | Run `verify` or read its report as evidence of the gate | Cases (executable) |
| HOSTS `CHG9/blocks` (TC26 to TC37, `observer-report.ts`) | Read a supplier `observer@1` report passed in by environment variable; never import kaal-tests | Report schema |
| SHARES `CHG5/blocks` (TC417 to TC429, `observer-report.ts`), REQ2 and REQ18 Cases | Same pattern; SHARES `verify self` identifies Cases by guid "as in an `observer@1` report" | Report schema |
| CHANGES C1 to C3, REVIEWS C1 and CHG2, RELEASES CHG1 GAP1, GUIDES CHG4 BLK1 Cases | Run or read kaal-tests output as block or gap evidence | Cases (executable) |
| BOOTS RH2 `arm-p.mjs`, PACKAGES RH1 runs | Eval arms that run kaal-tests | Rehearsal evidence |
| `packages/kaal-tests/package.json` depends on the published `@kaihacksai/kaal-shares` | kaal-tests consumes SHARES | Outbound |

## Documentation only (no breakage)

PLAN and DO text in PLANS, BOOTS, PACKAGES, GUIDES, HOSTS CHG7 and CHG9, SHARES CHG1 and CHG4, REVIEWS, `.kaal/changes/**` records, Engineering plans and `legacy/**`. History, kept as it is.

## Findings

1. The binary has live consumers: two workflows and about 40 executable Cases. Deleting `packages/kaal-tests` today turns CI RED.
2. The report schema `kaal-tests/observer@1` is the contract most consumers rely on, and none imports kaal-tests. It must stay readable even if the binary goes.
3. A retirement therefore needs, in order: (a) a consumer-by-consumer replacement or an Owner decision to drop it, each workflow change being a WIRE with its own go; (b) a decision whether `observer@1` stays supported; (c) only then removal of the machinery.
4. Nothing here needs to move for the new minimum (AGENTS.md pointer and Skill). The Skill can be added beside the existing machinery.

## Proposal

Do not retire yet. Do step 3 (Skill first) now, and retire the machinery piece by piece when its last consumer moves, starting with consumers that need no WIRE.
