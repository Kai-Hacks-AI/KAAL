# C212 change

## From

Authority is declared App by App, and nothing says that the Approver only approves, the Inspector only posts checks and the Dispatcher only raises and enables auto-merge. The Dispatcher's auto-merge is a step inside the raise, with no ability of its own, no commit named in the mutation and no check of what GitHub enabled; and when GitHub refuses it, the real answer (a GraphQL `FORBIDDEN` under status 200) is read as no failure by the one place that classifies failures.

## To

1. **The role table.** `APP_ROLES` (frozen) says which abilities each of three Apps may hold: the `approver` (`read-contents`, `read-pull-requests`, `read-checks`, `approve-pull-requests`), the `inspector` (the same three reads and `post-checks`) and the `dispatcher` (the three reads, `raise-pull-requests` and `enable-auto-merge`). `checkAppRole(declaration)` returns `{ ok, findings }`: each ability the role does not allow named in declared order (`the approver may not hold raise-pull-requests`), and a name that is none of the three (also a name from the prototype) is no role. It throws nothing and is called by no existing path: the owner of a declaration (Review, Release) puts it in its own Case, so no existing declaration or Case moves. It is the standard stated in one place, not an enforcement Hosting imposes.
2. **The ability.** `enable-auto-merge` is `pull_requests: write`, the permission raising already needs. A declaration never holds it beside `approve-pull-requests` (an App that approves does not merge), as it never holds raise beside approve. The manifest renders no permission beyond contents read, metadata read and pull requests write; a grant holds it only when declared and asked for.
3. **The operation.** `enableAutoMerge(repo, number, { revision, method }, { grant, fetch?, api?, now? })` needs a grant holding `enable-auto-merge`. It reads the pull request once (`GET /repos/{repo}/pulls/{number}`) and refuses, before anything is asked of GitHub (`AUTO_MERGE_REFUSED`), when it is not open, is a draft, is another number, has no node id or is not at the `revision` the caller checked. It then sends one GraphQL `enablePullRequestAutoMerge` with the node id, the method and the **expected head commit** in the mutation itself, so a later push is not enabled. It verifies what GitHub made (the pull request number, the merge method, and that it was enabled by this App's bot login) and returns a frozen fact `{ number, revision, method, enabledBy }` attributed to the grant (`factOrigin`). A mismatch is `AUTO_MERGE_MISMATCH`. The caller names no App, token or other authority (`INVALID_AUTO_MERGE`); no retry.
4. **The failure is typed.** `AUTO_MERGE_FAILED` carries the failure of hosting/C210 for the read, the mutation and a lost connection. `classifyPlatformFailure` takes the `errors` of a GraphQL answer under status 200: its first error's `type` gives the kind (`FORBIDDEN` is `forbidden`, `NOT_FOUND` is `not-found`, `RATE_LIMITED` is `rate-limited` with the bucket from the headers, anything else or no type is `other`) on the `answer`, with GitHub's own message and the credential rules of C210. This is what makes one real call readable.
5. **`raisePullRequest` is unchanged, and the authority is not separated yet.** See the temporary authority gap below. This Change does not claim that the Dispatcher's auto-merge is separated from raising.

## The temporary authority gap

`raisePullRequest` still enables auto-merge itself, under a grant that holds only `raise-pull-requests`. Until that step is gone, **there is a privileged path to enabling auto-merge that does not require `enable-auto-merge`**: any grant that may raise may also enable auto-merge through the raise. The new ability and operation add a verified route beside it; they do not close it, and no text of Hosting, Release or Controls may say that raising and enabling are separate authorities until the gap is closed.

- **Owner of the closure:** Release's adoption Change (release/C196 and its successors), with Hosting's own Change that follows it, because the step lives in Hosting's `raisePullRequest` and the caller is Release's workflow.
- **Closure condition, either of two, each its own Change with its own Cases, none part of this one:** (a) the auto-merge step is removed from `raisePullRequest`, and `enableAutoMerge` is the only way KAAL enables it; or (b) the step requires a grant holding `enable-auto-merge` (a raise grant without it raises and enables nothing), and its mutation is the verified one of `enableAutoMerge`. The Case that closes it fails today: a grant holding `raise-pull-requests` alone raises a pull request with auto-merge asked and the auto-merge step still runs.
- **Until then**, Hosting's account of the standard (`architecture.md`, the ACT) lists the gap as missing authority, with this condition.
- **Not decided here:** the probe (one real call under the Dispatcher's installation), any widening to contents write, installing or keying an App, and retiring credentials are separate Owner decisions, each on its own go.

## Because

Kai's rules: Hosting owns the one App standard; consumers own policy; an App gets no more authority than it needs ("no unnecessary App authority"); widening is an Owner decision made on evidence. An ability of its own and a verified operation make the Dispatcher's act a platform operation like the Approver's review and the Inspector's check, with the commit named and the answer verified. The typed failure turns the open question (does GitHub need contents write?) into one readable answer instead of a guess, without widening anything now.

## FAR (because of Features we have to Accept Regression)

1. Regression: Hosting's Cases T1 to T366 stay GREEN (and T367 to T371 once C211 is on `main`). The ability list gains one entry, the declaration check one rule that no existing declaration meets, and the failure of a GraphQL answer one branch that no existing call reaches. `raisePullRequest` and every adapter keep their behaviour.
2. Accept list: none.
3. Feature Cases, RED today. Executable drafts in this folder (`app-authority.red-draft.txt`; they run on a checkout of the C210 collector with the C114 fixtures, where they pass against an implementation, and mutants of each rule fail them); the DO turns them into delivered Cases **unchanged**.
   - hosting/T372: the role table is frozen and has the three roles; each role's declaration is accepted; abilities outside a role are named in declared order; a name that is no role (also from the prototype) is refused; nothing throws, and a declaration outside the table is still read, rendered and minted as before.
   - hosting/T373: `enable-auto-merge` adds no permission beyond pull requests write; it never travels with approving; a grant holds it only when declared and asked for.
   - hosting/T374: `enableAutoMerge` reads once and asks once, names the commit in the mutation, refuses before the ask a draft, a closed pull request, a moved head, a missing id and another number, verifies what GitHub made (method and App), returns an attributed frozen fact, and refuses another ability, a stray key and a caller-named authority before any call.
   - hosting/T375: a failure to enable carries its kind: a GraphQL `FORBIDDEN` under 200 is `forbidden` with GitHub's words, `NOT_FOUND`, `RATE_LIMITED` (with the bucket) and an unclassified error are told apart, as are a status answer, a refused read and a lost connection; no token in any of them; an error with no type is `other`.

## Not in this Change

Any DO. Any use of the ability on GitHub: the real call under the Dispatcher's installation (the probe), the installation of an App, its key, widening any App to contents write, and the retirement of the old Dispatcher credentials are the Owner's, each on its own go. Closing the authority gap above (moving or gating `raisePullRequest`'s auto-merge step), the Dispatcher's declaration naming the ability, and workflow changes (Release, release/C196). Review's and Release's use of `checkAppRole` in their own Cases. Budgets (hosting/C211). No WIRE, no publication.

## DO

Not authorized by this PLAN. On the merged PLAN: `scripts/github/app-merge.ts`, the ability and its rule in `app-declaration.ts`, `APP_ROLES` and `checkAppRole`, the GraphQL branch of `classifyPlatformFailure`, the error codes and exports, T372 to T375 as delivered Cases, the ids in `04-test/package-check/testing.md`, the element texts (F117, A54), the README and operations entries.

## ACT

The retrospective, in the ACT template's chapters, after the DO.
