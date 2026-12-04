# C237 change

## From

Release cannot report the nightly SOAK from what Hosting offers. Nothing reads the runs of a workflow, the jobs of a run or a job's log, and nothing keeps one issue up to date. Without them Release would write its own platform calls, which are Hosting's (the platform is Hosting's, the policy is the consumer's).

## To

Three calls, all through the caller's own `gh` (the transport `readPullRequests` uses), so Hosting holds no credential and no App grant is involved. The workflow's token and its permissions are the caller's. The calls are not counted by the call counter, which counts `fetch` calls of an App authority and does not see the caller's `gh` (as for `readPullRequests`); the requirement says so (N16), and counting `gh` calls is a later Change of its own. A failure in transit is repeated three times and any other failure is returned as it is, as `readPullRequests` does; a failure is not classified by `classifyPlatformFailure`. A fact that could not be read is UNKNOWN with the cause, never an empty list, a zero or a clean answer. (hosting/I27, hosting/N16)

1. **`listRuns({ repo, workflow, event?, branch?, since, gh? })`** reads `actions/workflows/<workflow>/runs`, filtered by event and branch and by `created >= since` (an ISO time), a hundred to a page. It returns `{ read: "complete", runs }` when the history after `since` was read to its end, `{ read: "partial", cause, runs }` when it was not (a page cap, GitHub's cap of 1000 results for a filtered listing, or a failure after the first page), and `{ unknown, reason }` when nothing could be read. A run is `{ id, headSha, status, conclusion, createdAt, event, pullRequests }`, `pullRequests` the numbers; `conclusion` is `null` while a run is not finished, never a guess. Rows are in the order GitHub gives, newest first, and a row appears once. There is no `cancelledBy`: GitHub's list does not carry it. (hosting/F126)
2. **`readRunJobs({ repo, runId, jobs?, maxBytes?, gh? })`** lists the jobs of the run's latest attempt and, for each job whose name is in `jobs` (all when none is given), reads its log. A job comes back as `{ jobId, name, conclusion, read, log?, cause? }` with `read` one of `read` (the log text, whole), `expired` (GitHub no longer holds it), `unreadable` (refused or failed) and `too-large` (more than `maxBytes`, default 2 MiB; the log is dropped, never cut). A job not named is not fetched, so a run costs one call for the list and one for each named job. The jobs list itself unread is `{ unknown, reason }`; a job whose log is not `read` makes that job UNKNOWN for the caller, and the answer says so, so an expired night is never a zero. The log is text any step can write: Hosting returns it as data and reads no verdict from it. (hosting/F127)
3. **`upsertReportIssue({ repo, title, marker, label, body, gh? })`** keeps one open issue. The marker (`[a-z0-9-]`, up to 64) becomes a hidden first line of the body that Hosting adds and reads; the issue is found among the open issues that carry `label`, never among pull requests. One match whose body differs is edited (title and body); one whose body is the same is left alone (`unchanged`, no write); none is created once, with the label. More than one match, or a list that could not be read to its end, is refused (`AMBIGUOUS`, `UNREAD`) and nothing is written. A body of more than 60,000 characters is refused (`TOO_LARGE`), never cut, and an invalid input is refused (`INVALID`) before any call. It never closes, comments on, deletes, locks or assigns an issue, never creates a label (a missing label is a failure Release fixes once, by hand), and writes no other file. It returns `{ action: "created" | "edited" | "unchanged", number }`, `{ action: "refused", reason }` or `{ action: "failed", cause }`. (hosting/F128)
4. **What stays out.** Which runs count as a soak, the mapping from a job's record to a verdict, the schedule, the text of the report and its Markdown summary are Release's and Controls'. No call reads a verdict, a `control` word or a Release name. The later `readRunChecks` (a check-run summary instead of a log) is its own Change after Controls' record shape and Release's WIRE, and is meant to replace `readRunJobs` without changing the composition. (hosting/A56)

## Because

Kai's pilot of a reporting pattern needs platform calls Hosting does not have, and the one-owner rule makes them Hosting's. Using the caller's `gh` keeps Hosting free of credentials and of any App widening (an Owner's go); the permissions are two lines in Release's job. UNKNOWN for what could not be read keeps an expired or cut night from reading as a pass or a zero, as Controls' judge requires.

