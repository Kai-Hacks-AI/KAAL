# C211 baseline

The baseline is the C210 collector (`classifyPlatformFailure`, whose `budget` and `bucket` inputs this Change feeds) on `main` once it is promoted. The drafts run against it before then.

## The real boundaries

What GitHub's documentation says today (REST rate limits; GitHub Apps rate limits). Hosting hard-codes none of them; a figure is read from `x-ratelimit-limit` of an answer.

- The workflow token (`GITHUB_TOKEN`): 1,000 requests an hour for each repository (15,000 for a GitHub Enterprise Cloud resource). This is the bucket that ran out on 28 November, and it is shared by every workflow of the repository.
- An App's installation token: at least 5,000 requests an hour (15,000 on Enterprise Cloud); it is its own budget, so an App's reads are not drawn from the workflow token's.
- Secondary limits, subject to change without notice: at most 100 concurrent requests, and at most 900 points a minute for REST. These come with `retry-after` and do not show in `x-ratelimit-remaining`.
- `GET /rate_limit` does not count against the limit; it lists each bucket (`core`, `search`, `graphql`, `code_search` and others).
- Each answer carries `x-ratelimit-resource`, `-limit`, `-remaining` and `-reset`.

What is **not** known, and stays a named follow-up: the live figures of KAAL's own installation and repository (the real limit per bucket, and how much each workflow uses). They need one real `GET /rate_limit` from the workflow token and from each App, recorded once; no Case here can observe GitHub. Until then the counter reports only what the headers of real answers said, and says nothing where they said nothing.

## Today

- `AppAdapterError` keeps status and headers of a failed write and, since C210, of every failed call, but nothing counts the calls that succeeded.
- `classifyPlatformFailure` takes an exhausted `budget` of the same `bucket` and gives `rate-limited` on `budget`, but nothing produces that budget: the caller must already have it.
- Controls' C180 PLAN names the measures `platform-calls`, `platform-calls-<operation>`, `platform-budget-remaining`, `platform-budget-limit` and `platform-budget-reset-in` as what it expects its suppliers to provide, passed as a `{ counter }` option.
