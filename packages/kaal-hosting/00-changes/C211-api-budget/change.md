# C211 change

## From

No fact says how many calls were made to the platform, of what kind, or what GitHub last said was left. A limit shows only when a call fails, and then only as one failure. Controls' reporting cannot tell "no calls were made" from "nobody counted", and the budget a failure rests on (`budget` of `classifyPlatformFailure`) has no supplier.

## To

One counter, one counted fetch, one set of measures, and one budget fact. All pure, none of them an enforcement.

1. **The counter.** `createCallCounter()` returns `{ record(call), snapshot() }`. `record({ method, path, status?, headers? })` counts one call. `snapshot()` returns a frozen copy `{ calls, operations, buckets }`.
   - `operations` maps each operation to its count. An operation is the method and the path with the owner and repository (`/repos/{owner}/{repo}`), every number (`{id}`), every 40-hex commit (`{sha}`) and a branch name (`{branch}`) replaced, without the query, at most 200 characters. It holds no repository, branch, commit or query value.
   - `buckets` maps a bucket to what the last answer that named figures said: `{ limit?, remaining?, resetAt? }`, whole numbers only, the reset as a UTC ISO time. A bucket is named by `x-ratelimit-resource` only when it is one of the buckets GitHub documents (`core`, `search`, `code_search`, `graphql`, `integration_manifest`, `source_import`, `code_scanning_upload`, `actions_runner_registration`, `scim`, `dependency_snapshots`, `audit_log`, `code_scanning_autofix`); any other name is `unknown`, because a name from a header is never trusted to be only a name. A figure the headers did not carry is absent, not zero. The last answer is the last word.
   - A counter holds nothing else of a call: no header, token, body, query or address.
2. **The counted fetch.** `countedFetch(fetch, counter)` returns a fetch that carries out the call and returns GitHub's answer, or throws its error, untouched (the body is still the caller's to read), and records the call after it: with its status and headers when there was an answer, and with neither when the connection was lost. A lost connection is a call.
3. **The measures.** `callMeasurements(snapshot, { now })` returns an object of whole numbers with only the measures that were made: `platform-calls` and `platform-calls-<operation>` when at least one call was counted; and, from the bucket with the fewest calls left whose reset has not passed, `platform-budget-remaining`, `platform-budget-limit` (when a limit was said) and `platform-budget-reset-in` (seconds to the reset, when a reset was said). A measure that was not made is **absent**: nothing counted gives `{}`, calls with no budget header give no budget measure, and after the reset time what was left is not known any more, so the budget measures are dropped, never shown stale and never zero. What a measure means, and what absence means for a verdict, is Controls'.
4. **The budget fact.** `spentBudget(snapshot, bucket, { now })` returns `{ bucket, remaining: 0, limit?, resetAt? }` when GitHub last said that bucket had none left and its reset has not come, and nothing otherwise (never seen, some left, already reset). It is exactly the `budget` that `classifyPlatformFailure` takes, so a text that claims a setting is judged against the real budget of the same bucket. It does not decide that a call may not be made.
5. **Exported** from the package with their types, so Controls (C180) and the checks that read with the workflow token take them by import and carry no copy. The adapters need no change: an adapter already takes a `fetch`, and a counted one is passed there.

## Because

Kai's rule on the API budget: events over polling, Hosting owns the long-term budget mechanism, and savings are measured, not assumed. A saving can only be shown against a count, and a limit can only be told from a setting problem against what GitHub said was left. Controls' reporting expects its suppliers to provide facts and treats a missing measurement as UNKNOWN; this Change supplies them without ever turning a missing one into zero. Keeping the counter free of policy keeps one owner for each idea: Hosting for the platform's facts, Controls for the verdict, each consumer for its own reserve and retries.

## FAR (because of Features we have to Accept Regression)

1. Regression: Hosting's Cases T1 to T366 stay GREEN. Nothing existing changes: new exports, no change to any adapter.
2. Accept list: none.
3. Feature Cases, RED today. Executable drafts in this folder (`call-counter.red.mjs`; they run on a checkout of the C210 collector, where they pass against an implementation, and mutants that drop each rule fail them); the DO turns them into delivered Cases **unchanged**.
   - hosting/T367: a counter counts each call by operation with no repository, number, commit, branch or query in it, keeps the last word of GitHub on each bucket with only the figures its headers carried, is frozen and copied, and names a bucket only from the documented list.
   - hosting/T368: the measures are only those made: nothing counted gives none, calls with no budget header give no budget measure, the budget measures are those of the bucket with the fewest calls left, and they are dropped after the reset time; every value is a whole number.
   - hosting/T369: a spent budget is handed over exactly as `classifyPlatformFailure` takes it and drives the `budget` basis; nothing is said when it is not known, not spent or already reset; the counter refuses nothing.
   - hosting/T370: a counted fetch returns the answer and the errors untouched, counts a lost connection, and keeps nothing of the request but its operation: no header, query, body, name or token.

## Not in this Change

Any DO. Enforcement and policy: refusing, delaying or retrying a call, a reserve, a wait, a backoff, and which workflows move to an App (hosting/C116 and later Changes; the Owner decides what changes who draws on which budget). Reading the live figures (`GET /rate_limit` from the workflow token and each App, recorded once): a follow-up that needs a real run and an installation, and nothing here authorizes one. Controls' use of the measures (controls/C180) and Release's adoption. A change of any adapter, workflow, secret, App or ruleset. No WIRE, no publication.

## DO

Not authorized by this PLAN. On the merged PLAN: `scripts/github/call-counter.ts`, the export, T367 to T370 as delivered Cases, the ids in `04-test/package-check/testing.md`, the element texts (F116, A53), the README and operations entries.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
