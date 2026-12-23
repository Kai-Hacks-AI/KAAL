# ACT - PACKAGES CHG38: a staged release declares the publisher identity it expects, and Confirm never passes without comparing it

This retrospective covers [CHG38](../../../../../../../packages/kaal-packages/03-changes/CHG38/plan.md). All of it is CPO approved and squash-merged on the collector `kaal/engineering/kaal-packages-chg38`, which was created from `main` `e08fa5a2`:
- PLAN [#5302](https://github.com/Kai-Hacks-AI/KAAL/pull/5302) (`e9acdfee`), with the CPO's decisions D1 to D3 and the review refinements;
- DO [#5303](https://github.com/Kai-Hacks-AI/KAAL/pull/5303) (`4bd1b5d2`), with the review correction `12b97489`.

`main` has not moved since the collector was created.

## What was delivered

- **REQ37** (new) is verified by the enduring Case **T24** (TC97), which is registered on its row. A release staged on a registry declares `trustedPublisher` `provider`, `repository`, `workflow` and `ref`. Each must be meaningful text, which means not empty and not only whitespace. `provider` must be one of the correspondence table's own entries, with `github-actions` canonical and no alias.
- **Ship** refuses any other authorization with FAIL before npm is asked, and names each part that is missing or unusable.
- **Confirm of a Ship receipt** is never PASS without all four parts. Each part that is undeclared, whitespace-only, not text, or inside a malformed `trustedPublisher` is UNKNOWN, named, and not compared. With no `--authorization` given, the binding is UNKNOWN as well, and all four parts are named.
- **Every table lookup reads the table's own entries** (`Object.hasOwn`). Before this Change, a provider `constructor` made Confirm throw `table.workflow is not a function`, both on a staged release and on a manual first publication.
- `shipping-npmjs.md` states the rule. The fixtures of CHG28 TC68 to TC70 and of CHG35 GAP1 declare the complete publisher, and TC68's manual first publication declares none.

## Test results

All runs were on Linux with Node 24.24.0, with PACKAGES installed.

| Run | Collector `e9acdfee` | After the DO (`12b97489`) |
|---|---|---|
| CHG38: TC95 and TC96 | 2 of 6 pass (the controls); the four gap tests RED, including the crash | 8 of 8 pass, after the review extensions |
| T24 (TC97) | none | 8 of 8 pass |
| Every other PACKAGES Case | 176: 172 pass, 4 fail | 184: 180 pass, the same 4 fail |
| Engineering, the 44 Case files that read `kaal-publishing.yml`, `packages-tool.sh` or `kaal-packages` | 325: 317 pass, 8 fail | 325: 317 pass, the same 8 fail |

- **No gate failure is masked.** The 4 PACKAGES failures are CHG35 GAP1, the held Ship tag gate. They fail with the same assertions before and after, for example "a delivery without a release tag to read is not delivered: PASS". They do not fail on the new refusal. A trial without the fixture update showed the risk: test 86 turned GREEN only because the new refusal came first.
- **The 8 Engineering failures** were RED before this Change and are unchanged by it.
- **Regression detection is shown, not assumed.** I applied eight mutations, one at a time, and each turned TC95, TC96 or T24 RED:
  - M1, the Ship refusal removed;
  - M2, `ref` dropped from the expected parts;
  - M3, the provider check removed;
  - M4, the whitespace check reduced to `!== ''`;
  - M5, the own-entry lookup replaced by `PROVIDERS[name]`;
  - M6, the Confirm UNKNOWN removed;
  - M7, the mandatory comparison made conditional on a given authorization again;
  - M8, the binding UNKNOWN without an authorization removed.

## Liked

- **One rule in one place.** `publisher.ts` holds the expected parts, the meaningful-text check and the own-entry lookup. Ship and Confirm use them, and no other code repeats them.
- **Refusing before npm, not finding the error after publication.** The rc.1 authorization's `"GitHub Actions"` would have been a Confirm FAIL after the Owner's approval on npmjs. Now Ship refuses it before staging.
- **The review found real defects, not only style.** The inherited-name lookup crashed Confirm on both paths. Confirm without an authorization could PASS a staged release.

## Learned

- **Check every path into a rule, not only the one the PLAN pictured.** The mandate covered "an authorization that declares no publisher" but not "no authorization at all". A rule that depends on an input has to say what happens when that input is absent.
- **A plain-object table is not a set.** `PROVIDERS[name]` also answers for `constructor`, `toString` and `__proto__`. Membership has to be own-entry membership.
- **Fixture updates can mask a gate.** When a new, earlier refusal is added, every Case that asserts a later refusal must be shown to fail, or pass, for its own reason. Comparing the assertion messages before and after makes this visible.
- **Long verification is mostly setup.** Each PACKAGES Case file packs and installs the tool, which takes about 20 seconds, and every mutation round reinstalled PACKAGES. A mutation changes only source files, so the reinstall can be skipped.

## Lacked

- **Engineering's stage guard is not here.** By the CPO's decision, Engineering checks the authorized repository, workflow and ref against its own `publishing.json` and the running workflow before staging. That is a separate Engineering Change with its own WIRE.
- **The rc.2 authorization does not exist yet.** It must declare all four parts, with `github-actions`.
- **No live run.** The publishing workflow gets the refusal and the UNKNOWNs through PACKAGES with no change of its own. A real staging is the controlled demonstration, which is a later step.

## Longed For

The CPO's order continues with:
- the Engineering stage guard;
- the publication gate and a controlled demonstration;
- the Owner's acceptance and release authorization;
- the HOSTS publication;
- GUIDES CHG30.

#5293 stays separate, under its owner, before the trust refresh due 2027-02-12.

## Closed

CHG38 is closed on its collector. No promotion was done or authorized: it waits for the CPO's review. No tag, candidate selection, staging or publication, and no WIRE, ruleset or permission change. The HOSTS rc.2 HOLD and GUIDES CHG30 BLK1 are unchanged.
