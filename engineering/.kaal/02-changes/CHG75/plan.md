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

## Amendment 2 - the lanes export their outcome and the aggregate passes it (the common lane mechanism, CHG78)

The CPO did not approve the DO #5270 as first reviewed: *"preserve the semantic distinction between UNKNOWN (missing evidence/artifact) and FAIL (demonstrated failure) in the aggregate verdict ... through the common lane mechanism rather than a HOSTS-specific exception."* CHG78 is on main (promotion #5332): `derive-verdict.sh` reads `<lane>=<result>/<OUTCOME>` and the judge asks that a lane that exports `outputs.outcome` is passed with its own outcome. This amendment makes HOSTS adopt that mechanism and nothing else; it states no exception.

1. **Each lane exports its outcome.** The job declares `outputs.outcome` from the deciding step, and that step writes `outcome=<PASS|FAIL|UNKNOWN|ERROR>` to `$GITHUB_OUTPUT` **before** it exits non-zero. The `proto` lane writes the outcome its evidence check already derives (PASS, FAIL, UNKNOWN or ERROR). The `latest` lane writes UNKNOWN when there is no `latest` dist-tag, and PASS, FAIL, UNKNOWN or ERROR for an installed self test exiting 0, 1, 2 or any other status. Nothing else about the lanes changes (names, flags, `if:`).
2. **The aggregate passes each lane its own outcome.** The last step calls `derive-verdict.sh --binding "$BINDING" proto=<result>/<outcome of proto> latest=<result>/<outcome of latest>` with the lane's own expressions (`needs.verify-hosts-proto.result` and `needs.verify-hosts-proto.outputs.outcome`, and the same for `latest`). The consequences are the helper's: a bound lane that finished UNKNOWN or ERROR gives UNKNOWN, one that finished FAIL gives FAIL, one that was cancelled or reported nothing gives UNKNOWN. The lane table step is unchanged.
3. **Cases.**
   - [TC790](gaps/GAP4-a-lane-that-finished-unknown-reaches-the-aggregate-as-unknown.case.test.ts) verifies [GAP4](gaps/GAP4-a-lane-that-finished-unknown-reaches-the-aggregate-as-unknown.md): each lane's deciding step is run with a fake npm and writes the exact outcome before its exit status (no dist-tag UNKNOWN; self test 0, 1, 2, other as PASS, FAIL, UNKNOWN, ERROR; the proto test summary as PASS, FAIL, UNKNOWN, ERROR), and the aggregate's last step is run with the real helper and fake pairs (UNKNOWN and ERROR give UNKNOWN, FAIL gives FAIL, an empty outcome and a cancelled lane give UNKNOWN, an advisory lane never decides). It is RED on the collector and on the DO as first reviewed, GREEN against a throwaway, and RED again when the aggregate drops or swaps an outcome or the latest lane stops writing it.
   - [TC772](gaps/GAP3-only-the-binding-lanes-decide.case.test.ts), named already, is **restated**: its fake aggregate gives the new expressions their values (the outcome that matches the fake result: `success` is PASS, `failure` is FAIL, `skipped` is none). Every assertion stays as it is.
   - TC770 (the real judge on the workflow) and TC771 (the flags) are unchanged; TC770 is expected to stay green because the lanes now satisfy the judge's new item 11 check.
4. **Nothing else.** The source `kaal-hosts.yml` only; nothing is wired. The WIRE (`kaal-hosts.yml`, `derive-verdict.sh` and, with it, the CHG78 helper and judge at `.github/scripts/`) remains a separate PR with the Owner's own go, and the variables `KAAL_HOSTS_LANES` and `KAAL_HOSTS_BINDING` stay unset. The DO #5270 is updated on its own branch after this amendment merges; the collector is first brought level with main by a SYNC, since the judge and helper Cases need CHG78.

## Amendment 3 - TC48 names the rows that run HOSTS Cases from source and checks each

The PLAN's Order paragraph said the Cases it keeps alive (TC47, TC45, TC48 and CHG74's) are named by an amendment if the DO has to touch one, and that none was expected to be touched. Running the complete set of 58 Case files that read `kaal-hosts.yml`, the judge or the helper shows that **one is**: TC48 (CHG27 GAP1), the test "the rows that run HOSTS Cases from source choose the fake npmjs target, as they choose the fake GitHub target". It asserts **exactly three** occurrences of `HOSTS_TARGET_GITHUB: fake`, and the same number of `HOSTS_TARGET_NPMJS: fake`. The `proto` lane runs the package's own source test (amendment 1), so it is a fourth row that runs HOSTS Cases from source and chooses both fake targets.

Restating only the number would keep a weakness: equal overall counts do not prove that both targets are paired in each row, because one row with the GitHub target only and another with the npmjs target only cancel numerically. The CPO asked that the restated test name the rows and verify each. The restatement therefore:

- names the **four** rows that run HOSTS Cases from source: `verify hosts (proto)`, `verify hosts standard`, `open hosts changes` and `open hosts releases`, and asserts that **each** of them chooses the fake GitHub target and the fake npmjs target in its own text;
- keeps the overall counts as a guard (four of each), so that no other row chooses either target;
- changes nothing else in TC48, and not the rule itself: a row that runs HOSTS Cases from source chooses both fake targets.

It is shown RED against **balanced mismatches**, in which both overall counts stay four and four (so a count-only assertion reads green) while the pairing in a row is wrong. The DO records the exact edits and results for two:

- **M1** (one-sided): `open hosts changes` loses its npmjs choice and `open hosts releases` gains a second one. Counts: GitHub four, npmjs four. The count-only assertion passes; the per-row assertion fails and names `open hosts changes` (no npmjs target beside the GitHub one).
- **M2** (two-sided): `open hosts changes` loses its GitHub choice and `open hosts releases` loses its npmjs choice, while a duplicate GitHub line goes into `verify hosts (proto)` and a duplicate npmjs line into `verify hosts standard`. Counts: GitHub four, npmjs four. The count-only assertion passes; the per-row assertion fails and names `open hosts changes` (no GitHub target).
