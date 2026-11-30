# C227 change

## Reason

The Owner decided (30 Nov) that the package must be KAAL-free before publication, and that a real install outside KAAL replaces the grep guard. The product assessment (#3306, F5.1 and F5.2) found, on `main`: (1) `scripts/lib/find-controls.mjs` holds KAAL's seven station names and refuses any other, and `references/enforcing-controls.md` and `declaring-controls.md` teach them as universal; (2) `scripts/demand-record.mjs` asks for `pr.capability`; (3) `scripts/lib/judge-self.mjs`, a self-check of this package that names its own layout (`14-operations/controls/CTL`, `skills/kaal-controls/scripts/<name>.mjs`), sits among the published scripts; (4) Engineering's T1825, a grep, passes beside all three, so nothing observed that the package works outside KAAL. The product assessment also says an external team cannot use `findControls` without KAAL's stations; the Owner's first principles apply: SOLID (the library does the judging, the setup supplies its vocabulary), DRY (one list of stations, the adopter's), YAGNI (no new adapter, option or format beyond the two inputs), no dates, Test Case, plain and short.

## PLAN

1. Record the intent I56, the Requirement F251 and the Cases T1910 to T1913 (plain `.test.mjs`), enduring and RED now.
   - T1910: stations are the adopter's. With `{ stations }` only its stations are valid and the recovery names them and the modes; with none, a name of one capital letter followed by letters, digits or hyphens is a station, each once; `registryAt` takes the list; no published file names two of the seven stations of this repository.
   - T1911: the demand record takes `change: { owner }`; a lag or overclaim is applicable only to the owner's change; `pr` and `capability` are not read and not named in the script or in any published script.
   - T1912: `judgeSelf` is at `test/lib/judge-self.mjs`, not under `skills/`, pure as before; no published file names `14-operations`, the package's own script path, or `judgeSelf`.
   - T1913: `npm pack`, then `npm install` of the tarball with npm into an empty project outside the repository (nothing else in its `node_modules`, so no other KAAL package), then: every module imports only `node:` modules and files inside the installed package; a made-up setup (stations `Build` and `Review`, controls `shop/CTL1` and `shop/CTL2`) is found, registered and stamped by the library as the consumer imports it by the package name; every module loads in that project; every reference the Skill names exists; and no installed file names a KAAL package (`packages/kaal-`, `kaal-testing` and the others), `.github/`, `14-operations/` or `engineering/`.
   - All four run GREEN against a scratch implementation (not committed; T1913 with the package's dev dependency on `kaal-testing` removed, as C220's DO removes it). Mutations each caught: the seven stations back as the list, the owner ignored, the owner not validated, a bare side-effect import of a package, a relative import out of the tarball, a KAAL package named in a published file, and a dangling reference.
2. `00-changes/C227-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C227`) lists T1910 to T1913. `test/plan-register.json` mirrors them until C220's DO removes the lane. No script, workflow, flag or ruleset change in the PLAN.

## PLAN amendment 1: two properties, and the product's own boundary (CPO and Owner review of #3318)

