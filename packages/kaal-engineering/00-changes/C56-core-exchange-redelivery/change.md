# C56 change

Asked by Core (29 Nov, D11): raise a PLAN to redeliver `engineering/core` from the packed Core payload and update the Cases that name the old file. This is not the phase-control adapter (engineering/C51, #3178).

## What changes (the DO)

1. **Redelivery.** `engineering/core` takes from the packed Core payload (core/C51, branch `kaal/core/exchange`) `core/KAAL-Exchange.md` in place of `core/KAAL-Extension.md`, and the new `AGENTS.md` and `KAAL-KERNEL.md`. The file set stays what it is today (11 files); this Change adds nothing and drops nothing apart from the rename. It neither endorses nor changes the exclusion of `core/LOVE.md` from `engineering/core`: that is a question for Core and the CPO, not settled here. The bytes are the payload's, copied, never hand-edited. Provenance: the DO records the exact source revision the files were copied from (the commit of Core's change on main, once it has landed), in its evidence. Under the inventory (engineering/C55) the copy stays a `candidate` until a deployment, not this copy, makes it `verified`.
2. **`engineering/acceptance/embed.test.mjs`** (patch `embed-exchange.patch`). The hand-written file list of the packed package (line 78), the Engine key lists (lines 208 and 360) and the identify list (line 222) name `KAAL-Exchange` where they name `KAAL-Extension`. The patch also takes Core's confirmed names: the `foundation()` member `f.extension` becomes `f.exchange` (line 223), the type at line 227 is `KAAL Exchange`, its variable is `exchangeType`, and the test title at line 231 says "an Exchange". The `ok: N Nodes admitted` counts are not renamed: Exchange replaces Extension one for one, so the DO confirms them against the real packed payload and does not hard-code a guess.
3. **T1593 (F55).** `CORE` lists `KAAL-Exchange` where it lists `KAAL-Extension`.

## Order

This Change lands with Core's core/C51 and Hosting's retype, as one set, behind the delivery chain. Until core/C51 is in the base of this collector, the acceptance Case cannot pass (its package is still the old payload), so the DO takes core/C51 by a sync first. Nothing here merges to main before the set is ready.

## What this Change pins

- T1593 (amended, RED until the DO): `engineering/core` holds `core/KAAL-Exchange.md` and no longer `core/KAAL-Extension.md`.
- `embed.test.mjs`: the amendment is the reviewed patch `embed-exchange.patch` in this folder (lines 78, 208, 222 and 360). It is not applied in the PLAN, because the Acceptance check runs that Case on every PR and would fail the PLAN itself; the DO applies exactly this patch, together with Core's payload, so the Case is GREEN when it changes.

No new Case: the copy is checked against the package by the acceptance Case that already runs, and a Case that compared the live copy to the live payload would turn main red whenever Core changes alone (that is the placement control of F14, advisory first).

## Not in this Change

Any change to Core's payload, API or Definitions; a WIRE; a release; the layout migration of any package.
