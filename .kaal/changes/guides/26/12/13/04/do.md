# DO - GUIDES publishable manifest (CHG24)

PLAN [#5090](https://github.com/Kai-Hacks-AI/KAAL/pull/5090) is merged on the collector `kaal/guides/publishable-manifest` (CPO-approved) and main is synced into it (SYNC #5091), so the readiness record of CHG23 is present. This DO removes `private` and makes the manifest publishable, and keeps the record consistent in the same change. It runs no Pick or Pack for release, no demonstration, tag or publication, and authorizes none.

## What changed

- `package.json`: `private` removed; `publishConfig: { access: "public" }`, `repository` (git URL of the KAAL repository, `directory` `packages/kaal-guides`), `homepage` and `bugs` added, as on SHARES, BOOTS and HOSTS. Name, version `0.0.1-rc.0`, `files`, `bin`, `engines`, dependencies and `kaalBuild` are unchanged.
- `14-operations/release-readiness.md`: the `private flag` row now reads "not set", so TC85 agrees with the manifest. Nothing else in the record changes.

## Verified

- TC86 (4 tests) was RED on the PLAN (3 failing) and is GREEN (4 of 4) on this DO. TC85 stays GREEN against the changed manifest and row. `test:source` 82 of 83 (only TC64's RH1 test RED, accepted by the Owner); `test:changes` 100 of 105, 0 failing.
- Pick (read-only, local, not the release artifact) on the new manifest: verdict `ready-to-pack`, `visibility: public`, no findings (content digest `sha512-48TxGCokz/wRcRQEECPYv1EDmcu04BKmhSoGWM2dCJow6d1pXzWSoq1iQMPS7YXHX0YDsP0JSIVm4T/7WpCZnw==` for this tree; not release evidence, which is made at a named main commit). Whether Pick resolves for publication is PACKAGES' call, which the Owner asked it to confirm.
- The content and tarball digests pinned in RH2 no longer describe main, because `package.json` is a delivered file. RH2's evidence and pins stay as recorded; this is not a re-pin.

## Not this Change

Pick and Pack for the release, the consumer demonstration, the tag, the authorization record and the publication; each is the Owner's own decision.
