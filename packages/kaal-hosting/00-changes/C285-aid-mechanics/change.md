# C285 change

## From

The AID apps' GitHub mechanics are split: reading and the raise of a dispatched pull request sit in Release's scripts with a raw token, while Hosting holds the rest. Hosting has no fact for when a pull request merged, no create that returns "already exists" as a fact, and its role table does not say which neutral act each App performs.

## To

Three additions, nothing removed (amended 1 December: no act names in Hosting). (hosting/C285)

1. **hosting/F133** [hosting/I22]: **`mergedAt` on the pull request fact.** `PullRequestFact` gains `mergedAt: string | null` (GitHub's `merged_at`, as given, or null while not merged), so a caller that orders the merged pull requests of a branch needs no raw read. `merged` stays as it is. No other field changes.
2. **hosting/F134** [hosting/I22]: **`createDraftPullRequest(repo, { head, base, title, body }, { grant, fetch?, api?, now? })`.** One `POST /repos/{repo}/pulls`, always `draft: true`, with a grant that holds `raise-pull-requests` and `read-contents`. The request and the options are closed: a caller adds no key (no `draft`, `maintainer_can_modify`, label, reviewer, auto-merge or token). It verifies what GitHub made (the number, the head ref, the base ref and that it is a draft) and returns a frozen fact `{ number, url, head: { ref, sha } }` attributed to the grant. GitHub's refusal of a second open pull request for one head and base (HTTP 422, "A pull request already exists") is the typed failure `PULL_REQUEST_EXISTS`, not a generic one. Hosting knows no branch pattern, no title form, no marker and no `main`: **what to raise and whether to raise it again is the caller's** (Controls' dispatch policy: do not dispatch twice for one revision, refuse when the tip moved). The caller reads the revision with `readRef` and the earlier pull requests with `listPullRequests` before it calls; both exist.
3. **hosting/F135** [hosting/I22]: **Roles are the consumer's.** Hosting knows no AID app name, no act name and no strategy (CPO contract on architecture/C290, 1 December): it keeps only platform abilities (`approve-pull-requests`, `post-checks`, `raise-pull-requests` and the rest). `checkAppRole(declaration, roles?)` takes an optional `roles`: a table the consumer supplies, role name to the abilities that role may hold, validated as closed data (each value a list of known abilities; a name or ability outside the closed set is refused, and the existing rule that no App holds both `raise-pull-requests` and `approve-pull-requests` still applies to a table). With `roles` given, the declaration is judged against it and against nothing else. Without it, behaviour is exactly today's: the built-in table (keys `approver`, `inspector`, `dispatcher`, kept for the adopters that rely on it, and its `publisher` row once hosting/C258 lands) stays as a compatibility default, **not** as Hosting's concept of the Apps. Hosting adds no act text, no `APP_ACTS` and no `actOf`. Retiring the built-in table is a later Change after Review and Controls supply their own tables; its adoption is theirs.
4. **hosting/A59** [hosting/F133, hosting/F134]: `scripts/github/app-reads.ts` gains `mergedAt`; the new `scripts/github/app-pulls.ts` holds `createDraftPullRequest`, built like `postReview` (grant first with `useGrant`, one request, each answer verified, the fact attributed); `platform-failure.ts` classifies its failures as for the other adapters. `raisePullRequest` is not changed: it stays the declared-type raise for Engineering; this one is the dispatcher's bare draft.
5. **hosting/A60** [hosting/F135]: `app-declaration.ts` gains the `roles` parameter of `checkAppRole` and its validation (`checkRoles`, exported); the built-in `APP_ROLES` is unchanged.
6. **Cases.**
   - hosting/T2076: `listPullRequests` returns `mergedAt` as GitHub's string for a merged pull request and null for an open or unmerged one; `merged` is unchanged.
   - hosting/T2077: `createDraftPullRequest` sends one POST of the fixed form with `draft: true` and the grant's token, verifies the answer and returns a frozen fact Hosting made.
   - hosting/T2078: refusals before any request (forged grant, grant without `raise-pull-requests`, an added key, an empty or non-string field, an invalid repo) and the 422 "already exists" answer as `PULL_REQUEST_EXISTS` after exactly one request; any other 422 or failure is the generic classified failure, not "exists".
   - hosting/T2079: `checkAppRole` with a supplied `roles` judges against it and not the built-in table (an App named outside the built-in table passes under a supplied table that lists it, and a built-in name fails under a table that does not); a table with an unknown ability, a non-list value or a role holding both `raise-pull-requests` and `approve-pull-requests` is refused; without `roles` the answers of today's Cases are unchanged; and the package exports no act table (no `APP_ACTS`, no `actOf`).
   - hosting/T2080 (outer Case, `04-test/engineering-check/plan/`: it reads the source): no file under `scripts/github` imports a KAAL package other than Hosting itself, and `app-pulls.ts` sends no method but `POST` and no body key beyond the fixed five.
7. **Order of the Changes.** The DO is cut after hosting/C258 is on `main`, or before it, in whichever order Release's promotion queue takes them; both change `app-declaration.ts`, so the later DO takes the earlier one's lines in a merge of the collector (an Open Question). Release adopts after this Change is on `main`.

## Because

Kai ruled that Controls owns the concept and Hosting every GitHub mechanic. Most of the mechanics already have a Hosting home; these are the three pieces that do not, and the smallest set that lets Release's scripts hold no GitHub call of their own.

## FAR (because of Features we have to Accept Regression)

1. Regression: one Case is amended on purpose. hosting/T322 (`app-reads.test.mjs`) compares the whole fact of `listPullRequests` with `deepEqual`; its expected fact gains `mergedAt` (`"2026-11-25T10:00:00Z"` for its merged pull request). This PLAN is the amendment. The three role keys are untouched and no other Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T2076 to T2079 fail on `main` (no `mergedAt`, no `createDraftPullRequest`, no `roles` parameter); T2080 fails because `app-pulls.ts` does not exist. Drafts in this folder.

## Not in this Change

Release's removal of `gather.mjs`, `raise.mjs` and `makeApi`, and its move from a raw token to a grant (Release's Change after this); Controls' neutral judgements and its Case that its acts agree with the table; Review's declarations; any Hosting function that reads the facts of a collector as a bundle (the caller composes `listBranches`, `compareRevisions`, `readRef` and `listPullRequests`; whether Hosting should offer the bundle is a question below); the freshness and idempotence policy; any workflow, App, key, ruleset or permission; a promotion.

## Questions

1. Should Hosting offer a bundle `readBranchFacts` (ahead of base, tip, merged pull requests newest first, open pull requests) instead of every caller composing four reads? As written it does not: the bundle's shape is a decision about what Controls' facts are, and Controls does not exist yet as a consumer. Release's `gather.mjs` can become a composition of the four existing reads in Release's own Change.
2. Role keys: settled as the consumer's (F135). The built-in table is kept only as a compatibility default; should its removal be scheduled in this Change's ACT instead of a later Change? Not proposed: Review's declarations and Review's own checks use it today.
3. The order against hosting/C258 (above).
