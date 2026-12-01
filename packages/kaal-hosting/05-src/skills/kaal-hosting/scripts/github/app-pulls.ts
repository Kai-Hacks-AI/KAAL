// Opening a draft pull request as an App (hosting/F134, hosting/A59): one POST of a fixed form with the authority of a grant
// Hosting minted and nothing else. The caller names the head, the base, the title and the body; the draft flag, the App and the
// token are not its to name. What GitHub made is verified against what was asked for before it is reported. GitHub's refusal of a
// second open pull request for one head and base is its own named failure. Hosting decides nothing about whether to raise.
import { AppAdapterError } from "./app-error.js";
import { attribute } from "./facts.js";
import { useGrant } from "./grant.js";
import { classifyPlatformFailure, failureOf } from "./platform-failure.js";

export interface DraftPullRequestRequest { head: string; base: string; title: string; body: string }
export interface DraftPullRequestOptions { grant: unknown; fetch?: typeof fetch; api?: string; now?: () => number }
export interface DraftPullRequestFact { number: number; url: string; head: { ref: string; sha: string } }

const REQUEST_KEYS = ["head", "base", "title", "body"];
const OPTION_KEYS = ["grant", "fetch", "api", "now"];
const NEEDS = ["read-contents", "raise-pull-requests"];
const LONG = 65536;
type Json = any; // GitHub's answers; each field is checked where it is read

const invalid = (why: string): never => { throw new AppAdapterError(`the pull request is invalid: ${why}`, "INVALID_PULL_REQUEST"); };
const stray = (o: object, allowed: string[]): string | undefined => {
  const k = Reflect.ownKeys(o).find((key) => typeof key !== "string" || !allowed.includes(key));
  return k === undefined ? undefined : String(k);
};
const text = (v: unknown, what: string, max: number, empty = false): string => (typeof v === "string" && (empty || v.trim() !== "") && v.length <= max ? v : invalid(`the ${what} is not text, is empty or is over ${max} characters`));

export async function createDraftPullRequest(repo: string, request: DraftPullRequestRequest, options: DraftPullRequestOptions): Promise<DraftPullRequestFact> {
  if (typeof options !== "object" || options === null) return invalid("the options are not an object");
  const badOption = stray(options, OPTION_KEYS);
  if (badOption !== undefined) return invalid(`${badOption} is not an option: the authority of a call is its grant`);
  if (typeof repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return invalid("the repository is not owner/name");
  // The grant first: a forged one, another repository or a grant without both abilities sends nothing and says so by name.
  let token = "";
  for (const need of NEEDS) token = useGrant(options.grant, need, { repo, api: options.api, fetch: options.fetch, now: options.now });
  if (typeof request !== "object" || request === null || Array.isArray(request)) return invalid("the request is not an object");
  const badKey = stray(request, REQUEST_KEYS);
  if (badKey !== undefined) return invalid(`${badKey} is not part of the request: Hosting makes the draft and the rest`);
  const head = text(request.head, "head", 255);
  const base = text(request.base, "base", 255);
  const title = text(request.title, "title", 256);
  const body = text(request.body, "body", LONG, true);

  const url = `${(options.api ?? "https://api.github.com").replace(/\/+$/, "")}/repos/${repo}/pulls`;
  let response: Response;
  try {
    response = await (options.fetch ?? globalThis.fetch)(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "KAAL Hosting", "x-github-api-version": "2022-11-28", "content-type": "application/json" },
      body: JSON.stringify({ title, head, base, body, draft: true }),
    });
  } catch (error) { throw new AppAdapterError("opening the pull request did not complete", "PULL_REQUEST_FAILED", { failure: classifyPlatformFailure({ error }, { asked: `open a draft pull request from ${head} into ${base} in ${repo}`, place: "POST /repos/{repo}/pulls", secrets: [token] }) }); }
  let made: Json = null;
  try { made = await response.json(); } catch { /* an answer that is not JSON is read as nothing */ }
  if (response.status !== 201) {
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => { headers[key.toLowerCase()] = value; });
    // GitHub keeps one open pull request per head and base: its refusal of a second one is a fact of its own, not a failure.
    const said = JSON.stringify(made?.errors ?? made?.message ?? "");
    if (response.status === 422 && /pull request already exists/i.test(said)) throw new AppAdapterError("a pull request for this head and base already exists", "PULL_REQUEST_EXISTS", { status: 422, headers });
    throw new AppAdapterError(`opening the pull request failed (HTTP ${response.status})`, "PULL_REQUEST_FAILED", { status: response.status, headers, ...failureOf(classifyPlatformFailure({ status: response.status, headers, body: made }, { asked: `open a draft pull request from ${head} into ${base} in ${repo}`, place: "POST /repos/{repo}/pulls", secrets: [token] })) });
  }
  // What GitHub made must be the draft asked for.
  const same = typeof made?.number === "number" && made.draft === true && made.head?.ref === head && made.base?.ref === base
    && typeof made.head?.sha === "string" && /^[0-9a-f]{40}$/.test(made.head.sha) && typeof made.html_url === "string";
  if (!same) throw new AppAdapterError("GitHub made a pull request that is not the draft asked for", "PULL_REQUEST_MISMATCH");
  return attribute({ number: made.number as number, url: made.html_url as string, head: Object.freeze({ ref: head, sha: made.head.sha as string }) }, options.grant);
}
