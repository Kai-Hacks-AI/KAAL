# Operation selection and examples

Read the installed Hosting contract for exact inputs, errors and limits. These examples use the package's public identity and existing operations. They are ESM blocks; the example name after `js` lets the delivered tests execute these exact bytes. Each block exports a local `run` example, not a new Hosting API.

## Select the operation

| Need | Existing operation | Boundary to retain |
| --- | --- | --- |
| Read a tree's file bytes | `read(dir)` | Missing tree is empty; directory links are refused, not traversed. |
| List a tree's paths and kinds | `list(dir)` | Files and directories, empty directories included, in one order on every host; no bytes read; a directory link is refused like `read`. Use it, not `read`, when only names matter. `list(dir, { skip: ["node_modules", ".git"], links: "skip" })` leaves out those names at any depth, unread, and the links to directories, so a normal checkout can be scanned without `node:fs`. |
| Work in a throwaway directory | `scratch(use)` | `use` gets a fresh absolute path; the whole tree is removed when `use` settles. A removal failure is `SCRATCH_LEFTOVER`; `use`'s own error is never replaced. |
| Read one file | `readFile(path)` | Missing is an error, not empty bytes. |
| Inspect a path's kind | `kind(path)` | Preserve directory/file/missing/other and inspection errors. |
| Check canonical containment | `within(root, candidate)` | Both must resolve; this is not physical containment or a lock. |
| Populate a missing or empty directory | `initialize(dir, files)` | Existing nonempty content is refused. |
| Publish a whole directory | `update(dir, plan)` | The callback sees current files under Hosting's writer lock; this is not per-file reconciliation. |
| Guard changes in an existing directory | `reconcile(root, plan)` | Supply expected bytes' digest or `absent`; preserve stale/rollback/recovery outcomes. |
| Run an installed command | `execute(command, args, { cwd, env })` | Arguments are an array, no shell interpretation; preserve status and streams. |
| Run an installed command, synchronously | `executeSync(command, args, { cwd, env, input, timeout })` | As `execute`; a signal or timeout is `status: null`; standard input is closed unless `input` is given. |
| Read the files of a Git revision | `readRevision(root, ref, { under })`, `revision(root, ref)`, or the command `kaal-hosting-revision` | The committed bytes, never the working tree. No such revision (`REVISION_NOT_FOUND`) is not an unreadable one (`REVISION_UNREADABLE`). A link or submodule entry in what you ask for is refused (`REVISION_ENTRY`); narrow `under`. The command prints facts and exits 0 or 2. Use it, not `read`, for a revision. |
| Render a pull request template or body from a declared type | `renderTemplate(declaration)`, `renderBody(declaration, chapters)`, `checkTemplates(declarations, directory)` | Exact bytes from the owners' declaration, no GitHub word in what a capability writes; `checkTemplates` writes nothing. |
| Raise a pull request that follows its type's rules | `raisePullRequest(request, { grant })` or the command `kaal-hosting-pull-request --app <name>` (it mints its grant from `KAAL_APP_ID` and `KAAL_APP_KEY`) | Reads the owners' policy and the diff itself at the base revision, refuses a breach before writing, opens it, then enables the declared auto-merge. Never merges or approves; a caller supplies no policy, path, merge or draft choice. |
| Read the open pull requests of a repository | `readPullRequests(repository, { gh })` or the command `kaal-hosting-pulls` | One record shape in every environment; a fact no route could read is `{ unknown: true, reason }`, never none or zero. A refusal moves to the next route; a failure in transit rejects with `PULLS_UNREADABLE`. |
| Render a GitHub App's manifest from its declaration | `renderAppManifest(declaration)` | Deterministic JSON from `packages/<capability>/13-source/github-apps/<app>.json`; `INVALID_APP_DECLARATION` names the field. The declaration says what the App needs in abilities, never in GitHub's words. |
| Get the authority of an App for a repository | `mintToken({ app, appId, privateKey, repo, abilities })` | Returns a grant. Hosting reads the declaration from the default branch itself and checks the App id, the installation and what GitHub returned; the caller supplies no declaration, permissions or token. Use the grant for every call, never a bare token. |
| Read branches, comparisons, pull requests, refs and reviews as an App | `listBranches`, `compareRevisions`, `listPullRequests`, `readRef`, `listReviews`, each with `{ grant }` | GET only, Hosting's fact shape; a grant is refused for another repository, transport, an expiry or an ability it lacks. Hosting judges no approval. |
| Read what the Approver judges a pull request on | `readPullRequestFacts({ repo, number, check }, { grant })`, and `factOrigin(fact)` to tell a fact Hosting made from a copy | GET only; the head with its parents, the base, `main`, the author and every run of the check at the head, newest first, none selected. A fact is Hosting's only if `factOrigin` names it; a copy gives `null`. Hosting judges nothing. |
| Post a check run as an App | `postCheckRun(repo, { name, revision, conclusion, title, summary, externalId? }, { grant })` | One POST of a completed run under a grant that holds `post-checks`; no retry, because a repeated POST can make a second run. GitHub's answer is checked against what was asked and against the App; a failure keeps the status and headers (`refusalOf` reads them). Hosting decides nothing about the verdict. |
| Approve a pull request as an App at a named commit | `postReview(repo, number, { revision, event: "APPROVE", body? }, { grant })` | One POST bound to the commit named, under a grant that holds `approve-pull-requests`; no retry. GitHub's answer is checked (approved, that commit, by the grant's own App); a failure keeps the status and headers (`refusalOf` reads them). Hosting decides nothing about whether to approve. |
| Say what kind of failure a platform call, or a check reading the platform, was | `classifyPlatformFailure(answer, { asked, place, secrets? })`; every `AppAdapterError` of a call carries it as `failure` | One of `rate-limited`, `forbidden`, `not-found`, `network`, `setting`, `other`, what it rests on (`answer`, `text`, `budget`, `corroborated`), what was asked and where, GitHub's own message with credentials taken out, and the limit figures. A text that claims a setting or a missing object stays `other` and ambiguous unless an independent read confirmed it. Nothing of the headers, tokens, keys or addresses in any of its texts; nothing for a success or a check's own finding. |
| Enable auto-merge on a pull request as the Dispatcher | `enableAutoMerge(repo, number, { revision, method }, { grant })` | One read and one mutation at the named commit, verified, as a fact Hosting made; a refusal of GitHub's comes back typed (`forbidden` with GitHub's words). `raisePullRequest` still enables auto-merge itself: until that step is removed or requires the ability, raising and enabling are not separate authorities |
| Say what an App may hold | `checkAppRole(declaration)` | `{ ok, findings }`; `APP_ROLES` is the table. Owners of declarations call it in their own Cases; Hosting enforces nothing |
| Count the platform calls of one authority and read what GitHub last said of its budget | `createCallCounter({ authority })`, `countedFetch(fetch, counter)`, `callMeasurements(counter.snapshot(), { now })`, `spentBudget(counter.snapshot(), bucket, { now })` | Only what was measured: a measure not made is absent, never zero; a figure with no reset time, or past it, is not current. It refuses, waits and retries nothing |
| Judge that the committed pull request templates are the render of their declarations | `verifyTemplate({ declarations, templates })`, `templates` the committed texts by file name, read from a revision | `PASS`, `FAIL` or `UNKNOWN` with findings `differs` (the first differing line) and `unpaired` (`missing`, `undeclared`), each with a stable name; nothing paired is `UNKNOWN` with the unpaired items still listed; it reads nothing and judges only Hosting's generator, never a pull request or its body |
| Read the runs of a workflow since a time | `listRuns({ repo, workflow, event?, branch?, since, gh? })` | `{ read: "complete", runs }`, or `{ read: "partial", cause, runs }` when a page cap, GitHub's 1000-result cap or a later failure cut it, or `{ unknown: true, reason }`; never an empty list for what was not read. A run not finished has `conclusion: null`. |
| Read the logs of named jobs of a run | `readRunJobs({ repo, runId, jobs?, maxBytes?, gh? })` | Each job `read`, `expired`, `unreadable` or `too-large` with the log whole or none; only named jobs are fetched; a named job the run does not hold is simply not returned, so the caller treats it as not observed. The log is data: nothing reads a verdict from it. Needs the caller's token to read actions (`actions: read`); whether GitHub answers with it is seen on the first live run. |
| Keep one issue up to date with a report | `upsertReportIssue({ repo, title, marker, label, body, gh? })` | `created`, `edited` or `unchanged` with the number; refused (`AMBIGUOUS`, `UNREAD`, `TOO_LARGE`, `INVALID`) or `failed` with the cause. The label must exist; it is never created, and no issue is closed, commented on, deleted, locked or assigned. Needs `issues: write`; the body travels as one argument, so run it on Linux. |
| Check an App's logo | `checkLogo(bytes)` | A square PNG of at least 200 by 200, or what is wrong with it. |
| Decide how a command starts | `startPlan(command, args)` | `npm` and `npx` start without `cmd.exe` on Windows; `NO_DIRECT_START` when that is impossible, `viaShim` to accept the shim openly. |
| Isolate a process from the user's configuration | `isolatedEnvironment(dir)` | Private home, config and npm cache under `dir`, set over `base`; pass the result as `env`, which is the child's whole environment. |
| Build a disposable fixture once | `prepare(build, { exclude })` | `copy()` gives each Case an independent copy; `dispose()` removes all. |
| Obtain Hosting's Extension Node | `contribution()` | Core owns meaning and admission; this only supplies the payload. |

