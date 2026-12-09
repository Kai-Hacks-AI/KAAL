# PLAN - CHG28, Ship and Confirm reach the real registry through HOSTS, and a delivery leaves a durable record

## Intent

Kai (12-09, "Go", step 3 of the release-gap sequence): two things, in one Change.

1. **Ship and Confirm go through HOSTS npmjs.** Ship stages exactly the packed tarball on npmjs and Confirm compares what the registry holds with the Pack receipt. Today Ship delivers only to a disposable local folder and Confirm reads only a folder or observation files, so the first real Confirm (SHARES rc.0) could not run. HOSTS npmjs (view, fetch with a rehash, stage) is on main (HOSTS CHG18, REQ15), and it replaces the `npm view` stopgap in the publishing workflow. This is the registry Ship and Confirm of step 6 of the PACKAGES sequence, with Kai's clarity of 12-08: PACKAGES owns the artifact and its delivery, version and dist-tag are inputs, HOSTS owns the machinery, Engineering owns the rules provisionally.
2. **A durable Ship receipt, and where it lives.** After a delivery the repository keeps what was shipped: the authorization, the Ship receipt and the Confirm evidence, in the release's own folder, `02-releases/<major>/<minor>/<patch>/[<prerelease>/]` (RELEASES CHG2, Owner), preserved permanently as soon as npm has answered, independently of Confirm. Engineering plans the workflow side (CHG30, #4555, whose BLK1 is a need on this folder) and the first-publication rule; the authorization declares `firstPublication` and `sourceRevision`, and the receipt records them and must agree.

Nothing here publishes anything, wires a workflow, or changes a permission or a ruleset. Cases run against a loopback test double of the registry and of npm.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-confirm-through-hosts.md) | Confirm reads a local folder or observation files. It cannot read the registry. | `confirm <pack.json> --registry <url> --dist-tag <tag>` reads the registry through HOSTS and confirms version, integrity (the published bytes rehashed on arrival) and dist-tag against the Pack receipt. Absent or different is FAIL, unreachable or unreadable is UNKNOWN. The observed identities (`_npmUser`, and inside it `trustedPublisher` and `approver`) must agree with what the authorization declares, wherever the registry shows them; what is not observable is UNKNOWN. A staged version is never publicly observable, so `--expect staged` is always UNKNOWN. It only reads. |
| [GAP2](gaps/GAP2-ship-through-hosts.md) | Ship delivers to a local folder only. | `ship ... --registry <url> --dist-tag <tag>` with a policy whose mechanism is `npmjs` stages exactly the packed tarball through HOSTS, after every gate of REQ4 and the integrity re-check. No direct publish, no default dist-tag. |
| [GAP3](gaps/GAP3-durable-ship-receipt.md) | A delivery leaves no record but the command's output. | `ship ... --receipt <file>` writes a Ship receipt that names the exact artifact, the authorization it ran under (with the `firstPublication` and `sourceRevision` it declares, copied as given) and the whole answer HOSTS gave (stage id, tag, raw output, a refusal included) with Ship's own digest of the tarball, preserved as soon as npm answers and independently of Confirm. It is never overwritten. |
| [GAP4](gaps/GAP4-release-evidence-folder.md) | The package layout says nothing about where a release's evidence lives. | The package standard names the three evidence files (`authorization.json`, `receipt.json`, `confirm.json`) kept in the release's folder under `02-releases`, in the repository. Pick refuses a package that would ship `02-releases/`. |

Change Cases: [TC68](gaps/GAP1-confirm-through-hosts.case.test.ts), [TC69](gaps/GAP2-ship-through-hosts.case.test.ts), [TC70](gaps/GAP3-durable-ship-receipt.case.test.ts), [TC71](gaps/GAP4-release-evidence-folder.case.test.ts). They are TypeScript, run the installed command against a loopback registry and npm double, and die with the Change. REQ4 and REQ5 are unchanged: registry delivery is a delivery mechanism and a destination in their terms. New requirements [REQ25](../../11-requirements/req25.md) (the durable record) and [REQ26](../../11-requirements/req26.md) (where release evidence lives and that it is not shipped) state the targets, and the DO promotes an enduring Case for each.

## What follows what already exists

Nothing on main defines a durable delivery record, and none is invented as a new convention beyond what is needed here.

