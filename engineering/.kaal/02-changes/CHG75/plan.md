---
id: CHG75
guid: 793ffd70-63d3-466a-8358-e45bd7de2061
---

# PLAN - kaal-hosts.yml takes the lanes of the common standard (item 11)

## Why

After the HOSTS shape WIRE (#5261) the only finding of the workflow judge for HOSTS is item 11: "the lane rows behind KAAL_HOSTS_LANES are not all present". The Owner decided (CPO handover, 17 December): apply the existing KAAL-wide lane standard, no HOSTS-specific exceptions or interpretations, the same governance concept for every capability; the CTO owns the technical implementation. The standard (item 11, CHG47) already covers a capability that is not published: it starts with two lanes, `proto` and `latest`; a lane that is off or whose artifact does not exist is shown with that fact and never omitted, and is never PASS; the default binding is `proto` until `latest` is operational. My earlier remark that item 11 could not be met by an unpublished capability was wrong, and I withdraw it: nothing in the standard is changed or interpreted here.

## From

`kaal-hosts.yml` has no lane rows and no aggregate `verify hosts`. Its strict source test `verify hosts standard` runs always.

## To

1. Two lane jobs with fixed names: `verify hosts (proto)` and `verify hosts (latest)`, each decided by `if:` on the repository variable `KAAL_HOSTS_LANES` (a comma list; `proto` runs when the variable is empty or names it, `latest` only when it names it). A lane that is off shows skipped with the flag, never omitted.
   - `proto` verifies with the current development of the capability in `packages/`: it reports the result of `verify hosts standard` (the existing strict source test, unchanged) for this revision, so the test is not run twice.
   - `latest` installs the capability published under the npmjs `latest` dist-tag and runs its installed self test. If no `latest` exists, its result is UNKNOWN and says so (the artifact does not exist); never PASS.
2. The aggregate row `verify hosts` (job always runs): a step calls `derive-verdict.sh --binding "$BINDING"` with the result of every lane (`proto=${{ needs.verify-hosts-proto.result }}`, `latest=...`). `BINDING` is the repository variable `KAAL_HOSTS_BINDING`; empty means the default `proto`. Only the binding lanes decide; a lane that is not bound is advisory. Its summary names every lane, whether it ran or was skipped, the flag that decided it and each lane's outcome; a bound lane that was due and did not report is UNKNOWN, never PASS.
3. `derive-verdict.sh` is installed at `.github/scripts/` by the WIRE of this Change (it exists only as source today); its behaviour and its standing Case (TC728) are unchanged.

Nothing is decided about the variables. With both unset the workflow behaves as the standard's starting model (`proto` lane on, `latest` off, binding `proto`). Setting a variable is an activation and needs the Owner's own go; this Change sets none. The Change adds no required check and touches no ruleset; `prepare hosts` stays the only required row.

## Amendment 1 - the proto lane runs its own source test, and the aggregate step is two steps

Found while designing the DO. Two corrections of the design text above; the Cases and the standard are not touched.

1. **`proto` does not just report `verify hosts standard`.** A lane that only reports another job cannot say FAIL: when that job fails, a dependent job is skipped, so the aggregate would read UNKNOWN for a real failure; a lane that runs when its dependency was skipped (no HOSTS change) would say PASS without evidence, which the standard forbids. The lane therefore runs the verification itself, as a lane must (it names the verifier): `verify hosts (proto)` waits for `prepare hosts` like every other row, runs `npm ci`, `npm run build` and `npm run test:source` in `packages/kaal-hosts` with the same positive-evidence check (item 5, 7), and reports its result in the item 3 shape. `verify hosts standard` stays unchanged (item 9 name, strict, and the row a ruleset may ever require). The source test therefore runs twice per HOSTS pull request, on the same revision; this costs about a minute of CI, and the two results can be compared (they must agree).
2. **The aggregate writes its summary in one step and calls the helper in the next.** The judge requires the helper call to be a plain command whose exit status decides the job (no capture, no `||`, no condition), so a step that also had to write the verdict into the summary cannot exist. The first step writes the table of every lane (ran or skipped, the flag that decided it, each outcome); the last step calls `derive-verdict.sh --binding "$BINDING" proto=... latest=...`. TC772 therefore reads both steps of the aggregate job; its assertions are unchanged.

The aggregate `verify hosts` also needs `identify hosts impact`, and runs only when HOSTS changed (`always() && needs.identify-hosts-impact.outputs.changed == 'true'`), so a pull request that does not touch HOSTS shows it skipped, not UNKNOWN.

## Because

Same governance for every capability: the common lane standard applied as written, so that RELEASES and GUIDES copy the shape. HOSTS is first because it has the fewest rows to change.

## Test Cases

[TC770](gaps/GAP1-the-judge-finds-the-lanes.case.test.ts) verifies [GAP1](gaps/GAP1-the-judge-finds-the-lanes.md); [TC771](gaps/GAP2-the-flags-decide-which-lanes-run.case.test.ts) verifies [GAP2](gaps/GAP2-the-flags-decide-which-lanes-run.md); [TC772](gaps/GAP3-only-the-binding-lanes-decide.case.test.ts) verifies [GAP3](gaps/GAP3-only-the-binding-lanes-decide.md). All three are RED on main.

## Order

The collector `kaal/engineering/hosts-lanes` is cut from main. PLAN, then DO (the source `kaal-hosts.yml` only, nothing wired), then ACT. The WIRE (`kaal-hosts.yml` and `derive-verdict.sh`) is a separate PR with the Owner's own go. The Cases that TC47/TC45/TC48 and CHG74 keep alive are named by the PLAN amendment if the DO has to touch them (a lane row adds names; none is expected to be touched). No publication, ruleset, variable or required-check change.