## FAR (because of Features we have to Accept Regression)

1. Regression: Hosting's Cases T1 to T1894 stay GREEN. The three calls are new exports; no existing export, grant, role or failure code changes.
2. Accept list: none.
3. Feature Cases, RED today (`soak-reads.red.mjs`, with a fake `gh`; the DO delivers them unchanged as package-check Cases):
   - hosting/T1941 (F126): `listRuns` sends the filters it was given and no others, reads to the end over several pages and says `complete`, says `partial` with the cause at the page cap and at a 1000-result listing and after a failure on a later page, returns UNKNOWN when the first call fails, keeps `conclusion: null` for a run in progress, lists a run once, and holds no `cancelledBy`.
   - hosting/T1942 (F127): `readRunJobs` fetches only the named jobs' logs (one list call, one call per named job), returns each log whole, says `expired`, `unreadable` and `too-large` for a gone, refused and oversized log (the oversized one without any of its text), returns UNKNOWN when the jobs list cannot be read, and returns a log that holds a verdict word unchanged and unread.
   - hosting/T1943 (F128): `upsertReportIssue` creates once with the marker line and the label, edits when the body differs, leaves an equal body alone with no write, finds its issue only among issues with the label that are not pull requests, refuses AMBIGUOUS and UNREAD and TOO_LARGE and INVALID with no write, reports `failed` with the cause when a write fails, and is shown by the recorded calls to make no close, comment, delete, lock or label call.

## Not in this Change

A WIRE, a workflow, a permission of a workflow, a flag, a schedule, an App ability or role, a credential, and any change to a Controls judge. The report itself, its issue and its label (Release). `readRunChecks`. Any call by a token Hosting holds. Windows: a body of up to 60,000 characters travels as one argument, which a Windows command line may not allow; the nightly job runs on Linux, and the DO says so in the operations text. Publication.

## Questions

1. **The label** `soak-report` must exist before the first night: Hosting does not create labels. Release creates it once, by hand, with Kai's go.
2. **GitHub's behaviour with `actions: read`** on the job-log redirect and on a filtered run list is documented but not yet seen by Hosting against the real platform; the Cases use a fake `gh`. The first nightly run is the evidence, and the DO says that plainly. If a log cannot be read with that permission, the call answers `unreadable` and Release asks for the check-run route.

## DO

Not authorized by this PLAN until it is approved. Then: `github/runs.ts` (`listRuns`, `readRunJobs`) and `github/report-issue.ts` (`upsertReportIssue`) with their types, exported from `index.ts`; the three Cases as package-check Cases with their row in `testing.md`; the element texts (I27, F126 to F128, A56, N16) without a Change id in shipped docs; the README and operations entries.

## ACT

The retrospective, in the ACT template's chapters, after the DO.

## Amendment (CPO review of the DO)

The PLAN said each call would be counted by the call counter and each failure classified by `classifyPlatformFailure`. Neither can be done through the injected `gh` without a seam the counter and the classifier do not have: the counter wraps `fetch` and records the status and rate-limit headers of an App authority's answers, and `gh` returns only text. The PLAN is amended to what the DO does: the calls are not counted, no counter, report or control presents them as accounted for, and N16 says so. The nightly run makes a few dozen calls, no consumer reads a count of them, and the budget of the workflow's token is the caller's. Counting `gh` calls, with an `onCall` seam shared with `readPullRequests`, is its own Hosting Change, raised when a consumer needs a budget figure. `readRunJobs` returns only the jobs it was asked for and found; a requested job the run does not hold is not in the answer, and the caller treats it as not observed, never as passed (F127). No Case is added or changed: T1941 to T1943 stand as drafted.