The Owner's model: the **Product** is the package folder and holds all product-relevant work within the product's boundary (its Intents, Requirements, Architecture, Changes, Cases and self-tests). **dist/** inside that folder is the publishable N+1 and holds consumer deliverables only. **.kaal** is a consumer of npmjs N, and **Engineering** is the consumer of dist N+1. KAAL-specific adoption, configuration and operational work belongs with the consumer that owns it. This Change keeps two properties apart:
- **Distribution independence:** what is published works outside KAAL. This is what T1910 to T1913 prove, and T1913 now proves it with an actual `npm install` of the tarball into an empty project, consumed by the package name, not by an extraction or a path.
- **Product boundary integrity:** product-relevant work stays with the product and is not published, and KAAL-specific work does not sit in the product folder. T1912 is a case of it: the package's self-test is product-relevant, so it stays in the product folder (`test/lib/judge-self.mjs`) and is not in what is published. The layout migration (dist/, a separate Change, number 4 of 6) will carry the rest; this PLAN does not move folders.

The blanket relocation of I39 to I41 and C181 to C183 that this PLAN first proposed is **retracted**. Each is classified by ownership below. This is a proposal for the owners to confirm, and nothing moves in this Change; a move is its own Change with history preserved.

| Item | What it is | Owner by that model |
|---|---|---|
| I39, C181 | KAAL's instance states where its controls run (its flags file, `engineering/14-operations/controls/flags.json`) | consumer: Engineering (flags.json is Engineering's) |
| I40, C182 | KAAL's flags entries for the controls its entry jobs name (Release's checks 1 and 2); the rule that a missing flag is an unknown decision is the library's | consumer: Engineering and Release; the library rule to be confirmed as already a product Requirement |
| I41 | a flip only prevents where the control declares it: a rule of `validateFlags` | product (stays); to be confirmed as already a product Requirement |
| C183 | the flip of KAAL's check 4 flags | consumer: Release and Engineering |

The control id and the shape of `has:` are decided in amendment 2.

Station validation must not regress for KAAL: Engineering's callers (`13-source/controls/registry-run.mjs`, `evidence-run.mjs`) hand the seven stations of this repository to `findControls` and `registryAt` **before** C227's DO lands, so KAAL's validation is never looser than today. The extra argument is ignored by the library as it is now, so Engineering's change can land first. C227's DO is held until it is on `main`. Controls asks Engineering for that Change; the demand record's caller passes `change.owner` in the same way.

## PLAN amendment 2: the control id and `has:` (Owner decisions)

The Owner decided that a control id is qualified: `<owner>/CTL<n>`, as in `release/CTL45`. The owner is the adopter's own name for whoever owns the control. The library holds no list of owners and no registry or allocator of numbers, and a bare `CTL43` is not an id. This is the shape the library reads today (`find-controls.mjs` accepts `<name>/CTL<n>`), so no library behaviour, Case or requirement text changes. T1913 already holds it: its made-up setup uses the owner `shop`, which is no capability of KAAL, and asserts that the controls are found, registered, stamped and judged as given.

The Owner also decided that `has:` takes the same shape: every entry is `<owner>/I<n>`, the adopter's own Intent, and `has:` stays required (a control with no `has:` is refused as today). A free-form reference is not accepted. Today the library requires a non-empty list but does not read the shape of its entries, so this is new behaviour. It is held by one added assertion block in the existing Case T1910 (named here, not silent): `has: [acme/I7, shop/I12]` is valid, and `[I7]`, `[acme/I]`, `[acme/7]`, `[Acme/I7]`, a URL and a list with one bad entry each give a problem on field `has` whose recovery names `<owner>/I<n>`. T1910 is already in `planned-red.json`, so no entry is added. F251 item 1 gains the same sentence. Control ids stay as they are.

The DO adds, for the control id, one sentence in `references/declaring-controls.md`, written for the adopter: the id is `<owner>/CTL<n>`, the owner is yours, and the number is counted by you within that owner. Nobody else allocates it. A second sentence there says that `has:` lists the adopter's own Intents as `<owner>/I<n>`. Core's id-claims work concerns the ids of KAAL's own records and is unaffected.

## PLAN amendment of existing Cases (named here, not silent)

The DO changes only what these assert about the three couplings, nothing else in them:
- T920 (`F25`) calls `findControls` with `{ stations: STATIONS }` where it asserts that a station outside the seven is refused.
- T928 (`A12`) looks for `Review` in the enforcing reference instead of `Integrating`.
- T1731 (`F229`) reads `judgeSelf` from `test/lib/judge-self.mjs`.
- T1520 (`F209`) and `test/demand-record.test.mjs` pass `change: { owner }` where they passed `pr: { capability }`.

## DO

Not authorized by this PLAN. Not before C220's DO is on `main`, because T1913 holds that no installed file names a KAAL package, and `package.json` still names `kaal-testing` as a dev dependency until then. And not before Engineering's callers pass the stations (amendment 1). On its merge into the collector `kaal/controls/kaal-free`:

1. `findControls` reads each `has:` entry as `<owner>/I<n>` and recovers on `has` otherwise (amendment 2); `findControls(files, { stations })` and `registryAt(files, station, { stations })` as F251 item 1, with the two references rewritten for the adopter's stations; `findRecordDue` takes `change.owner`; `judge-self.mjs` moves to `test/lib/` with its two imports; the existing Cases above are amended as named.
2. The entries of the four Cases leave `planned-red.json` and the mirror as each turns GREEN.
3. Evidence in `change.md`: the package lane GREEN, the tarball file list, and T1825 untouched.

## Not here

- Retiring Engineering's T1825 grep guard (F109): Engineering's call, after T1913 is on `main`.
- The `has:` shape is decided (amendment 2), and nothing about it is open. The classification table above is a proposal about ownership, not a move.
- An `exports` map, the incremental adoption ladder, and the status-model contradiction: separate Changes from the same assessment.
- No WIRE, flag, ruleset, workflow change or publish.

## Order

Behind the delivery promotions, after C220's DO. A gate for publishing Controls.
