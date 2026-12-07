// Enabling auto-merge on a pull request as an App (hosting/F117, hosting/A54): the Dispatcher's own act, with the authority of a grant Hosting
// minted and nothing else, bound to the commit the caller checked. Hosting decides nothing about whether the pull request should merge.
import { AppAdapterError } from "./app-error.js";
import { attribute } from "./facts.js";
import { useGrant, grantIdentity } from "./grant.js";
import { classifyPlatformFailure, failureOf } from "./platform-failure.js";

export interface AutoMergeRequest { revision: string; method: "squash" | "merge" | "rebase" }
export interface AutoMergeOptions { grant: unknown; fetch?: typeof fetch; api?: string; now?: () => number }
export interface AutoMergeFact { number: number; revision: string; method: "squash" | "merge" | "rebase"; enabledBy: { login: string; type: string } }

const REQUEST_KEYS = ["revision", "method"];
const OPTION_KEYS = ["grant", "fetch", "api", "now"];
type Json = any; // GitHub's answers; each field is checked where it is read

const invalid = (why: string): never => { throw new AppAdapterError(`the auto-merge request is invalid: ${why}`, "INVALID_AUTO_MERGE"); };
const stray = (o: object, allowed: string[]): string | undefined => {
  const k = Reflect.ownKeys(o).find((key) => typeof key !== "string" || !allowed.includes(key));
  return k === undefined ? undefined : String(k);
};
const MUTATION = "mutation($id: ID!, $method: PullRequestMergeMethod!, $oid: GitObjectID!) { enablePullRequestAutoMerge(input: { pullRequestId: $id, mergeMethod: $method, expectedHeadOid: $oid }) { pullRequest { number autoMergeRequest { mergeMethod enabledBy { login } } } } }";

export async function enableAutoMerge(repo: string, number: number, request: AutoMergeRequest, options: AutoMergeOptions): Promise<AutoMergeFact> {
  if (typeof options !== "object" || options === null) return invalid("the options are not an object");
  const badOption = stray(options, OPTION_KEYS);
  if (badOption !== undefined) return invalid(`${badOption} is not an option: the authority of a call is its grant`);
  if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return invalid("the repository is not owner/name");
  const token = useGrant(options.grant, "enable-auto-merge", { repo, api: options.api, fetch: options.fetch, now: options.now });
  if (!Number.isSafeInteger(number) || number < 1) return invalid("the pull request number is not a positive whole number");
  if (typeof request !== "object" || request === null || Array.isArray(request)) return invalid("the request is not an object");
  const badKey = stray(request, REQUEST_KEYS);
  if (badKey !== undefined) return invalid(`${badKey} is not part of the request: Hosting makes the App and the rest`);
  if (typeof request.revision !== "string" || !/^[0-9a-f]{40}$/.test(request.revision)) return invalid("the revision is not a full lower-case commit id");
  if (!["squash", "merge", "rebase"].includes(request.method)) return invalid("the method is not squash, merge or rebase");

  const api = (options.api ?? "https://api.github.com").replace(/\/+$/, "");
  const doFetch = options.fetch ?? globalThis.fetch;
  const send = async (path: string, place: string, init: { method: string; body?: unknown }): Promise<{ status: number; json: Json; headers: Record<string, string> }> => {
    let response: Response;
    try {
      response = await doFetch(`${api}${path}`, { method: init.method, headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "KAAL Hosting", "x-github-api-version": "2022-11-28", ...(init.body === undefined ? {} : { "content-type": "application/json" }) }, body: init.body === undefined ? undefined : JSON.stringify(init.body) });
    } catch (error) { throw new AppAdapterError("the request to GitHub did not complete", "AUTO_MERGE_FAILED", { failure: classifyPlatformFailure({ error }, { asked: `enable auto-merge of pull request ${number} in ${repo}`, place, secrets: [token] }) }); }
    let json: Json = null;
    try { json = await response.json(); } catch { /* an answer that is not JSON is read as nothing */ }
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => { headers[key.toLowerCase()] = value; });
    return { status: response.status, json, headers };
  };
  const asked = `enable auto-merge of pull request ${number} in ${repo}`;
  const failedWith = (answer: { status: number; json: Json; headers: Record<string, string> }, place: string): never => {
    throw new AppAdapterError(`enabling auto-merge failed (HTTP ${answer.status})`, "AUTO_MERGE_FAILED", { status: answer.status, headers: answer.headers, ...failureOf(classifyPlatformFailure({ status: answer.status, headers: answer.headers, body: answer.json, errors: answer.json?.errors }, { asked, place, secrets: [token] })) });
  };

  // The pull request as it is now: it must be open, not a draft and at the commit the caller checked, before anything is asked of GitHub.
  const read = await send(`/repos/${repo}/pulls/${number}`, "GET /repos/{repo}/pulls/{number}", { method: "GET" });
  if (read.status !== 200) return failedWith(read, "GET /repos/{repo}/pulls/{number}");
  const pr = read.json;
  if (pr?.number !== number || pr?.state !== "open" || pr?.draft !== false || pr?.head?.sha !== request.revision || typeof pr?.node_id !== "string") {
    throw new AppAdapterError("the pull request is not open, is a draft, or is not at the commit the caller checked; nothing was asked of GitHub", "AUTO_MERGE_REFUSED");
  }
  const place = "POST /graphql";
  const answer = await send("/graphql", place, { method: "POST", body: { query: MUTATION, variables: { id: pr.node_id, method: request.method.toUpperCase(), oid: request.revision } } });
  if (answer.status !== 200 || (Array.isArray(answer.json?.errors) && answer.json.errors.length > 0)) return failedWith(answer, place);
  const who = grantIdentity(options.grant);
  const made = answer.json?.data?.enablePullRequestAutoMerge?.pullRequest;
  const same = made?.number === number && made?.autoMergeRequest?.mergeMethod === request.method.toUpperCase() && made?.autoMergeRequest?.enabledBy?.login === who.login;
  if (!same) throw new AppAdapterError("GitHub enabled something other than the auto-merge asked for, or not as this App", "AUTO_MERGE_MISMATCH");
  return attribute({ number, revision: request.revision, method: request.method, enabledBy: Object.freeze({ login: who.login, type: "Bot" }) }, options.grant);
}
