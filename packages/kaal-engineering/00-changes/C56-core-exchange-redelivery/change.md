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

## PLAN amendment (29 Nov): the cross-product Case T1888 joins the set

The CPO decided on hosting/C219 (D3) that the Case reading Hosting's Node against Core's Capability Definition is Engineering's. Hosting's Node (`kaal/Hosting.md`, shipped as `dist/kaal/Hosting.md`) must be typed `KAAL Capability`, with a type id equal to the SHA-256 of the exact bytes of Core's `KAAL-Capability.md` (`56fe97bf…bcf02e`, equal on main and on `kaal/core/exchange`). It reads two packages, so it is not a Hosting Case; Hosting keeps its own Case, which judges Hosting alone.

- **F117 and T1888** in `engineering/placement/02-requirements/F117-hosting-is-typed-by-core/`, a `.red.mjs` draft. RED on this tree (Hosting is typed `KAAL Extension`); GREEN over a scratch tree whose Hosting Node is typed `KAAL Capability` with that id; scratch removed. T1888 is Engineering's number (Core confirmed it is free).
- It reads Hosting's Node at `kaal/` or, after the layout migration, at `13-source/kaal/`, and fails if both exist.
- The DO of this Change renames it to `.test.mjs` only when it lands with Core's C51 and Hosting's C219 as one set; before that it cannot be GREEN, so it stays a draft in the collector and in the re-land.

## PLAN amendment (2 Dec, CPO hold on #3279): the Hosting Node Case leaves, C56 follows Core C51 alone

- **T1888 and F117 leave.** The cross-product Case (Hosting's Node typed by Core's Capability Definition) is its own Change, engineering/C321 (collector `kaal/engineering/hosting-node-case`), gated only by Hosting's C219. The section above that joined it to this set is withdrawn; the draft is removed from this collector.
- **C56 depends on Core C51 only.** The order the CPO set is Hosting C219, then Core C51, then this Change, each independently deliverable. The redelivery needs the packed Core payload at a revision on main, which is Core C51; it needs nothing from Hosting.
- **Acceptance stays green on Core C51's arrival.** `embed.test.mjs` discovers the payload it embeds (engineering/C320, #3721), so Core's rename does not turn Acceptance red. The patch `embed-exchange.patch` of this Change is therefore reduced: the DO applies it only for what C320 leaves hard-coded, and C320's DO is a prerequisite of this DO. If C320's DO removes every name, the patch is dropped from this Change at the DO and recorded.
- **Not changed:** the redelivered files, the 11-file set, T1593, the exclusion of `core/LOVE.md`.