- The **Ship policy** already names a delivery mechanism (`local` today, and Ship says so when it meets another). `npmjs` is the next mechanism, in the same policy file, with the same `destination`, `release` and `protections` fields. npm can only stage, so a policy with `release: immediate` for `npmjs` is refused; HOSTS has no direct publish and PACKAGES adds none.
- The **Ship receipt** follows the Pack receipt: plain JSON, fields by name, written once. It carries no new key convention and no clock (nothing in HOSTS results states a time, and a receipt that differs per run cannot be compared).
- The **result** of both commands is the SHARES result; the registry findings stay in `detail.report`, as for the local mechanism.
- The **folder** is the release's own, `02-releases/<major>/<minor>/<patch>/[<prerelease>/]`, as RELEASES CHG2 decided (Owner, 12-09): one folder per SemVer part, a prerelease as a subfolder (`0.0.1-rc.0` is `02-releases/0/0/1/rc.0/`), a stable release's files in the patch folder. It supersedes the `14-operations/releases/<version>/` of the first draft and of Engineering's CHG30 BLK1. RELEASES owns the convention and `release.md`; PACKAGES states only the three evidence files that sit in that folder beside it: `authorization.json` (committed before staging), `receipt.json` (the Ship receipt) and `confirm.json` (Confirm's result), the receipt is preserved as soon as staging has answered, and `confirm.json` is kept whatever Confirm's outcome. Ship writes the receipt where the caller says (`--receipt`) and never chooses the folder; Engineering's workflow places the files and raises the pull request.
- **Version and dist-tag are inputs.** PACKAGES decides neither, and applies no release rule.

## Which receipt Confirm consumes

Confirm of a registry takes one of two receipts, and says in its result which (`detail.receiptKind`, `pack` or `ship`):