`read(dir)` currently has no exclusion option. Filtering `node_modules` after a read cannot prevent a directory link there from being refused. Report the resulting limitation; do not promise linked-dependency verification or implement traversal in the consumer to conceal it.

## Authority for writer machinery

Before calling a writer, confirm authority for its canonical target and documented sibling machinery: `<canonical-root>.lock`, `<canonical-root>.staging-*` and `<canonical-root>.aside-*`. A task that authorizes writes strictly inside root must be held for missing footprint authority before any mutation. The library does not infer authority or enforce that instruction. Permission to use this machinery permits only the requested operation; unrelated siblings remain outside the change. Preserve `kept` originals and reported `leftovers` pending a separately authorized recovery or cleanup decision.

## Initialize and read back

Choose a missing or empty, authorized scratch root. A sibling file is not part of the requested change. `text` is UTF-8 input; Hosting accepts exact `Buffer` bytes.

```js hosting:initialize-read
import { initialize, read, readFile, kind, within } from "@kaihacksai/kaal-hosting";
import { join } from "node:path";

export async function run({ root, text }) {
  const created = await initialize(root, { "welcome.md": Buffer.from(text) });
  return {
    created,
    text: (await readFile(join(root, "welcome.md"))).toString("utf8"),
    paths: Object.keys(await read(root)).sort(),
    kind: await kind(root),
    within: await within(root, root),
  };
}
```

