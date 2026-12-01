# C285 change

## From

The AID apps' GitHub mechanics are split: reading and the raise of a dispatched pull request sit in Release's scripts with a raw token, while Hosting holds the rest. Hosting has no fact for when a pull request merged, no create that returns "already exists" as a fact, and its role table does not say which neutral act each App performs.

## To

Two additions, nothing removed (amended 1 December on the CPO's review: two items, no actor-specific mapping in Hosting). (hosting/C285)

1. **hosting/F133** [hosting/I22]: **`mergedAt` on the pull request fact.** `PullRequestFact` gains `mergedAt: string | null` (GitHub's `merged_at`, as given, or null while not merged), so a caller that orders the merged pull requests of a branch needs no raw read. `merged` stays as it is. No other field changes.
2. **hosting/F134** [hosting/I22]: **`createDraftPullRequest(repo, { head, base, title, body }, { grant, fetch?, api?, now? })`.** One `POST /repos/{repo}/pulls`, always `draft: true`, with a grant that holds `raise-pull-requests` and `read-contents`. The request and the options are closed: a caller adds no key (no `draft`, `maintainer_can_modify`, label, reviewer, auto-merge or token). It verifies what GitHub made (the number, the head ref, the base ref and that it is a draft) and returns a frozen fact `{ number, url, head: { ref, sha } }` attributed to the grant. GitHub's refusal of a second open pull request for one head and base (HTTP 422, "A pull request already exists") is the typed failure `PULL_REQUEST_EXISTS`, not a generic one. Hosting knows no branch pattern, no title form, no marker and no `main`: **what to raise and whether to raise it again is the caller's** (Controls' dispatch policy: do not dispatch twice for one revision, refuse when the tip moved). The caller reads the revision with `readRef` and the earlier pull requests with `listPullRequests` before it calls; both exist.
3. **hosting/A59** [hosting/F133, hosting/F134]: `scripts/github/app-reads.ts` gains `mergedAt`; the new `scripts/github/app-pulls.ts` holds `createDraftPullRequest`, built like `postReview` (grant first with `useGrant`, one request, each answer verified, the fact attributed); `platform-failure.ts` classifies its failures as for the other adapters. `raisePullRequest` is not changed: it stays the declared-type raise for Engineering; this one is the dispatcher's bare draft.
4. **Cases.**
   - hosting/T2076: `listPullRequests` returns `mergedAt` as GitHub's string for a merged pull request and null for an open or unmerged one; `merged` is unchanged.
   - hosting/T2077: `createDraftPullRequest` sends one POST of the fixed form with `draft: true` and the grant's token, verifies the answer and returns a frozen fact Hosting made.
   - hosting/T2078: refusals before any request (forged grant, grant without `raise-pull-requests`, an added key, an empty or non-string field, an invalid repo) and the 422 "already exists" answer as `PULL_REQUEST_EXISTS` after exactly one request; any other 422 or failure is the generic classified failure, not "exists".
   - hosting/T2080 (outer Case, `04-test/engineering-check/plan/`: it reads the source): no file under `scripts/github` imports a KAAL package other than Hosting itself, and `app-pulls.ts` sends no method but `POST` and no body key beyond the fixed five.
5. **Order of the Changes.** Independent of hosting/C258 (this Change does not touch `app-declaration.ts`). Release adopts after this Change is on `main`.

## Because

Kai ruled that Controls owns the concept and Hosting every GitHub mechanic. Most of the mechanics already have a Hosting home; these are the three pieces that do not, and the smallest set that lets Release's scripts hold no GitHub call of their own.

## FAR (because of Features we have to Accept Regression)

1. Regression: one Case is amended on purpose. hosting/T322 (`app-reads.test.mjs`) compares the whole fact of `listPullRequests` with `deepEqual`; its expected fact gains `mergedAt` (`"2026-11-25T10:00:00Z"` for its merged pull request). This PLAN is the amendment. The three role keys are untouched and no other Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T2076 to T2078 fail on `main` (no `mergedAt`, no `createDraftPullRequest`); T2080 fails because `app-pulls.ts` does not exist. Drafts in this folder.

## Assessment (not a commitment): the pre-existing `APP_ROLES` / `checkAppRole` coupling

Hosting's `APP_ROLES` fixes three role names (`approver`, `inspector`, `dispatcher`) and the abilities each may hold (hosting/C212); `checkAppRole` names a role outside them. That is actor-specific knowledge inside Hosting, and F135 as first drafted (act names beside it) would have deepened it, so F135, A60 and T2079 are withdrawn from this Change (ids returned to Core).

A compatible path, for a Change of its own, without breaking current consumers:

1. `checkAppRole(declaration, roles?)` takes an optional consumer-supplied table (role name to abilities), validated as closed data; with it, the declaration is judged against it alone. Omitted, behaviour is exactly today's, so Review's declarations and checks keep passing unchanged.
2. Review and Controls supply their tables (Controls owns the actor strategies; the roles follow from them). Each consumer adopts in its own Change.
3. Only when no caller omits `roles`, a last Change removes the built-in table. Hosting's rule that no App holds both `raise-pull-requests` and `approve-pull-requests` is platform-neutral separation of duty and stays as a table check.
4. hosting/C258 (the Publisher role) adds one more row to the built-in table while it exists; under this path its row would move to the consumer that owns it (Review). That ordering is for the CPO.

No Case, element or id is claimed for this path here.

## Not in this Change

Release's removal of `gather.mjs`, `raise.mjs` and `makeApi`, and its move from a raw token to a grant (Release's Change after this); Controls' neutral judgements and its Case that its acts agree with the table; Review's declarations; any Hosting function that reads the facts of a collector as a bundle (the caller composes `listBranches`, `compareRevisions`, `readRef` and `listPullRequests`; whether Hosting should offer the bundle is a question below); the freshness and idempotence policy; any workflow, App, key, ruleset or permission; a promotion.

## Questions

1. Is the path in the Assessment the one the CPO wants for the role table (consumer-supplied roles, then retire the built-in)? It is a separate Change and needs no answer for F133 and F134.
2. Order against hosting/C258: none for this Change any more, which does not touch `app-declaration.ts`.
