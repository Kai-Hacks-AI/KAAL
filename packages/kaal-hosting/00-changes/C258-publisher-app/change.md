# C258 change

## From

The standard cannot declare an App that creates release tags, and Hosting has no function that creates one. Without both, the Publisher App cannot be declared in filed truth, its installation cannot be checked at mint, and nothing keeps the code that uses it to creating tags.

## To

One ability, one role and one create-only function. (hosting/C258)

1. **hosting/F130** [hosting/I22]: `create-tags` is an ability, mapped to `contents: write` (GitHub has no smaller permission that creates a tag). `APP_ROLES` gains `publisher`, which may hold `read-contents` and `create-tags` and nothing else. The other three roles may not hold `create-tags`, and the publisher may not hold `write-contents`, `approve-pull-requests`, `raise-pull-requests`, `enable-auto-merge`, `post-checks` or `read-pull-requests`. Hosting maps abilities; it does not say which tags may be created: that is the ruleset's (Release's).
2. **hosting/F131** [hosting/I22]: `createTag(repo, { name, revision }, { grant, allowed, fetch?, api?, now? })` needs a grant holding `create-tags` and the authorized scope `allowed`. It sends one `POST /repos/{repo}/git/refs` of the fixed form `{ ref: "refs/tags/<name>", sha: <revision> }` and verifies what GitHub made (the ref, and that it points at `revision`) before it returns a frozen fact attributed to the grant. It is create-only: an existing tag is `TAG_EXISTS` (HTTP 422 from GitHub, "Reference already exists") and is never moved; no function of Hosting updates or deletes a tag or any ref, and `createTag` sends no `PATCH` and no `DELETE`. **The scope is the caller's, never Hosting's** (CPO review): `allowed` is a required, non-empty list of name patterns supplied by the consumer that owns the actual pattern (for the release tags, Release, with the same text its ruleset uses after `refs/tags/`). In a pattern `*` matches any run of characters except `/`, everything else matches itself; a pattern that is only wildcards, an empty one or a non-string is refused. `createTag` refuses before any request a name that matches no pattern (`TAG_OUT_OF_SCOPE`), so a scope that is missing, empty or wrong creates nothing. Hosting names no package scope and no consumer pattern: no source under `scripts/github` contains the string `@kaihacksai`. It also refuses before any request a forged grant or one without `create-tags`, a name that is not a valid tag name (empty, a leading `-` or `/`, `..`, a space, a control character, `~^:?*[\`, a trailing `/` or `.lock`, a name that starts with `refs/`), a revision that is not a full lower-case commit id, and any key the caller adds (the options and the request are closed): the caller names no App, token, authority or ref outside `refs/tags/`.
3. **hosting/A58** [hosting/F130, hosting/F131]: `app-declaration.ts` holds the ability and the role; `scripts/github/app-tags.ts` holds `createTag`, built like `postReview` (the grant first with `useGrant`, one request, each answer verified, the fact attributed with `attribute`); `platform-failure.ts` classifies its failures as for the other adapters. `app-token.ts` and `app-manifest.ts` need no change.
4. **The residual risk, stated so the reviewer sees it.** Hosting cannot narrow the token. `create-tags` is `contents: write`, and GitHub's installation token carries that permission as a whole: the same token can update and delete any ref and push commits, and as the sole bypass actor of the ruleset it passes every rule of "40 - publishing" (creation, update, deletion, non-fast-forward). What Hosting keeps is its own code: there is no function that updates or deletes a ref, no ability for it, and a Case that fails if `app-tags.ts` ever sends a method other than `POST`. Whoever holds the App's private key can do more than Hosting's code does. That key is Kai's and Release's to keep; the App's reach is the ruleset's and the key's to limit, not Hosting's.
5. **Cases.**
   - hosting/T2018: `create-tags` maps to `contents: write` in the rendered manifest; the publisher role allows exactly `read-contents` and `create-tags`; `checkAppRole` names `create-tags` for the approver, inspector and dispatcher and names every ability beyond the two for the publisher; the installation must hold `contents: write` exactly when the declaration lists `create-tags`.
   - hosting/T2019: `createTag` sends one POST of the fixed form with the grant's token, verifies the ref and its commit, and returns a frozen fact Hosting made (a copy is not Hosting's fact).
   - hosting/T2020: refusals before any request (forged grant, grant without `create-tags`, a missing or empty `allowed`, a pattern that is only wildcards, a name outside every pattern, each invalid name above, a revision that is not a full commit id, an added key), and an existing tag is `TAG_EXISTS` after exactly one request, with no second request and no `PATCH`.
   - hosting/T2021 (outer Case, `04-test/engineering-check/plan/`: it reads the source): `app-tags.ts` sends no method but `POST`, no file under `scripts/github` has a function that updates or deletes a ref or a tag, and none contains the string `@kaihacksai` (the scope is the consumer's).
6. **Order of the Changes.** This DO is cut after hosting/C244 reaches `main` (both change `app-declaration.ts`). Review's declaration of the Publisher is merged only after this Change is on `main`. Kai creates the App and its installation by hand, with `Contents: write` and nothing more, and tells Release its id; the ruleset side is Release's (step S6).

## Because

Kai wants only a named Publisher App to create release tags. The standard must be able to say so (the declaration and the adoption check), and Hosting's code for it must create a tag and nothing else. The weight of the safety is the ruleset's and the key's, and the PLAN says so instead of implying that Hosting limits the token.

## FAR (because of Features we have to Accept Regression)

1. Regression: none. No existing Case changes.
2. Accept list: none.
3. Feature Cases, RED today: T2018 to T2021 (drafts in this folder). They fail on `main`: `create-tags` is not an ability, `createTag` does not exist.

## Not in this Change

The Publisher declaration (Review's), the App, its key and its installation (Kai's), the ruleset and its bypass entry (Release's), any WIRE, workflow, publication or release, a function that updates or deletes a tag, the consumer's pattern (Release owns it and supplies it at the call), and a promotion.

## Questions

1. Should the tag be annotated or lightweight? As written it is lightweight (one `git/refs` call, no tag object): the tag-to-release flow needs the name and the commit only. An annotated tag needs a second call and a tagger identity, and is a separate Change if Release wants it.
2. Release supplies `allowed` (the pattern its ruleset uses, `@kaihacksai/*@*`) when it calls `createTag`; the PLAN asks Release to confirm that the pattern text and its use of `*` (any run of characters except `/`) are what the ruleset's `refs/tags/` include pattern means.
