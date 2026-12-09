---
id: CHG31
guid: c81b18ad-d61c-4926-b19a-54359ad7c9b1
---

# PLAN - the planned-check lives in one place, and a KAAL releases workflow reports every package's releases with it

## Why

RELEASES CHG2 (#4561, approved by the Owner) needs a minimal `kaal-releases.yml`: `verify kaal-releases` and a job `planned releases` that runs every package's `test:releases` and reports each release RED, GREEN or UNKNOWN. The only implementation of that report is inline in `kaal-hosts.yml` (rows `planned hosts changes` and `planned hosts releases`: the reconciling JUnit check, about 90 lines each, twice). GUIDES' planned rows (CHG23 amendment 3) would be a third copy and the releases job a fourth. The Owner said the concept exists for HOSTS, SHARES, GUIDES and PACKAGES and Engineering should know it once.

## From

The planned check is copied into each workflow row that needs it. Nothing runs it over several packages.

## To

1. **One place runs the planned check: `engineering/.kaal/wiring/workflows/planned-check.sh <package-dir> <changes|releases>`,** owned by Engineering beside `standard.md`. It is the logic of `# planned-check-begin` to `# planned-check-end` of `kaal-hosts.yml`, moved without a change of behaviour: it runs the package's own `test:changes` or `test:releases` with the JUnit reporter when the package declares it and the folder holds Case files, reconciles the report with the runner's totals, groups Cases by Change or release, and writes one result JSON and one summary from one value. Outcomes as today: PASS, FAIL (a Case is RED, expected while planned), UNKNOWN (no script, or a Case skipped or TODO), ERROR (incomplete or unreconciled report, exit 2, an unexplained exit). It exits 0 for PASS, FAIL and UNKNOWN (a planned report is never a gate) and non-zero for ERROR.
2. **`kaal-hosts.yml` calls it** in `planned hosts changes` and `planned hosts releases`. Behaviour, row names and outputs stay as they are; only where the logic lives changes. The script keeps the check between its own `# planned-check-begin` and `# planned-check-end` markers and takes the row name from the package (`planned <package without kaal-> <kind>`, so `planned hosts changes` stays). Two existing Cases cut that block out of `kaal-hosts.yml` today: `engineering/.kaal/wiring/workflows/kaal-hosts.case.test.ts` and the Case of CHG26 GAP1. Each follows the move narrowly, in only two ways: it cuts the block from the script instead of the workflow (and sets the package name the script derives), and its assertion that the two rows carry the same inline block becomes that no workflow carries it inline and the script carries it once. Every other assertion of those Cases is unchanged and nothing is weakened.
3. **A new workflow `kaal-releases.yml`, named `KAAL releases`,** on `pull_request` and `merge_group`, follows the workflow standard (identify, prepare, verify, planned; no trigger path filter; every row checks out `github.sha`):
   - `verify kaal-releases`: runs only when `packages/kaal-releases` changed (identify, as in `kaal-hosts.yml`) and verifies the package with its own `test:source`.
   - `planned releases`: for every folder under `packages/` that holds a `package.json`, runs `planned-check.sh <package> releases` and reports one line per package and per release. The overall outcome is the worst of the packages (ERROR, then FAIL, then UNKNOWN, then PASS). A package without `test:releases` is UNKNOWN, never skipped. Not required, never a gate; the job fails only with ERROR.
   - Rows have fixed names, no matrix.
4. **Later adopters call the same script, in their own Changes:** the planned rows of GUIDES (CHG23), SHARES (CHG24) and the KAAL packages workflow. This Change does not touch them.
5. **Changes workflow sources, the one new script and the Cases that follow the move.** Two WIREs, each the Owner's own go on its exact pull request and each travelling alone: one replaces `.github/workflows/kaal-hosts.yml`, one adds `.github/workflows/kaal-releases.yml`. No ruleset, required check or `dedicated-verification.json` change (RELEASES lists `verify kaal-releases` there; that is a separate Engineering step).
6. **The release place is settled by RELEASES CHG2 (on main): `02-releases/<major>/<minor>/<patch>/<prerelease>/`.** This Change still assumes no path itself: each package's own `test:releases` reads that place, and `planned-check.sh` runs the script and groups the Cases it reports by release folder under `02-releases`. Engineering CHG30 keeps a release's evidence in the same place (its amendment), so nothing is left to reconcile here.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-releases-need-on-main.md) | RELEASES CHG2 (#4561) on main, so the workflow reports a package that really declares `test:releases`. | RELEASES |

## Because

The same check in four places drifts. One place makes a fix a single edit, and lets the releases job show the Owner every package's releases without a fourth copy.

## Cases

[TC603](gaps/GAP1-planned-check-has-one-place.case.test.ts) verifies [GAP1](gaps/GAP1-planned-check-has-one-place.md). RED today: the script does not exist.

## Out of scope

The planned rows of GUIDES, SHARES and PACKAGES, the release path convention, `dedicated-verification.json`, any ruleset or required check, and both WIREs.
