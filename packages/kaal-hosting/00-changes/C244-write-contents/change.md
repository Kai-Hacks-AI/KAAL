# C244 change

## From

The standard knows no ability that writes contents. A declaration that lists one is refused, and an installation that holds `contents: write` is refused at mint. Kai's wish to widen the Approver to `Contents: read and write` (to see whether GitHub then counts its review) cannot be written down in filed truth, and widening the App first leaves the Approver without a token until the declaration agrees.

## To

One new ability and its role, nothing that uses it. (hosting/C244)

1. **hosting/F129** [hosting/I22]: `write-contents` is an ability, mapped to `contents: write`. With `read-contents` listed too, the permission is `contents: write` (highest level per permission, as today). It is allowed to the `approver` role only: `APP_ROLES.approver` lists it, and `checkAppRole` names it for the inspector and the dispatcher. No Hosting operation needs or uses it: no adapter function takes a grant for it, and the Approver's operations ask for the abilities they ask for today. It is held so that GitHub counts the App's review; that is a hypothesis under test (C243), not a requirement of the standard.
2. **hosting/A57** [hosting/F129]: `app-declaration.ts` holds the entry in `ABILITY_PERMISSION` and in `APP_ROLES`; its note changes from "no ability writes contents" to "the only ability that writes contents is `write-contents`, held by the approver and used by no operation". The mint (`app-token.ts`) and the manifest renderer need no change: they take `permissionsOf`.
3. **Cases.**
   - hosting/T1968: `write-contents` validates; `permissionsOf(["read-contents","write-contents"])` is `{ contents: "write" }`; the rendered manifest holds `contents: write`; `checkAppRole` allows it for the `approver` and names it for the `inspector` and the `dispatcher`.
   - hosting/T1969: the adoption check. An installation holding `contents: write` under a declaration that lists `write-contents` mints; the same installation under a declaration that lists only `read-contents` is refused `APP_INSTALLATION_MISMATCH`, and a declaration that lists `write-contents` over an installation with `contents: read` is refused the same way.
4. **Amended Case (this PLAN is the amendment).** hosting/T319 (`app-manifest.test.mjs`) drops its row "an ability that writes contents: `write-contents`"; its rows for `write-workflows`, `administration` and `write-secrets` stay.
5. **Hypothesis-bound, not permanent (CPO review).** `write-contents` is held on a hypothesis: that GitHub counts the Approver's review only once the App can write. The App's underlying write authority is not removed by Hosting having no operation that uses it, so it is authority all the same. The ability and the App's `Contents: write` therefore stay only while the C243 result supports them, and the Owner decides retention.
   - **If the probe fails** (the review is still not counted once the App holds write, probe #3457 read at its settled state): the App is narrowed back to `Contents: read` by Kai, Review's declaration returns to `read-contents`, and Hosting removes `write-contents` (its entry, its role line, T1968, T1969 and this Change's F129 and A57) in a Change of its own. Until the App is narrowed, the Approver cannot mint (the adoption check), which is the safe direction.
   - **If it succeeds**: Kai decides, in the C243 ACT, whether the App keeps the permission (retained, with the reason filed in the declaration's owner record) or another route is taken (a write-access reviewer); nothing retains it by default.
   - Rollback order is the reverse of adoption: App first (Kai), then declaration (Review), then ability (Hosting).
6. **Order of the Changes.** Hosting's ability reaches `main`, and a Hosting build that Release's workflows run, before Review's declaration change lands. Kai widens the App by hand when he chooses. Between the widening and the declaration, the Approver cannot mint (above); SYNCs then take Kai's hand approval, as they do today.

## Because

A review counts only if GitHub treats the App as able to write, and the declaration must say what the App holds or the mint refuses it. The ability is the smallest change that lets the filed truth match the App, and it lets no Hosting code write contents.

## FAR (because of Features we have to Accept Regression)

1. Regression: the T319 row above is removed on purpose; no other Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T1968 and T1969. Both fail on `main`: `write-contents` is not an ability.

## Not in this Change

The declaration change (Review's), the widening of the App (Kai's), any WIRE, ruleset or flag, an ability that writes workflows, administration or secrets, any adapter operation that writes contents, and a promotion.

## Questions

1. Retention is the Owner's decision, taken from the C243 result, as stated in To 5. Nothing here makes the ability permanent.
