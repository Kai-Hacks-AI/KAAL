# C227 change

## Reason

The Owner decided (30 Nov) that the package must be KAAL-free before publication, and that a real install outside KAAL replaces the grep guard. The product assessment (#3306, F5.1 and F5.2) found, on `main`: (1) `scripts/lib/find-controls.mjs` holds KAAL's seven station names and refuses any other, and `references/enforcing-controls.md` and `declaring-controls.md` teach them as universal; (2) `scripts/demand-record.mjs` asks for `pr.capability`; (3) `scripts/lib/judge-self.mjs`, a self-check of this package that names its own layout (`14-operations/controls/CTL`, `skills/kaal-controls/scripts/<name>.mjs`), sits among the published scripts; (4) Engineering's T1825, a grep, passes beside all three, so nothing observed that the package works outside KAAL. The product assessment also says an external team cannot use `findControls` without KAAL's stations; the Owner's first principles apply: SOLID (the library does the judging, the setup supplies its vocabulary), DRY (one list of stations, the adopter's), YAGNI (no new adapter, option or format beyond the two inputs), no dates, Test Case, plain and short.

## PLAN

1. Record the intent I56, the Requirement F251 and the Cases T1910 to T1913 (plain `.test.mjs`), enduring and RED now.
   - T1910: stations are the adopter's. With `{ stations }` only its stations are valid and the recovery names them and the modes; with none, a name of one capital letter followed by letters, digits or hyphens is a station, each once; `registryAt` takes the list; no published file names two of the seven stations of this repository.
   - T1911: the demand record takes `change: { owner }`; a lag or overclaim is applicable only to the owner's change; `pr` and `capability` are not read and not named in the script or in any published script.
   - T1912: `judgeSelf` is at `test/lib/judge-self.mjs`, not under `skills/`, pure as before; no published file names `14-operations`, the package's own script path, or `judgeSelf`.
   - T1913: `npm pack`, extract into an empty directory with no other KAAL package, then: every module imports only `node:` modules and files inside the tarball; a made-up setup (stations `Build` and `Review`, controls `shop/CTL1` and `shop/CTL2`) is found, registered and stamped with the installed library from a working directory outside the tarball; every module loads there; every reference the Skill names exists in the tarball; and no tarball file names a KAAL package (`packages/kaal-`, `kaal-testing` and the others), `.github/`, `14-operations/` or `engineering/`.
   - All four run GREEN against a scratch implementation (not committed; T1913 with the package's dev dependency on `kaal-testing` removed, as C220's DO removes it). Mutations each caught: the seven stations back as the list, the owner ignored, the owner not validated, a bare side-effect import of a package, a relative import out of the tarball, a KAAL package named in a published file, and a dangling reference.
2. `00-changes/C227-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C227`) lists T1910 to T1913. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## PLAN amendment of existing Cases (named here, not silent)

The DO changes only what these assert about the three couplings, nothing else in them:
- T920 (`F25`) calls `findControls` with `{ stations: STATIONS }` where it asserts that a station outside the seven is refused.
- T928 (`A12`) looks for `Review` in the enforcing reference instead of `Integrating`.
- T1731 (`F229`) reads `judgeSelf` from `test/lib/judge-self.mjs`.
- T1520 (`F209`) and `test/demand-record.test.mjs` pass `change: { owner }` where they passed `pr: { capability }`.

## DO

Not authorized by this PLAN. Not before C220's DO is on `main`, because T1913 holds that no tarball file names a KAAL package, and `package.json` still names `kaal-testing` as a dev dependency until then. On its merge into the collector `kaal/controls/kaal-free`:

1. `findControls(files, { stations })` and `registryAt(files, station, { stations })` as F251 item 1, with the two references rewritten for the adopter's stations; `findRecordDue` takes `change.owner`; `judge-self.mjs` moves to `test/lib/` with its two imports; the existing Cases above are amended as named.
2. The entries of the four Cases leave `planned-red.json` and the mirror as each turns GREEN.
3. Evidence in `change.md`: the package lane GREEN, the tarball file list, and T1825 untouched.

## Not here

- Callers in this repository: Engineering passes the seven stations to `findControls` and `registryAt` (`13-source/controls/registry-run.mjs`, `evidence-run.mjs`) and the demand record's caller passes `change.owner`. That is a note to Engineering, not an edit of their package. Until they pass the list, the library accepts any capitalised station, which is looser than today.
- Retiring Engineering's T1825 grep guard (F109): Engineering's call, after T1913 is on `main`.
- Owner questions the assessment raises and this PLAN leaves open: the control id shape `<capability>/CTL<n>` and the `has:` list of Intents (the Skill teaches KAAL's own chain of Intent, Requirement and Architecture); and the KAAL-specific Intents I39 to I41 and Changes C181 to C183 that live in the package's own folders (a move to `engineering/controls/` per the layout decision). Neither is needed for a working install outside KAAL, and each changes what a control is.
- An `exports` map, the incremental adoption ladder, and the status-model contradiction: separate Changes from the same assessment.
- No WIRE, flag, ruleset, workflow change or publish.

## Order

Behind the delivery promotions, after C220's DO. A gate for publishing Controls.