## Reconcile a guarded file

The caller supplies `expect`, the standard SHA-256 of the exact previously read bytes, or `absent` for an expected absence. Use the consumer's existing digest provider; do not guess it from text that was normalized. `root` must already be a directory. The example deliberately lets a rejection reach the caller; it does not re-read and overwrite after a stale result.

```js hosting:reconcile
import { reconcile } from "@kaihacksai/kaal-hosting";

export async function run({ root, path, expect, text }) {
  return await reconcile(root, {
    write: [{ path, expect, bytes: Buffer.from(text) }],
    remove: [],
  });
}
```

For multiple writes, removals or unchanged dependencies, use the declared `write`, `remove` and optional `expect` lists in the installed contract. Never use `update` as a workaround for a stale file guard.

## Run a command and preserve its result

Supply an installed command (name on PATH or explicit path), an argument array and an authorized working directory. A nonzero status is returned unchanged. A failure to start rejects; preserve that error separately and do not silently retry an operation with uncertain effects. Validate command intent with the consumer before execution; these instructions grant no authority to run arbitrary commands.

```js hosting:execute
import { execute } from "@kaihacksai/kaal-hosting";

export async function run({ command, args, cwd, env }) {
  return await execute(command, args, { cwd, ...(env === undefined ? {} : { env }) });
}
```

## Preserve recovery evidence

After a refused plan or `STALE`, leave the root as it is and retain findings. A new authorized plan is a new decision, not an implicit retry.

On an observed apply failure, distinguish an original failure after successful rollback from `UNRESTORED`, where rollback also failed. For `UNRESTORED`, retain the recovery directory named by `kept` and the original `cause`. The root may be partial; do not claim restoration or remove the originals before their owner has an authorized recovery plan.

`leftovers` reports cleanup failure after the apply/rollback outcome was determined. Preserve every path and error. Do not hide it, delete kept originals or infer a different apply result from cleanup failure. Crash and uncooperative-writer limits still apply. Escalate through PREACH when the next action needs authority or judgment you do not have.