- **The Ship receipt** (`receipt.json`, written by Ship). This is what the staged-release lifecycle consumes. It binds the authorization (by digest), the staging (npm's answer, with its stage id) and the artifact (the integrity Ship computed itself, equal to the packed one). Confirm judges that all three agree with each other and with what the registry holds.
- **The Pack receipt** (`pack.json`). It describes the artifact only: nothing in it shows that Ship acted, or under which authorization. Confirm compares the artifact with the registry as before and says it did so without Ship evidence. It is for the cases where no Ship exists (a first publication made by hand, whose evidence is the bind check and the Owner's own record).

The one exception is a first publication made by hand, which has no Ship receipt and never will: when the authorization declares `firstPublication: true` (Owner's declaration, as everywhere in this Change), a Pack receipt with that authorization is the manual path. Confirm compares the artifact with the registry and the identities with what the authorization declares, and states in its result that it did so without Ship evidence (`detail.receiptKind` is `pack`, `detail.manualPublication` is `true`); it claims no staging. An authorization that does not declare `firstPublication: true` keeps the rule below.

The staged-release lifecycle cannot pass on a Pack receipt alone: given `--authorization` (the lifecycle always has one), Confirm refuses a Pack receipt as UNKNOWN, because the Ship evidence that the authorization and the staging are bound to the artifact is missing. A Ship receipt that records npm's refusal (`npm.outcome` is not PASS) is FAIL when the registry nevertheless holds the version, and its `shipIntegrity` differing from its `tarballIntegrity` is FAIL. The observation and local modes are unchanged, and a Ship receipt may also be given to them as the receipt of the artifact.

## What Confirm establishes of the published version

Presence of `trustedPublisher` or `approver` on a version is not evidence by itself. Confirm of a published version (`--expect published`, the only expectation that can be observed) compares, wherever the registry shows them, the artifact and the identities with the authorization:

- artifact: the version, the integrity of the bytes served (rehashed on arrival) and the dist-tag against the receipt and the authorization, as in GAP1;
- identities: `_npmUser`, and inside it `trustedPublisher` (`id`, `oidcConfigId`) and `approver` (`name`, `email`), as the public packuments state them (HOSTS DO #4570), against what the authorization declares for them (the names `npmUser`, `trustedPublisher`, `approver` follow the registry's; Engineering's CHG30 owns the authorization and confirms them);
- attestations: none of the public packuments states any (`dist.signatures` is a registry signature, not an attestation), so Confirm does not claim them; a registry that shows them later is a later amendment.

For each identity: declared and observed equal is agreement; declared and observed different is FAIL; declared and not shown is UNKNOWN (not observable); shown and not declared is UNKNOWN (agreement cannot be established); neither is nothing to establish (a first publication made by hand has no trusted publisher). The whole is FAIL if anything differs, UNKNOWN if anything that must be established is not observable, PASS only when everything that is observable agrees. The result lists each identity with what was declared and what was observed, so a reader sees which were checked.

## The Ship receipt fields

Field names follow the Pack receipt where it already names a thing (`name`, `version`, `tarballIntegrity`, `identity`). The Ship receipt is `receipt.json` of the release folder, and it is the only receipt there; the facts only the workflow knows (the staging run, the dispatched revision) are the workflow's own metadata, kept apart from `receipt.json` and from Confirm's result, and the workflow writes no receipt of its own and adds nothing to the Ship receipt (Engineering, CHG30, to confirm).

| Field | Meaning |
| --- | --- |
| `name` | Package name, from the Pack receipt. |
| `version` | Version, from the Pack receipt. |
| `tarball` | File name of the packed tarball (no folder). |
| `tarballIntegrity` | sha512 integrity of the packed tarball, as Pack verified it. Confirm's "integrity" equality compares this. |
| `identity` | `{ version, digest }`, the package identity of the Pack receipt. |
| `registry` | The registry address Ship was given. |
| `distTag` | The dist-tag Ship was given (an input). |
| `authorization` | `{ digest, sourceRevision, firstPublication }`: the sha512 digest of the authorization file, and the two declarations copied as given (`sourceRevision` omitted when the authorization has none, `firstPublication` false when absent). |
| `npm` | What HOSTS and npm answered, as HOSTS gave it: `{ outcome, npmVersion, exitCode, tag, stageId, stdout, stderr }`. `stageId` is the stage id npm states (null when the answer states none, which is also what a refusal gives). The raw output is kept whole, a refusal included. |
| `shipIntegrity` | Ship's own sha512 of the tarball it handed to HOSTS, computed by Ship, because npm's log masks the integrity it staged. Equal to `tarballIntegrity` by construction; the redundancy is the evidence. |

Confirm given the receipt and the authorization compares `name`, `version`, `tarballIntegrity` (against the authorization's `integrity`), `distTag`, `registry` (against the authorization's `destination`), `sourceRevision` and `firstPublication`, and reports any difference as FAIL.

## When Confirm does not pass

The record of a delivery does not depend on Confirm. Three guarantees, each verified by TC70:

1. **The staging evidence stands alone.** `receipt.json` is complete for audit by itself: it is written as soon as npm has answered, the answer of a refusal included, as the last act of Ship and before anything else, whatever Confirm later says. A delivery refused by a gate before npm was asked wrote nothing because nothing happened. The receipt is preserved permanently without waiting for a Confirm PASS. Success of staging is evidenced by the receipt and not by a Confirm PASS. A release whose Confirm is FAIL, UNKNOWN, interrupted or never run has a receipt and no (or a non-PASS) `confirm.json`, and that is a recorded, valid state: staged and not confirmed. Confirm never changes a receipt (it reads), and a receipt is never overwritten.
2. **Traceability throughout.** The receipt names the authorization it ran under by digest. Confirm's result names the receipt (and the authorization, when given) it judged by digest, in `detail.trace`, whatever the outcome. So authorization, receipt and confirmation are linked by content at every stage of an interrupted release, and a later Confirm run of the same receipt adds to the trail.
3. **Confirm can run later, from the receipt alone.** Everything Confirm needs about the artifact is in the receipt, so it can be repeated after an interruption or an UNKNOWN. An interrupted Ship that wrote no receipt is not a pass either: the registry read of Confirm establishes what the registry holds, and a version not matching or absent is FAIL, never confirmed.

What the workflow stores, when, and by which pull request (for example the receipt preserved before Confirm runs, and `confirm.json` of a non-PASS) is Engineering's (CHG30). PACKAGES states only what must survive and what links the files.

## First publication and the source revision

Both are declared, not inferred (Engineering CHG30, Kai): the authorization says `firstPublication` (absent means false) and names the `sourceRevision`, a commit that holds the package content. Ship judges neither, because the guard and the first-publication rule are Engineering's and the Git history is not PACKAGES' to read. Ship copies both from the authorization into the receipt as given, so that the receipt and the authorization agree by construction, and Confirm can show they do: given the receipt and the authorization, it reports a disagreement on version, integrity, `sourceRevision` or `firstPublication` as FAIL. The dispatched commit of the staging run (Engineering's `dispatchedRevision`) is evidence of the workflow, not of Ship: it is part of the workflow's own evidence, kept apart from the immutable Ship receipt, which it never enters, and PACKAGES neither requires nor knows it. Confirm reports what the registry holds as facts in its result (the versions, the dist-tags and the digest of the bytes served) so Engineering's rule (for example that `latest` never points at a prerelease, or what a first publication may look like) reads them, and decides none of it itself.

## Using HOSTS

PACKAGES consumes the HOSTS library the way it consumes SHARES (`14-operations/shares-dependency.md`): a bundled dependency from the verified local tarball in `vendor/`, replaced by the npmjs package when HOSTS is published. The tarball is Picked and Packed from HOSTS main with PACKAGES itself. HOSTS' package exports carry no type declarations yet; the DO holds a minimal local declaration for the four functions it imports, as for SHARES, and its retirement joins the rc.1 release block. PACKAGES and HOSTS stay independent in what they decide: HOSTS knows no Publisher and no release rule.

The functions are `viewPackage`, `fetchTarball` (rehash, written only when every stated digest and the receipt agree) and `stagePublish` (`npm stage publish` of exactly the file, with an explicit dist-tag). Their outcomes map straight to Ship and Confirm: HOSTS PASS is a delivered or confirmed fact, FAIL is an established negative, UNKNOWN is UNKNOWN.

**How a Case replaces the npm program.** HOSTS' `stagePublish` takes the npm program as a parameter. The Case for Ship calls the library entry of Ship (exported from the TypeScript source) so it can pass the test double, and no command-line option or environment variable is added for it. If that proves not enough the DO raises an amendment before changing the Case.

## Needs and order

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-typescript-baseline.md) | The CHG25 DO is merged on main: PACKAGES is TypeScript and built by itself. The Cases and the new code are TypeScript. | PACKAGES (CHG25) |
| [BLK2](blocks/BLK2-hosts-npmjs-consumable.md) | The HOSTS npmjs functions are consumable by PACKAGES: a verified HOSTS tarball built from main that carries them. | HOSTS, with PACKAGES Pick and Pack |
| [BLK3](blocks/BLK3-hosts-observable-identities.md) | HOSTS `viewPackage` states, per version, the identities the registry shows publicly (`_npmUser`, and inside it `trustedPublisher` and `approver`), and the result of `stagePublish` carries the stage id npm states. | HOSTS (its staged-read PLAN) |

What npmjs does not show publicly stays unobservable, and Confirm says so (UNKNOWN), never a guess: the staging queue is not public (a request for it answers 401), so `--expect staged` is always UNKNOWN, and the whole trusted-publisher configuration is not public either. Successful staging establishes only that npmjs accepted the OIDC identity of that operation; Confirm claims no more than the registry shows.

## A Case this Change adjusts

Bundling HOSTS into PACKAGES (BLK2) puts HOSTS' own built files in the PACKAGES tarball, under `skills/kaal-packages/node_modules/@kaihacksai/kaal-hosts/dist/13-source/`. TC58 (CHG25, GAP2) asserts that no entry of the tarball contains `/13-source/`, which was meant to say that the source folder of PACKAGES itself is not distributed. A bundled dependency may use any folder name, so with HOSTS bundled that assertion fails for a reason that is not a defect. TC58 keeps its intent and narrows the entries it inspects to the package's own paths: entries under a bundled dependency (`node_modules/`) are left out of the source-folder assertion, while the assertion that no TypeScript implementation source is distributed still covers every entry. SHARES, bundled the same way, carries no such folder name, which is why this did not show before.

## Not in this Change

`bind` as a shared internal helper, the promotion of the CHG8 and CHG10 Cases into requirement Cases, and removing the local-folder and observation modes of Ship and Confirm stay with the rest of step 6 (their evidence is still needed). `verify self` and Case labels are step 5. HOSTS work for files and commands is step 7. No publication, WIRE, permission or ruleset change; PACKAGES stays private.
